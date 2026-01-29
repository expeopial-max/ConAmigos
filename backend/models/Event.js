const mongoose = require('mongoose');

const eventSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true
  },
  description: {
    type: String,
    required: true
  },
  date: {
    type: Date,
    required: true
  },
  location: {
    address: { type: String, required: true },
    // Координати для Google Maps
    lat: { type: Number, required: true },
    lng: { type: Number, required: true }
  },
  category: {
    type: String, // Наприклад: "Вечірка", "Спорт", "Навчання"
    required: true
  },
  maxParticipants: {
    type: Number,
    default: 10
  },
  // Хто створив подію (посилання на User)
  organizer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  // Список тих, хто записався (масив посилань на User)
  participants: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  isActive: {
    type: Boolean,
    default: true
  }
}, { timestamps: true }); // Автоматично додасть дату створення та оновлення

module.exports = mongoose.model('Event', eventSchema);