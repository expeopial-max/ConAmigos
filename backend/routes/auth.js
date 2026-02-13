const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

// @route   POST /api/auth/register
// @desc    Реєстрація
router.post('/register', async (req, res) => {
  const { name, email, password, age, city } = req.body;

  try {
    let user = await User.findOne({ email });
    if (user) {
      return res.status(400).json({ msg: 'Користувач вже існує' });
    }

    user = new User({ name, email, password, age, city });

    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(password, salt);

    await user.save();

    const payload = { user: { id: user.id } };

    jwt.sign(
      payload,
      process.env.JWT_SECRET || 'secrettoken',
      { expiresIn: '1d' },
      (err, token) => {
        if (err) throw err;
        res.json({ token, msg: 'Реєстрація успішна!' });
      }
    );
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Помилка сервера');
  }
});

// @route   POST /api/auth/login
// @desc    Вхід (ОСЬ ЦЕ МИ ДОДАЛИ)
router.post('/login', async (req, res) => {
  const { email, password } = req.body;

  try {
    // 1. Шукаємо користувача
    let user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ msg: 'Невірні дані' });
    }

    // 2. Перевіряємо пароль
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ msg: 'Невірний пароль' });
    }

    // 3. Видаємо токен
    const payload = { user: { id: user.id } };

    jwt.sign(
      payload,
      process.env.JWT_SECRET || 'secrettoken',
      { expiresIn: '1d' },
      (err, token) => {
        if (err) throw err;
        res.json({ token, msg: 'Вхід успішний!' });
      }
    );

  } catch (err) {
    console.error(err.message);
    res.status(500).send('Помилка сервера');
  }
});

module.exports = router;