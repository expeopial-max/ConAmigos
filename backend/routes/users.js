const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const User = require('../models/User');

router.get('/me', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password');
    if (!user) return res.status(404).json({ msg: 'Користувача не знайдено' });
    res.json(user);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ msg: 'Помилка сервера' });
  }
});

router.put('/me', auth, async (req, res) => {
  const allowedFields = ['name', 'city', 'bio', 'phone', 'language', 'interests', 'avatar', 'notificationsEnabled', 'age'];
  try {
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ msg: 'Користувача не знайдено' });

    allowedFields.forEach(field => {
      if (req.body[field] !== undefined) {
        user[field] = req.body[field];
      }
    });

    await user.save();
    const updated = await User.findById(user._id).select('-password');
    res.json(updated);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ msg: 'Помилка сервера' });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-password -phone -email');
    if (!user) return res.status(404).json({ msg: 'Користувача не знайдено' });
    res.json(user);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ msg: 'Помилка сервера' });
  }
});

module.exports = router;
