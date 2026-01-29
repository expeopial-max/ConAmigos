const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

// @route   POST /api/auth/register
// @desc    Реєстрація нового користувача
// @access  Public
router.post('/register', async (req, res) => {
  const { name, email, password, age, city } = req.body;

  try {
    // 1. Перевіряємо, чи є такий користувач
    let user = await User.findOne({ email });
    if (user) {
      return res.status(400).json({ msg: 'Користувач з таким email вже існує' });
    }

    // 2. Створюємо нового користувача (поки в пам'яті)
    user = new User({
      name,
      email,
      password,
      age,
      city
    });

    // 3. Шифруємо пароль (Salt + Hash)
    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(password, salt);

    // 4. Зберігаємо в базу даних
    await user.save();

    // 5. Створюємо токен (перепустку)
    const payload = {
      user: {
        id: user.id
      }
    };

    // Токен діє 1 день (можна змінити)
    jwt.sign(
      payload,
      process.env.JWT_SECRET || 'secrettoken', // Тимчасовий ключ, якщо немає в .env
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

module.exports = router;