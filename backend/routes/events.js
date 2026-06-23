const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Event = require('../models/Event');
const notificationsRouter = require('./notifications');
const notify = notificationsRouter.createNotification;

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

    if (!title) return res.status(400).json({ msg: 'Назва події обовʼязкова' });
    if (!date)  return res.status(400).json({ msg: 'Дата події обовʼязкова' });
    if (!location?.address) return res.status(400).json({ msg: 'Адреса події обовʼязкова' });
    if (!category) return res.status(400).json({ msg: 'Категорія події обовʼязкова' });

    const newEvent = new Event({
      title,
      description,
      date: new Date(date),
      startTime,
      endTime,
      location,
      category,
      coverImage,
      maxParticipants: maxParticipants || 10,
      ageRestriction: ageRestriction || 0,
      organizer: req.user.id,
    });

    const event = await newEvent.save();
    await event.populate('organizer', 'name email avatar');
    res.status(201).json(event);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ msg: 'Помилка сервера', error: err.message });
  }
});

router.get('/', async (req, res) => {
  try {
    const { category, sort, city, q, dateFrom, dateTo, page = 1, limit = 20 } = req.query;
    const filter = { status: 'active', isActive: true };

    if (category) filter.category = category;

    if (city) filter['location.address'] = { $regex: city, $options: 'i' };

    if (q) {
      filter.$or = [
        { title: { $regex: q, $options: 'i' } },
        { description: { $regex: q, $options: 'i' } },
        { 'location.address': { $regex: q, $options: 'i' } },
      ];
    }

    if (dateFrom || dateTo) {
      filter.date = {};
      if (dateFrom) filter.date.$gte = new Date(dateFrom);
      if (dateTo) filter.date.$lte = new Date(dateTo);
    }

    let sortOption = { date: 1 };
    if (sort === 'rating') sortOption = { avgRating: -1, date: 1 };
    if (sort === 'popular') sortOption = { participantsCount: -1, date: 1 };
    if (sort === 'newest') sortOption = { createdAt: -1 };

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const total = await Event.countDocuments(filter);

    const events = await Event.find(filter)
      .sort(sortOption)
      .skip(skip)
      .limit(parseInt(limit))
      .populate('organizer', 'name email avatar')
      .populate('participants', 'name avatar');

    res.json({
      events,
      total,
      page: parseInt(page),
      pages: Math.ceil(total / parseInt(limit)),
      hasMore: skip + events.length < total,
    });
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ msg: 'Помилка сервера' });
  }
});

router.get('/my', auth, async (req, res) => {
  try {
    const events = await Event.find({
      $or: [
        { organizer: req.user.id },
        { participants: req.user.id },
      ],
    })
      .sort({ date: 1 })
      .populate('organizer', 'name email avatar')
      .populate('participants', 'name avatar');

    res.json(events);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ msg: 'Помилка сервера' });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const event = await Event.findById(req.params.id)
      .populate('organizer', 'name email avatar')
      .populate('participants', 'name avatar')
      .populate('reviews.user', 'name avatar');

    if (!event) return res.status(404).json({ msg: 'Подію не знайдено' });

    res.json(event);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ msg: 'Помилка сервера' });
  }
});

router.put('/:id', auth, async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ msg: 'Подію не знайдено' });

    if (event.organizer.toString() !== req.user.id) {
      return res.status(403).json({ msg: 'Доступ заборонено — тільки організатор може редагувати' });
    }

    const allowedFields = ['title', 'description', 'date', 'startTime', 'endTime', 'location', 'category', 'coverImage', 'maxParticipants', 'ageRestriction'];
    allowedFields.forEach(field => {
      if (req.body[field] !== undefined) event[field] = req.body[field];
    });

    if (req.body.date) event.date = new Date(req.body.date);

    await event.save();
    await event.populate('organizer', 'name email avatar');
    res.json(event);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ msg: 'Помилка сервера' });
  }
});

router.delete('/:id', auth, async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ msg: 'Подію не знайдено' });

    if (event.organizer.toString() !== req.user.id) {
      return res.status(403).json({ msg: 'Доступ заборонено — тільки організатор може видалити' });
    }

    event.status = 'cancelled';
    event.isActive = false;
    await event.save();

    res.json({ msg: 'Подію скасовано' });
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ msg: 'Помилка сервера' });
  }
});


router.put('/:id/join', auth, async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ msg: 'Подію не знайдено' });
    if (event.status !== 'active') return res.status(400).json({ msg: 'Подія недоступна' });
    if (event.organizer.toString() === req.user.id) return res.status(400).json({ msg: 'Організатор не може приєднатися як учасник' });
    if (event.participants.includes(req.user.id)) return res.status(400).json({ msg: 'Ви вже є учасником' });
    if (event.participants.length >= event.maxParticipants) return res.status(400).json({ msg: 'Подію заповнено' });

    event.participants.push(req.user.id);
    await event.save();
    await event.populate('organizer', 'name avatar');
    await event.populate('participants', 'name avatar');

    await notify({
      userId: event.organizer,
      type: 'event_joined',
      title: 'Новий учасник!',
      body: `Хтось приєднався до вашої події «${event.title}»`,
      eventId: event._id,
      actorId: req.user.id,
    });

    if (event.participants.length >= event.maxParticipants) {
      await notify({
        userId: event.organizer,
        type: 'event_full',
        title: 'Подія заповнена!',
        body: `Усі місця у «${event.title}» зайняті`,
        eventId: event._id,
      });
    }

    res.json(event);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ msg: 'Помилка сервера' });
  }
});


router.put('/:id/leave', auth, async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ msg: 'Подію не знайдено' });

    if (!event.participants.includes(req.user.id)) {
      return res.status(400).json({ msg: 'Ви не є учасником цієї події' });
    }

    event.participants = event.participants.filter(p => p.toString() !== req.user.id);
    await event.save();
    res.json({ msg: 'Ви вийшли з події' });
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ msg: 'Помилка сервера' });
  }
});


router.post('/:id/review', auth, async (req, res) => {
  try {
    const { rating, comment } = req.body;

    if (!rating || rating < 1 || rating > 5) {
      return res.status(400).json({ msg: 'Оцінка має бути від 1 до 5' });
    }

    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ msg: 'Подію не знайдено' });

    const wasParticipant =
      event.participants.includes(req.user.id) ||
      event.organizer.toString() === req.user.id;

    if (!wasParticipant) {
      return res.status(403).json({ msg: 'Тільки учасники можуть залишати відгуки' });
    }

    const alreadyReviewed = event.reviews.some(r => r.user.toString() === req.user.id);
    if (alreadyReviewed) {
      return res.status(400).json({ msg: 'Ви вже залишили відгук для цієї події' });
    }

    event.reviews.push({ user: req.user.id, rating, comment });

    const total = event.reviews.reduce((sum, r) => sum + r.rating, 0);
    event.avgRating = parseFloat((total / event.reviews.length).toFixed(1));

    await event.save();
    await event.populate('reviews.user', 'name avatar');
    res.status(201).json({ reviews: event.reviews, avgRating: event.avgRating });
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ msg: 'Помилка сервера' });
  }
});

module.exports = router;