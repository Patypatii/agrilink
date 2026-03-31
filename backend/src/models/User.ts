import mongoose, { Schema, Document } from 'mongoose';

export interface IUser extends Document {
  fullName: string;
  email: string;
  password?: string;
  farmType: string;
  acreage: number;
  location: string;
  onboardingCompleted: boolean;
  farmName: string;
  primaryCrops: string[];
  isVerified: boolean;
  avatarUrl?: string;
  soilType?: string;
  irrigationMethod?: string;
  yearsFarming?: number;
  trustRating?: number;
  latitude?: number;
  longitude?: number;
  documents?: { name: string; icon: string; color: string; sub: string }[];
  createdAt: Date;
}

const UserSchema: Schema = new Schema({
  fullName: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  farmType: { type: String, default: 'Small-Scale' },
  acreage: { type: Number, default: 0 },
  location: { type: String, default: '' },
  onboardingCompleted: { type: Boolean, default: false },
  farmName: { type: String, default: '' },
  primaryCrops: { type: [String], default: [] },
  isVerified: { type: Boolean, default: false },
  role: { type: String, enum: ['farmer', 'buyer', 'admin'], default: 'farmer' },
  bio: { type: String, default: '' },
  companyName: { type: String, default: '' },
  avatarUrl: { type: String, default: '' },
  soilType: { type: String, default: 'Loamy' },
  irrigationMethod: { type: String, default: 'Drip' },
  yearsFarming: { type: Number, default: 0 },
  trustRating: { type: Number, default: 4.5 },
  latitude: { type: Number },
  longitude: { type: Number },
  documents: {
    type: [{
      name: String,
      icon: String,
      color: String,
      sub: String
    }],
    default: [
      { name: 'KRA Pin', icon: 'description', color: '#136dec', sub: 'Verified Tax ID' },
      { name: 'Land Title', icon: 'content-paste', color: '#10b981', sub: 'Parcel 442/A' }
    ]
  },
  createdAt: { type: Date, default: Date.now }
});

export default mongoose.model<IUser>('User', UserSchema);
