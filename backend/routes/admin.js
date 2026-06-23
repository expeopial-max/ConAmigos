const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const admin = require('../middleware/admin');
const User = require('../models/User');
const Event = require('../models/Event');
const Notification = require('../models/Notification');
const Plan = require('../models/Plan');
const Subscription = require('../models/Subscription');

router.use(auth, admin);


router.get('/users', async (req, res) => {
  try {
    const { page = 1, limit = 30, q, banned } = req.query;
    const filter = {};
    if (q) filter.$or = [
      { name: { $regex: q, $options: 'i' } },
      { email: { $regex: q, $options: 'i' } },
    ];
    if (banned === 'true') filter.isBanned = true;
    if (banned === 'false') filter.isBanned = false;

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const [users, total] = await Promise.all([
      User.find(filter)
        .sort({ created_at: -1 })
        .skip(skip)
        .limit(parseInt(limit))
        .select('-password -resetPasswordToken -resetPasswordExpires'),
      User.countDocuments(filter),
    ]);

    res.json({ users, total, page: parseInt(page), pages: Math.ceil(total / parseInt(limit)) });
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ msg: 'Помилка сервера' });
  }
});

router.put('/users/:id/ban', async (req, res) => {
  try {
    const { ban, reason = '' } = req.body;
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ msg: 'Користувача не знайдено' });
    if (user.isAdmin) return res.status(403).json({ msg: 'Не можна заблокувати адміна' });

    user.isBanned = Boolean(ban);
    user.bannedReason = ban ? reason : '';
    await user.save();

    // Сповістити юзера
    if (ban) {
      await Notification.create({
        user: user._id,
        type: 'system',
        title: 'Ваш акаунт заблоковано',
        body: reason || 'Ваш акаунт було заблоковано адміністратором.',
      });
    }

    res.json({ msg: ban ? `Юзера ${user.name} заблоковано` : `Юзера ${user.name} розблоковано`, user });
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ msg: 'Помилка сервера' });
  }
});

// @route   PUT /api/admin/users/:id/make-admin
// @desc    Призначити/зняти роль адміна
// Body: { isAdmin: true|false }
router.put('/users/:id/make-admin', async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { isAdmin: Boolean(req.body.isAdmin) },
      { new: true }
    ).select('-password');
    if (!user) return res.status(404).json({ msg: 'Користувача не знайдено' });
    res.json({ msg: `Роль оновлено: isAdmin=${user.isAdmin}`, user });
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ msg: 'Помилка сервера' });
  }
});

// @route   DELETE /api/admin/users/:id
// @desc    Видалити юзера повністю
router.delete('/users/:id', async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ msg: 'Користувача не знайдено' });
    if (user.isAdmin) return res.status(403).json({ msg: 'Не можна видалити адміна' });

    // Soft delete events created by user
    await Event.updateMany({ organizer: user._id }, { status: 'cancelled', isActive: false });
    await Notification.deleteMany({ user: user._id });
    await User.findByIdAndDelete(user._id);

    res.json({ msg: `Юзера ${user.name} видалено` });
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ msg: 'Помилка сервера' });
  }
});

// ─────────────────────────────────────────────
// EVENTS
// ─────────────────────────────────────────────

// @route   GET /api/admin/events
// @desc    Всі події включно з скасованими
// Query: ?page=1&limit=20&status=active|cancelled|completed&q=
router.get('/events', async (req, res) => {
  try {
    const { page = 1, limit = 20, status, q } = req.query;
    const filter = {};
    if (status) filter.status = status;
    if (q) filter.$or = [
      { title: { $regex: q, $options: 'i' } },
      { 'location.address': { $regex: q, $options: 'i' } },
    ];

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const [events, total] = await Promise.all([
      Event.find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(parseInt(limit))
        .populate('organizer', 'name email avatar'),
      Event.countDocuments(filter),
    ]);

    res.json({ events, total, page: parseInt(page), pages: Math.ceil(total / parseInt(limit)) });
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ msg: 'Помилка сервера' });
  }
});

