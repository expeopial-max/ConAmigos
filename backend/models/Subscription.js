const mongoose = require('mongoose');

const subscriptionSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true,
  },
  plan: {
    type: String,    
    required: true,
  },
  status: {
    type: String,
    enum: ['pending', 'active', 'expired', 'cancelled', 'failed'],
    default: 'pending',
  },
  invoiceId: {
    type: String,
    default: null,
  },
  paymentUrl: {
    type: String,
    default: null,
  },
  startedAt: {
    type: Date,
    default: null,
  },
  expiresAt: {
    type: Date,
    default: null,
  },
  amount: {
    type: Number,
    default: 0,
  },
  monoReference: {
    type: String,
    default: null,
  },
  isMock: {
    type: Boolean,
    default: false,
  },
}, { timestamps: true });

module.exports = mongoose.model('Subscription', subscriptionSchema);
