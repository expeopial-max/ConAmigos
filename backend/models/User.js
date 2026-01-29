const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  email: {
    type: String,
    required: true,
    unique: true // Пошта не може повторюватись
  },
  password: {
    type: String,
    required: true
  },
  age: {
    type: Number,
    required: true // Важливо для фільтрації 15-35 років
  },
  city: {
    type: String,
    default: 'Kyiv'
  },
  interests: [{
    type: String // Наприклад: ["Спорт", "Настільні ігри"]
  }],
  avatar: {
    type: String, // Посилання на картинку
    default: ''
  },
  created_at: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('User', userSchema);