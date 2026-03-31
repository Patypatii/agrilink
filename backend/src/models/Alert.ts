import mongoose, { Schema, model } from 'mongoose';

const alertSchema = new Schema({
  userId: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  crop: { type: String, required: true },
  region: { type: String, required: true },
  issue: { type: String, required: true },
  advice: { type: String, required: true },
  urgency: { type: String, enum: ['Low', 'Medium', 'High'], required: true },
  confidence: { type: Number, default: 95.0 },
  affectedArea: { type: String, default: '5%' },
  insights: { type: String, required: true },
  treatment: [{
    step: Number,
    title: String,
    desc: String,
  }],
  status: { type: String, enum: ['Active', 'Resolved'], default: 'Active' }
}, { timestamps: true });

export default model('Alert', alertSchema);
