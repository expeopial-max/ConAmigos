const express = require('express');
const router = express.Router();
const axios = require('axios');
const auth = require('../middleware/auth');
const Subscription = require('../models/Subscription');
const Plan = require('../models/Plan');
const User = require('../models/User');

const MONO_TOKEN  = process.env.MONO_TOKEN  || '';
const WEBHOOK_URL = process.env.WEBHOOK_URL || '';
const MONO_API    = 'https://api.monobank.ua';

const isMockMode = () => !MONO_TOKEN || process.env.PAYMENT_MODE === 'mock';

router.get('/my', auth, async (req, res) => {
  try {
    const sub = await Subscription.findOne({
      user: req.user.id,
      status: { $in: ['active', 'pending'] },
    }).sort({ createdAt: -1 });

    const user = await User.findById(req.user.id).select('subscription');

    res.json({ subscription: sub, userPlan: user.subscription });
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ msg: 'Помилка сервера' });
  }
});

router.post('/create', auth, async (req, res) => {
  try {
    const { planId } = req.body;
    if (!planId) return res.status(400).json({ msg: 'planId обовʼязковий' });

    const plan = await Plan.findOne({ id: planId, isActive: true });
    if (!plan) return res.status(404).json({ msg: 'Plan not found' });
    if (plan.price === 0) return res.status(400).json({ msg: 'Безкоштовний план не потребує оплати' });

    const existing = await Subscription.findOne({ user: req.user.id, status: 'active' });
    if (existing) return res.status(400).json({ msg: 'У вас вже є активна підписка' });

    const amountKopecks = Math.round(plan.price * 100);

    if (isMockMode()) {
      const mockInvoiceId = `mock_${Date.now()}_${req.user.id}`;

      const sub = await Subscription.create({
        user:      req.user.id,
        plan:      planId,
        status:    'pending',
        amount:    amountKopecks,
        isMock:    true,
        invoiceId: mockInvoiceId,
        paymentUrl: null,
      });

      return res.json({
        isMock:         true,
        subscriptionId: sub._id,
        invoiceId:      mockInvoiceId,
        paymentUrl:     null,
        mockActivateUrl: '/api/subscriptions/mock-activate',
        plan:           { id: plan.id, name: plan.name, price: plan.price },
        message:        '[DEV] Платіж у mock-режимі. Для підтвердження виклич POST /api/subscriptions/mock-activate',
      });
    }

    const reference = `sub_${req.user.id}_${planId}_${Date.now()}`;
    const invoicePayload = {
      amount: amountKopecks,
      ccy:    980, 
      merchantPaymInfo: {
        reference,
        destination: `ConAmigos — ${plan.name}`,
        comment:     `Підписка "${plan.name}" на ${plan.durationDays} днів`,
      },
      redirectUrl: process.env.APP_URL
        ? `${process.env.APP_URL}/payment-success`
        : 'https://conamigos.app/payment-success',
      webHookUrl: `${WEBHOOK_URL}/api/subscriptions/webhook`,
      validity:   3600,
    };

    const monoRes = await axios.post(
      `${MONO_API}/api/merchant/invoice/create`,
      invoicePayload,
      { headers: { 'X-Token': MONO_TOKEN, 'Content-Type': 'application/json' } }
    );

    const { invoiceId, pageUrl } = monoRes.data;

    const sub = await Subscription.create({
      user:       req.user.id,
      plan:       planId,
      status:     'pending',
      invoiceId,
      paymentUrl: pageUrl,
      amount:     amountKopecks,
      isMock:     false,
    });

    res.json({
      isMock:         false,
      subscriptionId: sub._id,
      invoiceId,
      paymentUrl:     pageUrl,
      plan:           { id: plan.id, name: plan.name, price: plan.price },
    });
  } catch (err) {
    console.error('Subscription create error:', err.response?.data || err.message);
    res.status(500).json({ msg: 'Помилка при створенні платежу' });
  }
});


