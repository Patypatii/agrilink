import mongoose, { Schema, model } from 'mongoose';

const communityGroupSchema = new Schema({
  name: { type: String, required: true },
  type: { type: String, enum: ['SACCO', 'GROUP', 'COOP', 'PARTNER'], required: true },
  description: { type: String },
  membersCount: { type: Number, default: 0 },
  icon: { type: String, default: 'groups' },
  color: { type: String, default: '#136dec' },
  rating: { type: Number, default: 0 },
  location: {
    lat: Number,
    lon: Number,
  },
}, { timestamps: true });

export default model('CommunityGroup', communityGroupSchema);
