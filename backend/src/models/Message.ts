import mongoose, { Schema, Document } from 'mongoose';

export interface IMessage extends Document {
  tradeId: mongoose.Types.ObjectId;
  senderId: mongoose.Types.ObjectId;
  receiverId: mongoose.Types.ObjectId;
  content: string;
  type: 'text' | 'offer' | 'system';
  read: boolean;
  createdAt: Date;
}

const MessageSchema = new Schema<IMessage>({
  tradeId:    { type: Schema.Types.ObjectId, ref: 'Trade', required: true },
  senderId:   { type: Schema.Types.ObjectId, ref: 'User', required: true },
  receiverId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  content:    { type: String, required: true },
  type:       { type: String, enum: ['text', 'offer', 'system'], default: 'text' },
  read:       { type: Boolean, default: false },
}, { timestamps: true });

MessageSchema.index({ tradeId: 1, createdAt: 1 });
MessageSchema.index({ receiverId: 1, read: 1 });

export default mongoose.model<IMessage>('Message', MessageSchema);
