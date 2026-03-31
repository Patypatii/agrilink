import mongoose, { Schema, Document } from 'mongoose';

export interface ITrade extends Document {
  item: string;        // Crop / commodity name
  farmer: string;      // Seller's full name (from User ref)
  sellerId: mongoose.Types.ObjectId;
  buyerId?: mongoose.Types.ObjectId;
  quantity: number;    // Amount in kg
  pricePerKg: number;  // KES per kg
  total: number;       // quantity * pricePerKg
  status: 'Pending' | 'Accepted' | 'Completed' | 'Cancelled';
  location: string;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

const TradeSchema = new Schema<ITrade>({
  item:       { type: String, required: true },
  farmer:     { type: String, required: true },
  sellerId:   { type: Schema.Types.ObjectId, ref: 'User', required: true },
  buyerId:    { type: Schema.Types.ObjectId, ref: 'User' },
  quantity:   { type: Number, required: true },
  pricePerKg: { type: Number, required: true },
  total:      { type: Number, required: true },
  status:     { type: String, enum: ['Pending', 'Accepted', 'Completed', 'Cancelled'], default: 'Pending' },
  location:   { type: String, default: 'Kenya' },
  notes:      { type: String },
}, { timestamps: true });

export default mongoose.model<ITrade>('Trade', TradeSchema);