// @route   PUT /api/admin/events/:id/status
// @desc    Змінити статус події (active/cancelled/completed)
// Body: { status: "active"|"cancelled"|"completed" }
router.put('/events/:id/status', async (req, res) => {
  try {
    const { status } = req.body;
    const allowed = ['active', 'cancelled', 'completed'];
    if (!allowed.includes(status)) {
      return res.status(400).json({ msg: `Статус має бути: ${allowed.join(', ')}` });
    }

    const event = await Event.findByIdAndUpdate(
      req.params.id,
      { status, isActive: status === 'active' },
      { new: true }
    ).populate('organizer', 'name email');

    if (!event) return res.status(404).json({ msg: 'Подію не знайдено' });

    // Notify organizer if cancelled by admin
    if (status === 'cancelled') {
      await Notification.create({
        user: event.organizer._id,
        type: 'event_cancelled',
        title: 'Вашу подію скасовано адміністратором',
        body: `Подію «${event.title}» було скасовано`,
        event: event._id,
      });
    }

    res.json({ msg: `Статус змінено на "${status}"`, event });
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ msg: 'Помилка сервера' });
  }
});

// @route   DELETE /api/admin/events/:id
// @desc    Видалити подію повністю (hard delete)
router.delete('/events/:id', async (req, res) => {
  try {
    const event = await Event.findByIdAndDelete(req.params.id);
    if (!event) return res.status(404).json({ msg: 'Подію не знайдено' });
    res.json({ msg: `Подію «${event.title}» видалено` });
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ msg: 'Помилка сервера' });
  }
});

// ─────────────────────────────────────────────
// STATS
// ─────────────────────────────────────────────

// @route   GET /api/admin/stats
// @desc    Загальна статистика (юзери, події, підписки)
router.get('/stats', async (req, res) => {
  try {
    const [
      totalUsers, bannedUsers,
      totalEvents, activeEvents, cancelledEvents,
      activeSubscriptions, totalRevenue,
    ] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ isBanned: true }),
      Event.countDocuments(),
      Event.countDocuments({ status: 'active' }),
      Event.countDocuments({ status: 'cancelled' }),
      Subscription.countDocuments({ status: 'active' }),
      Subscription.aggregate([
        { $match: { status: 'active' } },
        { $group: { _id: null, total: { $sum: '$amount' } } },
      ]),
    ]);

    res.json({
      users:  { total: totalUsers, banned: bannedUsers },
      events: { total: totalEvents, active: activeEvents, cancelled: cancelledEvents },
      subscriptions: {
        active: activeSubscriptions,
        revenueKopecks: totalRevenue[0]?.total || 0,
        revenueUAH: ((totalRevenue[0]?.total || 0) / 100).toFixed(2),
      },
    });
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ msg: 'Помилка сервера' });
  }
});

// ─────────────────────────────────────────────
// PLANS (admin)
// ─────────────────────────────────────────────

// @route   GET /api/admin/plans
// @desc    Всі плани (включно з неактивними)
router.get('/plans', async (req, res) => {
  try {
    const plans = await Plan.find().sort({ sortOrder: 1 });
    res.json(plans);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ msg: 'Помилка сервера' });
  }
});

// @route   POST /api/admin/plans
// @desc    Створити новий план
// Body: { id, name, nameEn, description, price, durationDays, features, limits, isFeatured, sortOrder }
router.post('/plans', async (req, res) => {
  try {
    const { id, name, price } = req.body;
    if (!id || !name || price === undefined) {
      return res.status(400).json({ msg: 'id, name та price обовʼязкові' });
    }

    const exists = await Plan.findOne({ id });
    if (exists) return res.status(400).json({ msg: `Plan з id "${id}" вже існує` });

    const plan = await Plan.create(req.body);
    res.status(201).json(plan);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ msg: 'Помилка сервера' });
  }
});

