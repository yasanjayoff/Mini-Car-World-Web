import mongoose, { Schema } from 'mongoose';
import type { Model, Types } from 'mongoose';

export interface ISpecSource {
  title: string;
  url: string;
  accessedAt: string;
}

export interface IRealCarImage {
  url: string;
  publicId?: string;
  alt: string;
  caption?: string;
}

export interface IRealCar {
  manufacturer: Types.ObjectId;
  model: string;
  generation: string;
  slug: string;
  productionYears: {
    start: number;
    end: number | null;
  };
  vehicleCategory: string;
  overview: string;
  images: IRealCarImage[];
  keyFeatures: string[];
  engine: {
    type: string | null;
    capacityCc: number | null;
    cylinders: number | null;
    maxPowerHp: number | null;
    maxTorqueNm: number | null;
    fuelType: string | null;
    sources: ISpecSource[];
  };
  performance: {
    zeroToHundredSec: number | null;
    topSpeedKmh: number | null;
    transmission: string | null;
    drivetrain: string | null;
    sources: ISpecSource[];
  };
  dimensions: {
    lengthMm: number | null;
    widthMm: number | null;
    heightMm: number | null;
    wheelbaseMm: number | null;
    kerbWeightKg: number | null;
    bootCapacityL: number | null;
    sources: ISpecSource[];
  };
  efficiencyAndOther: {
    fuelConsumptionCombined: string | null;
    co2Gkm: number | null;
    safetyNotes: string | null;
    interiorHighlights: string | null;
    exteriorHighlights: string | null;
    infotainment: string | null;
    trims: string[];
    sources: ISpecSource[];
  };
  pros: string[];
  cons: string[];
  priceRange: {
    currency: string;
    min: number;
    max: number;
    note: string;
    sources: ISpecSource[];
  } | null;
  isFeatured: boolean;
  isPublished: boolean;
  lastUpdated: Date;
  createdAt: Date;
  updatedAt: Date;
}

const specSourceSchema = new Schema<ISpecSource>(
  {
    title: { type: String, required: true, trim: true },
    url: { type: String, required: true, trim: true },
    accessedAt: { type: String, required: true, trim: true },
  },
  { _id: false },
);

const realCarImageSchema = new Schema<IRealCarImage>(
  {
    url: { type: String, required: true, trim: true },
    publicId: { type: String, trim: true },
    alt: { type: String, required: true, trim: true },
    caption: { type: String, trim: true },
  },
  { _id: false },
);

const realCarSchema = new Schema<IRealCar>(
  {
    manufacturer: {
      type: Schema.Types.ObjectId,
      ref: 'CarManufacturer',
      required: true,
      index: true,
    },
    model: { type: String, required: true, trim: true, index: true },
    generation: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    productionYears: {
      start: { type: Number, required: true, index: true },
      end: { type: Number, default: null },
    },
    vehicleCategory: { type: String, required: true, trim: true, index: true },
    overview: { type: String, required: true, trim: true },
    images: { type: [realCarImageSchema], default: [] },
    keyFeatures: { type: [String], default: [] },
    engine: {
      type: { type: String, default: null },
      capacityCc: { type: Number, default: null },
      cylinders: { type: Number, default: null },
      maxPowerHp: { type: Number, default: null },
      maxTorqueNm: { type: Number, default: null },
      fuelType: { type: String, default: null },
      sources: { type: [specSourceSchema], default: [] },
    },
    performance: {
      zeroToHundredSec: { type: Number, default: null },
      topSpeedKmh: { type: Number, default: null },
      transmission: { type: String, default: null },
      drivetrain: { type: String, default: null },
      sources: { type: [specSourceSchema], default: [] },
    },
    dimensions: {
      lengthMm: { type: Number, default: null },
      widthMm: { type: Number, default: null },
      heightMm: { type: Number, default: null },
      wheelbaseMm: { type: Number, default: null },
      kerbWeightKg: { type: Number, default: null },
      bootCapacityL: { type: Number, default: null },
      sources: { type: [specSourceSchema], default: [] },
    },
    efficiencyAndOther: {
      fuelConsumptionCombined: { type: String, default: null },
      co2Gkm: { type: Number, default: null },
      safetyNotes: { type: String, default: null },
      interiorHighlights: { type: String, default: null },
      exteriorHighlights: { type: String, default: null },
      infotainment: { type: String, default: null },
      trims: { type: [String], default: [] },
      sources: { type: [specSourceSchema], default: [] },
    },
    pros: { type: [String], default: [] },
    cons: { type: [String], default: [] },
    priceRange: {
      type: new Schema(
        {
          currency: { type: String, required: true },
          min: { type: Number, required: true },
          max: { type: Number, required: true },
          note: { type: String, default: '' },
          sources: { type: [specSourceSchema], default: [] },
        },
        { _id: false },
      ),
      default: null,
    },
    isFeatured: { type: Boolean, default: false, index: true },
    isPublished: { type: Boolean, default: true, index: true },
    lastUpdated: { type: Date, default: Date.now },
  },
  { timestamps: true },
);

realCarSchema.index({ model: 'text', generation: 'text', overview: 'text' });

export const RealCar: Model<IRealCar> =
  mongoose.models.RealCar || mongoose.model<IRealCar>('RealCar', realCarSchema);
