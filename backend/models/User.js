const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  email: {
    type: String,
    required: true,
    unique: true
  },
  password: {
    type: String,
    required: true
  },
  age: {
    type: Number,
    required: true
  },
  city: {
    type: String,
    default: 'Dnipro'
  },
  bio: {
    type: String,
    default: ''
  },
  phone: {
    type: String,
    default: ''
  },
  language: {
    type: String,
    enum: ['uk', 'en'],
    default: 'uk'
  },
  notificationsEnabled: {
    type: Boolean,
    default: true
  },
  isAdmin: {
    type: Boolean,
    default: false
  },
  isBanned: {
    type: Boolean,
    default: false
  },
  bannedReason: {
    type: String,
    default: ''
  },
  subscription: {
    plan: { type: String, default: 'free' },
    status: { type: String, enum: ['active', 'expired', 'cancelled', 'none'], default: 'none' },
    expiresAt: { type: Date, default: null },
  },
  interests: [{
    type: String
  }],
  avatar: {
    type: String,
    default: ''
  },
  created_at: {
    type: Date,
    default: Date.now
  },
  resetPasswordToken: {
    type: String,
    default: null
  },
  resetPasswordExpires: {
    type: Date,
    default: null
  }
});

module.exports = mongoose.model('User', userSchema);