// @route   PUT /api/admin/plans/:planId
// @desc    Оновити план (по полю id, не _id)
router.put('/plans/:planId', async (req, res) => {
  try {
    const plan = await Plan.findOneAndUpdate(
      { id: req.params.planId },
      { $set: req.body },
      { new: true }
    );
    if (!plan) return res.status(404).json({ msg: 'Plan not found' });
    res.json(plan);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ msg: 'Помилка сервера' });
  }
});

// @route   DELETE /api/admin/plans/:planId
// @desc    Деактивувати або видалити план
// Query: ?hard=true для hard delete (тільки якщо немає активних підписок)
router.delete('/plans/:planId', async (req, res) => {
  try {
    const plan = await Plan.findOne({ id: req.params.planId });
    if (!plan) return res.status(404).json({ msg: 'Plan not found' });

    if (req.query.hard === 'true') {
      const activeCount = await Subscription.countDocuments({ plan: req.params.planId, status: 'active' });
      if (activeCount > 0) {
        return res.status(400).json({ msg: `Неможливо видалити: ${activeCount} активних підписок на цей план` });
      }
      await Plan.findOneAndDelete({ id: req.params.planId });
      return res.json({ msg: `Plan "${req.params.planId}" видалено` });
    }

    plan.isActive = false;
    await plan.save();
    res.json({ msg: `Plan "${req.params.planId}" деактивовано`, plan });
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ msg: 'Помилка сервера' });
  }
});

// ─────────────────────────────────────────────
// SUBSCRIPTIONS (admin)
// ─────────────────────────────────────────────

// @route   GET /api/admin/subscriptions
// @desc    Список підписок з фільтрами
// Query: ?status=active&page=1&limit=30&q= (q шукає по email/name юзера)
router.get('/subscriptions', async (req, res) => {
  try {
    const { page = 1, limit = 30, status, q } = req.query;
    const filter = {};
    if (status) filter.status = status;

    // Якщо є пошук — спочатку знаходимо відповідних юзерів
    if (q) {
      const users = await User.find({
        $or: [
          { name:  { $regex: q, $options: 'i' } },
          { email: { $regex: q, $options: 'i' } },
        ],
      }).select('_id');
      filter.user = { $in: users.map(u => u._id) };
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const [subs, total] = await Promise.all([
      Subscription.find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(parseInt(limit))
        .populate('user', 'name email avatar'),
      Subscription.countDocuments(filter),
    ]);

    res.json({ subscriptions: subs, total, page: parseInt(page), pages: Math.ceil(total / parseInt(limit)) });
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ msg: 'Помилка сервера' });
  }
});

// @route   PUT /api/admin/subscriptions/:id/status
// @desc    Змінити статус підписки вручну
// Body: { status: "active"|"cancelled"|"expired"|"failed" }
router.put('/subscriptions/:id/status', async (req, res) => {
  try {
    const allowed = ['active', 'cancelled', 'expired', 'failed', 'pending'];
    const { status } = req.body;
    if (!allowed.includes(status)) {
      return res.status(400).json({ msg: `Статус має бути: ${allowed.join(', ')}` });
    }

    const sub = await Subscription.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    ).populate('user', 'name email');

    if (!sub) return res.status(404).json({ msg: 'Підписку не знайдено' });

    // Синхронізувати статус підписки в моделі юзера
    if (status === 'active') {
      await User.findByIdAndUpdate(sub.user._id, {
        'subscription.plan':   sub.plan,
        'subscription.status': 'active',
        'subscription.expiresAt': sub.expiresAt,
      });
    } else if (['cancelled', 'expired', 'failed'].includes(status)) {
      await User.findByIdAndUpdate(sub.user._id, { 'subscription.status': status });
    }

    res.json({ msg: `Статус змінено на "${status}"`, subscription: sub });
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ msg: 'Помилка сервера' });
  }
});

module.exports = router;
