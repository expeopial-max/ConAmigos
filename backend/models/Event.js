const mongoose = require('mongoose');

const eventSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
  },
  description: {
    type: String,
    default: '',
  },
  date: {
    type: Date,
    required: true,
  },
  startTime: {
    type: String, // "15:00"
    default: '',
  },
  endTime: {
    type: String, // "16:00"
    default: '',
  },
  location: {
    address: { type: String, required: true },
    lat: { type: Number, default: 0 },
    lng: { type: Number, default: 0 },
  },
  category: {
    type: String,
    required: true,
  },
  coverImage: {
    type: String, // URL or base64
    default: '',
  },
  maxParticipants: {
    type: Number,
    default: 10,
  },
  ageRestriction: {
    type: Number,
    default: 0, // 0 = no restriction, 18, 21, etc.
  },
  organizer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  participants: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  }],
  isActive: {
    type: Boolean,
    default: true,
  },
}, { timestamps: true });

module.exports = mongoose.model('Event', eventSchema);