const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Event = require('../models/Event');

// @route   POST /api/events
// @desc    Створити нову подію
// @access  Private
router.post('/', auth, async (req, res) => {
  try {
    const {
      title,
      description,
      date,
      startTime,
      endTime,
      location,
      category,
      coverImage,
      maxParticipants,
      ageRestriction,
    } = req.body;

    const newEvent = new Event({
      title,
      description,
      date,
      startTime,
      endTime,
      location,
      category,
      coverImage,
      maxParticipants,
      ageRestriction,
      organizer: req.user.id,
    });

    const event = await newEvent.save();
    res.json(event);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Помилка сервера');
  }
});

// @route   GET /api/events
// @desc    Отримати всі події
// @access  Public
router.get('/', async (req, res) => {
  try {
    const events = await Event.find()
      .sort({ date: 1 })
      .populate('organizer', 'name email')
      .populate('participants', 'name email');
    res.json(events);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Помилка сервера');
  }
});

// @route   GET /api/events/:id
// @desc    Отримати подію за ID
// @access  Public
router.get('/:id', async (req, res) => {
  try {
    const event = await Event.findById(req.params.id)
      .populate('organizer', 'name email')
      .populate('participants', 'name email');
    if (!event) {
      return res.status(404).json({ msg: 'Подію не знайдено' });
    }
    res.json(event);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Помилка сервера');
  }
});

// @route   PUT /api/events/:id/join
// @desc    Приєднатися до події
// @access  Private
router.put('/:id/join', auth, async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) {
      return res.status(404).json({ msg: 'Подію не знайдено' });
    }

    if (event.participants.includes(req.user.id)) {
      return res.status(400).json({ msg: 'Ви вже є учасником' });
    }

    if (event.participants.length >= event.maxParticipants) {
      return res.status(400).json({ msg: 'Подію заповнено' });
    }

    event.participants.push(req.user.id);
    await event.save();
    res.json(event);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Помилка сервера');
  }
});

module.exports = router;