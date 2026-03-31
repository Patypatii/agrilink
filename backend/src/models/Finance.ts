import mongoose, { Schema, model } from 'mongoose';

const financeSchema = new Schema({
  userId: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  score: {
    type: Number,
    default: 750,
  },
  limit: {
    type: Number,
    default: 15000,
  },
  yield: {
    type: String,
    default: '0 Tons',
  },
  status: {
    type: String,
    enum: ['NONE', 'IN PROGRESS', 'PAID', 'DEFAULTED'],
    default: 'NONE',
  },
  repaymentProgress: {
    paid: { type: Number, default: 0 },
    total: { type: Number, default: 0 },
    pct: { type: Number, default: 0 },
  },
  nextPayment: {
    date: { type: String, default: null },
    amount: { type: Number, default: null },
  },
  performance: [{
    h: Number,
    o: String,
  }],
}, { timestamps: true });

export default model('Finance', financeSchema);
