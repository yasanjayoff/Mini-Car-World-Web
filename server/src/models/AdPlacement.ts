import mongoose, { Schema } from 'mongoose';
import type { Document, Model } from 'mongoose';

export type AdPageType =
  'home' | 'shop' | 'product' | 'real_cars' | 'car_detail' | 'blog' | 'static';

export interface IAdPlacement extends Document {
  slotKey: string;
  pageType: AdPageType;
  label: string;
  adUnitId: string;
  enabled: boolean;
  minHeightPx: number;
  createdAt: Date;
  updatedAt: Date;
}

const adPlacementSchema = new Schema<IAdPlacement>(
  {
    slotKey: { type: String, required: true, unique: true, trim: true, index: true },
    pageType: {
      type: String,
      enum: ['home', 'shop', 'product', 'real_cars', 'car_detail', 'blog', 'static'],
      required: true,
      index: true,
    },
    label: { type: String, required: true, trim: true },
    adUnitId: { type: String, trim: true, default: '' },
    enabled: { type: Boolean, default: true, index: true },
    minHeightPx: { type: Number, default: 100, min: 50, max: 600 },
  },
  { timestamps: true },
);

export const AdPlacement: Model<IAdPlacement> =
  mongoose.models.AdPlacement || mongoose.model<IAdPlacement>('AdPlacement', adPlacementSchema);
