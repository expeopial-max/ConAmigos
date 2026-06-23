const express = require('express');
const router = express.Router();
const Plan = require('../models/Plan');

router.get('/', async (req, res) => {
  try {
    const plans = await Plan.find({ isActive: true }).sort({ sortOrder: 1 });
    res.json(plans);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ msg: 'Помилка сервера' });
  }
});

router.get('/:planId', async (req, res) => {
  try {
    const plan = await Plan.findOne({ id: req.params.planId, isActive: true });
    if (!plan) return res.status(404).json({ msg: 'Plan not found' });
    res.json(plan);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ msg: 'Помилка сервера' });
  }
});

module.exports = router;
