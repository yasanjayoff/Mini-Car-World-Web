import mongoose, { Schema } from 'mongoose';
import type { Document, Model } from 'mongoose';

export interface IBrand extends Document {
  name: string;
  slug: string;
  country: string;
  logo: string;
  description: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const brandSchema = new Schema<IBrand>(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    country: { type: String, trim: true, default: '' },
    logo: { type: String, trim: true, default: '' },
    description: { type: String, trim: true, default: '' },
    isActive: { type: Boolean, default: true, index: true },
  },
  { timestamps: true },
);

export const Brand: Model<IBrand> =
  mongoose.models.Brand || mongoose.model<IBrand>('Brand', brandSchema);
