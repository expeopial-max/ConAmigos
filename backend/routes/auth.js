const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { OAuth2Client } = require('google-auth-library');
const User = require('../models/User');
const auth = require('../middleware/auth');

const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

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
      { expiresIn: '30d' },
      (err, token) => {
        if (err) throw err;
        res.json({ token, user: { id: user.id, name: user.name, email: user.email, avatar: user.avatar }, msg: 'Реєстрація успішна!' });
      }
    );
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Помилка сервера');
  }
});

router.post('/login', async (req, res) => {
  const { email, password } = req.body;

  try {
    let user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ msg: 'Невірні дані' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ msg: 'Невірний пароль' });
    }

    const payload = { user: { id: user.id } };

    jwt.sign(
      payload,
      process.env.JWT_SECRET || 'secrettoken',
      { expiresIn: '30d' },
      (err, token) => {
        if (err) throw err;
        res.json({ token, user: { id: user.id, name: user.name, email: user.email, avatar: user.avatar, city: user.city, interests: user.interests }, msg: 'Вхід успішний!' });
      }
    );

  } catch (err) {
    console.error(err.message);
    res.status(500).send('Помилка сервера');
  }
});

router.post('/google', async (req, res) => {
  const { idToken } = req.body;
  if (!idToken) return res.status(400).json({ msg: 'idToken required' });

  try {
    const ticket = await googleClient.verifyIdToken({
      idToken,
      audience: process.env.GOOGLE_CLIENT_ID,
    });
    const payload = ticket.getPayload();
    const { email, name, picture } = payload;

    let user = await User.findOne({ email });
    if (!user) {
      user = new User({
        name: name || email.split('@')[0],
        email,
        password: require('crypto').randomBytes(32).toString('hex'),
        age: 18,
        avatar: picture || '',
      });
      await user.save();
    }

    const jwtPayload = { user: { id: user.id } };
    jwt.sign(
      jwtPayload,
      process.env.JWT_SECRET || 'secrettoken',
      { expiresIn: '30d' },
      (err, token) => {
        if (err) throw err;
        res.json({ token, user: { id: user.id, name: user.name, email: user.email, avatar: user.avatar } });
      }
    );
  } catch (err) {
    console.error('Google auth error:', err.message);
    res.status(401).json({ msg: 'Invalid Google token' });
  }
});

router.get('/me', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password');
    if (!user) return res.status(404).json({ msg: 'Користувача не знайдено' });
    res.json(user);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Помилка сервера');
  }
});

router.post('/change-password', auth, async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  if (!currentPassword || !newPassword) {
    return res.status(400).json({ msg: 'Вкажіть поточний та новий пароль' });
  }
  if (newPassword.length < 8) {
    return res.status(400).json({ msg: 'Новий пароль має містити мінімум 8 символів' });
  }
  try {
    const user = await User.findById(req.user.id);
    const isMatch = await bcrypt.compare(currentPassword, user.password);
    if (!isMatch) return res.status(400).json({ msg: 'Невірний поточний пароль' });
    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(newPassword, salt);
    await user.save();
    res.json({ msg: 'Пароль успішно змінено' });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Помилка сервера');
  }
});

router.post('/forgot-password', async (req, res) => {
  const { email } = req.body;
  if (!email) return res.status(400).json({ msg: 'Вкажіть email' });

  try {
    const user = await User.findOne({ email: email.toLowerCase().trim() });
    if (!user) {
      return res.json({ msg: 'Якщо такий email зареєстровано, ви отримаєте інструкції для скидання пароля' });
    }

    const crypto = require('crypto');
    const resetToken = crypto.randomBytes(32).toString('hex');
    const hashedToken = crypto.createHash('sha256').update(resetToken).digest('hex');

    user.resetPasswordToken = hashedToken;
    user.resetPasswordExpires = Date.now() + 60 * 60 * 1000;
    await user.save();

    console.log(`[DEV] Reset token for ${email}: ${resetToken}`);

    res.json({
      msg: 'Токен скидання пароля згенеровано',
      resetToken,
      expiresIn: '1 година',
    });
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ msg: 'Помилка сервера' });
  }
});

router.post('/reset-password', async (req, res) => {
  const { email, token, newPassword } = req.body;

  if (!email || !token || !newPassword) {
    return res.status(400).json({ msg: 'Вкажіть email, токен та новий пароль' });
  }
  if (newPassword.length < 8) {
    return res.status(400).json({ msg: 'Новий пароль має містити мінімум 8 символів' });
  }

  try {
    const crypto = require('crypto');
    const hashedToken = crypto.createHash('sha256').update(token).digest('hex');

    const user = await User.findOne({
      email: email.toLowerCase().trim(),
      resetPasswordToken: hashedToken,
      resetPasswordExpires: { $gt: Date.now() },
    });

    if (!user) {
      return res.status(400).json({ msg: 'Токен недійсний або прострочений' });
    }

    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(newPassword, salt);
    user.resetPasswordToken = null;
    user.resetPasswordExpires = null;
    await user.save();

    res.json({ msg: 'Пароль успішно скинуто. Тепер можете увійти.' });
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ msg: 'Помилка сервера' });
  }
});

module.exports = router;
