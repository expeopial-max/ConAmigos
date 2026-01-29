const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth'); // Підключаємо "охоронця"
const Event = require('../models/Event');

// @route   POST /api/events
// @desc    Створити нову подію
// @access  Private (тільки для авторизованих)
router.post('/', auth, async (req, res) => {
  try {
    // Отримуємо дані, які надіслав користувач
    const { title, description, date, location, category, maxParticipants } = req.body;

    // Створюємо нову подію
    const newEvent = new Event({
      title,
      description,
      date,
      location, // Очікуємо об'єкт { address, lat, lng }
      category,
      maxParticipants,
      organizer: req.user.id // Беремо ID з токена (дякуючи middleware)
    });

    // Зберігаємо в базу
    const event = await newEvent.save();
    res.json(event);

  } catch (err) {
    console.error(err.message);
    res.status(500).send('Помилка сервера');
  }
});

// @route   GET /api/events
// @desc    Отримати всі події
// @access  Public (відкрито для всіх)
router.get('/', async (req, res) => {
  try {
    // Знаходимо всі події і сортуємо за датою (найближчі спочатку)
    const events = await Event.find().sort({ date: 1 });
    res.json(events);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Помилка сервера');
  }
});

module.exports = router;