import mongoose, { Schema } from 'mongoose';
import type { Document, Model } from 'mongoose';

export interface ICarManufacturer extends Document {
  name: string;
  slug: string;
  country: string;
  foundedYear: number | null;
  logo: string;
  description: string;
  isFeatured: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const carManufacturerSchema = new Schema<ICarManufacturer>(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    country: { type: String, required: true, trim: true },
    foundedYear: { type: Number, default: null },
    logo: { type: String, trim: true, default: '' },
    description: { type: String, trim: true, default: '' },
    isFeatured: { type: Boolean, default: true, index: true },
  },
  { timestamps: true },
);

export const CarManufacturer: Model<ICarManufacturer> =
  mongoose.models.CarManufacturer ||
  mongoose.model<ICarManufacturer>('CarManufacturer', carManufacturerSchema);