router.post('/mock-activate', auth, async (req, res) => {
  if (process.env.NODE_ENV === 'production' && !isMockMode()) {
    return res.status(403).json({ msg: 'Доступно тільки в dev-режимі' });
  }

  try {
    const { planId } = req.body;
    if (!planId) return res.status(400).json({ msg: 'planId обовʼязковий' });

    const plan = await Plan.findOne({ id: planId, isActive: true });
    if (!plan) return res.status(404).json({ msg: 'Plan not found' });

    const expiresAt = plan.durationDays > 0
      ? new Date(Date.now() + plan.durationDays * 24 * 60 * 60 * 1000)
      : null;

    await Subscription.updateMany(
      { user: req.user.id, status: { $in: ['pending', 'active'] } },
      { status: 'cancelled' }
    );

    const sub = await Subscription.create({
      user:       req.user.id,
      plan:       planId,
      status:     'active',
      isMock:     true,
      invoiceId:  `mock_confirmed_${Date.now()}`,
      startedAt:  new Date(),
      expiresAt,
      amount:     Math.round(plan.price * 100),
    });

    await User.findByIdAndUpdate(req.user.id, {
      'subscription.plan':      planId,
      'subscription.status':    'active',
      'subscription.expiresAt': expiresAt,
    });

    res.json({
      msg:          `[DEV] Підписка "${plan.name}" активована`,
      subscription: sub,
      plan:         { id: plan.id, name: plan.name, price: plan.price, durationDays: plan.durationDays },
    });
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ msg: 'Помилка сервера' });
  }
});

router.post('/webhook', express.raw({ type: '*/*' }), async (req, res) => {
  try {
    let data;
    try {
      const body = Buffer.isBuffer(req.body) ? req.body.toString('utf8') : JSON.stringify(req.body);
      data = JSON.parse(body);
    } catch {
      return res.status(400).json({ ok: false, msg: 'Invalid JSON' });
    }

    const { invoiceId, status, reference } = data;
    if (!invoiceId) return res.status(400).json({ ok: false, msg: 'Missing invoiceId' });

    const sub = await Subscription.findOne({ invoiceId });
    if (!sub) {
      console.warn('Webhook: subscription not found for invoiceId', invoiceId);
      return res.status(200).json({ ok: true }); // 200 щоб Mono не ретраїв
    }

    if (status === 'success') {
      const plan = await Plan.findOne({ id: sub.plan });
      const expiresAt = plan && plan.durationDays > 0
        ? new Date(Date.now() + plan.durationDays * 24 * 60 * 60 * 1000)
        : null;

      sub.status         = 'active';
      sub.startedAt      = new Date();
      sub.expiresAt      = expiresAt;
      sub.monoReference  = reference || null;
      await sub.save();

      await User.findByIdAndUpdate(sub.user, {
        'subscription.plan':      sub.plan,
        'subscription.status':    'active',
        'subscription.expiresAt': expiresAt,
      });

    } else if (['failure', 'reversed', 'expired'].includes(status)) {
      sub.status = 'failed';
      await sub.save();
    }

    res.json({ ok: true });
  } catch (err) {
    console.error('Webhook error:', err.message);
    res.status(500).json({ ok: false });
  }
});

router.delete('/cancel', auth, async (req, res) => {
  try {
    const sub = await Subscription.findOne({ user: req.user.id, status: 'active' });
    if (!sub) return res.status(404).json({ msg: 'Активна підписка не знайдена' });

    sub.status = 'cancelled';
    await sub.save();

    await User.findByIdAndUpdate(req.user.id, {
      'subscription.status': 'cancelled',
    });

    res.json({ msg: 'Підписку скасовано' });
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ msg: 'Помилка сервера' });
  }
});


router.get('/history', auth, async (req, res) => {
  try {
    const history = await Subscription.find({ user: req.user.id })
      .sort({ createdAt: -1 })
      .limit(20);
    res.json(history);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ msg: 'Помилка сервера' });
  }
});

module.exports = router;
