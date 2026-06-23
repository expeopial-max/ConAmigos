const express = require('express');
const router = express.Router();
const Event = require('../models/Event');
const User = require('../models/User');

router.get('/', async (req, res) => {
  try {
    const { q, type = 'all', page = 1, limit = 20 } = req.query;

    if (!q || q.trim().length < 2) {
      return res.status(400).json({ msg: 'Запит має містити мінімум 2 символи' });
    }

    const regex = { $regex: q.trim(), $options: 'i' };
    const skip = (parseInt(page) - 1) * parseInt(limit);
    const result = {};

    // ── Events ──────────────────────────────────────────────
    if (type === 'all' || type === 'events') {
      const eventFilter = {
        status: 'active',
        isActive: true,
        $or: [
          { title: regex },
          { description: regex },
          { category: regex },
          { 'location.address': regex },
        ],
      };

      const [events, eventsTotal] = await Promise.all([
        Event.find(eventFilter)
          .sort({ date: 1 })
          .skip(type === 'events' ? skip : 0)
          .limit(type === 'events' ? parseInt(limit) : 10)
          .populate('organizer', 'name avatar')
          .select('title description date location category coverImage maxParticipants participants avgRating'),
        Event.countDocuments(eventFilter),
      ]);

      result.events = events;
      result.eventsTotal = eventsTotal;
    }

    // ── Users ────────────────────────────────────────────────
    if (type === 'all' || type === 'users') {
      const userFilter = {
        isBanned: { $ne: true },
        $or: [
          { name: regex },
          { city: regex },
          { bio: regex },
        ],
      };

      const [users, usersTotal] = await Promise.all([
        User.find(userFilter)
          .sort({ name: 1 })
          .skip(type === 'users' ? skip : 0)
          .limit(type === 'users' ? parseInt(limit) : 10)
          .select('name city avatar bio interests'),
        User.countDocuments(userFilter),
      ]);

      result.users = users;
      result.usersTotal = usersTotal;
    }

    // ── Pagination meta (for single-type search) ─────────────
    if (type !== 'all') {
      const total = type === 'events' ? result.eventsTotal : result.usersTotal;
      result.page = parseInt(page);
      result.pages = Math.ceil(total / parseInt(limit));
      result.hasMore = skip + parseInt(limit) < total;
    }

    result.query = q.trim();
    res.json(result);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ msg: 'Помилка сервера' });
  }
});

module.exports = router;
