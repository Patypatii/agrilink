import mongoose from 'mongoose';

const VoiceInteractionSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  query: { type: String, required: true },
  response: { type: String, required: true },
  duration: { type: String }, // e.g. "0:12s"
  createdAt: { type: Date, default: Date.now }
});

export default mongoose.model('VoiceInteraction', VoiceInteractionSchema);
