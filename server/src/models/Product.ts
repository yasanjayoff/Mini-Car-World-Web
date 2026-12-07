import mongoose, { Schema } from 'mongoose';
import type { Document, Model, Types } from 'mongoose';

export type ProductCondition = 'New' | 'Mint Boxed' | 'Pre-Owned' | 'Limited Edition';

export interface IProductImage {
  url: string;
  publicId?: string;
  alt: string;
}

export interface IProduct extends Document {
  name: string;
  slug: string;
  description: string;
  brand: Types.ObjectId;
  category: Types.ObjectId;
  vehicleManufacturer?: Types.ObjectId | null;
  modelRepresented: string;
  scale: string;
  price: number;
  discountPercent: number;
  stock: number;
  condition: ProductCondition;
  material: string;
  colour: string;
  dimensions: string;
  images: IProductImage[];
  specifications: Map<string, string>;
  featured: boolean;
  ratingAverage: number;
  ratingCount: number;
  soldCount: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const productImageSchema = new Schema<IProductImage>(
  {
    url: { type: String, required: true, trim: true },
    publicId: { type: String, trim: true },
    alt: { type: String, required: true, trim: true },
  },
  { _id: false },
);

const productSchema = new Schema<IProduct>(
  {
    name: { type: String, required: true, trim: true, maxlength: 160 },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    description: { type: String, required: true, trim: true },
    brand: { type: Schema.Types.ObjectId, ref: 'Brand', required: true, index: true },
    category: { type: Schema.Types.ObjectId, ref: 'ProductCategory', required: true, index: true },
    vehicleManufacturer: {
      type: Schema.Types.ObjectId,
      ref: 'CarManufacturer',
      default: null,
      index: true,
    },
    modelRepresented: { type: String, required: true, trim: true },
    scale: { type: String, required: true, trim: true, index: true },
    price: { type: Number, required: true, min: 0, index: true },
    discountPercent: { type: Number, default: 0, min: 0, max: 95 },
    stock: { type: Number, required: true, min: 0, default: 0 },
    condition: {
      type: String,
      enum: ['New', 'Mint Boxed', 'Pre-Owned', 'Limited Edition'],
      default: 'New',
      index: true,
    },
    material: { type: String, trim: true, default: 'Die-cast Metal & ABS' },
    colour: { type: String, trim: true, default: '' },
    dimensions: { type: String, trim: true, default: '' },
    images: { type: [productImageSchema], default: [] },
    specifications: { type: Map, of: String, default: {} },
    featured: { type: Boolean, default: false, index: true },
    ratingAverage: { type: Number, default: 0, min: 0, max: 5 },
    ratingCount: { type: Number, default: 0, min: 0 },
    soldCount: { type: Number, default: 0, min: 0 },
    isActive: { type: Boolean, default: true, index: true },
  },
  { timestamps: true },
);

productSchema.index({ name: 'text', description: 'text', modelRepresented: 'text' });
productSchema.index({ createdAt: -1 });

export const Product: Model<IProduct> =
  mongoose.models.Product || mongoose.model<IProduct>('Product', productSchema);
