import mongoose, { Schema, Document } from 'mongoose';

export interface IPriceTrend extends Document {
  crop: string;
  price: number;
  date: Date;
}

const PriceTrendSchema: Schema = new Schema({
  crop: { type: String, required: true },
  price: { type: Number, required: true },
  date: { type: Date, default: Date.now }
});

export default mongoose.model<IPriceTrend>('PriceTrend', PriceTrendSchema);
