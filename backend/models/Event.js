const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  rating: {
    type: Number,
    required: true,
    min: 1,
    max: 5,
  },
  comment: {
    type: String,
    default: '',
  },
}, { timestamps: true });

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
    type: String, 
    default: '',
  },
  endTime: {
    type: String, 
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
    type: String, 
    default: '',
  },
  maxParticipants: {
    type: Number,
    default: 10,
  },
  ageRestriction: {
    type: Number,
    default: 0, 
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
  status: {
    type: String,
    enum: ['active', 'cancelled', 'completed'],
    default: 'active',
  },
  reviews: [reviewSchema],
  avgRating: {
    type: Number,
    default: 0,
  },
  isActive: {
    type: Boolean,
    default: true,
  },
  participantsCount: {
    type: Number,
    default: 0,
  },
}, { timestamps: true });

eventSchema.pre('save', function(next) {
  this.participantsCount = this.participants.length;
  next();
});

module.exports = mongoose.model('Event', eventSchema);