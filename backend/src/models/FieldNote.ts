import mongoose, { Schema, Document } from 'mongoose';

export interface IFieldNote extends Document {
  text: string;
  category: string;
  image?: string;
  imageFileId?: string;
  location?: {
    lat: number;
    lng: number;
  };
  createdAt: Date;
}

const FieldNoteSchema: Schema = new Schema({
  text: { type: String, required: true },
  category: { type: String, required: true },
  image: { type: String },
  imageFileId: { type: String },
  location: {
    lat: { type: Number },
    lng: { type: Number },
  },
  createdAt: { type: Date, default: Date.now },
});

export default mongoose.model<IFieldNote>('FieldNote', FieldNoteSchema);
