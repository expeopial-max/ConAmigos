const mongoose = require('mongoose');

const planSchema = new mongoose.Schema({
  id: {          
    type: String,
    required: true,
    unique: true,
  },
  name: {
    type: String,
    required: true,
  },
  nameEn: {
    type: String,
    default: '',
  },
  description: {
    type: String,
    default: '',
  },
  price: {       
    type: Number,
    required: true,
  },
  currency: {
    type: String,
    default: 'UAH',
  },
  durationDays: { 
    type: Number,
    default: 0,
  },
  features: [{
    type: String,
  }],
  limits: {
    eventsPerMonth: { type: Number, default: -1 },    
    maxParticipantsPerEvent: { type: Number, default: -1 },
    canCreatePaidEvents: { type: Boolean, default: false },
    prioritySupport: { type: Boolean, default: false },
  },
  isActive: {
    type: Boolean,
    default: true,
  },
  isFeatured: {  
    type: Boolean,
    default: false,
  },
  sortOrder: {
    type: Number,
    default: 0,
  },
}, { timestamps: true });

module.exports = mongoose.model('Plan', planSchema);
