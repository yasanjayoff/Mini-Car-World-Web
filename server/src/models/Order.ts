import mongoose, { Schema } from 'mongoose';
import type { Document, Model, Types } from 'mongoose';

export type PaymentMethod = 'cod' | 'bank_transfer' | 'payhere';
export type PaymentStatus = 'Unpaid' | 'Pending' | 'Paid' | 'Failed' | 'Refunded';
export type OrderStatus =
  'Pending' | 'Confirmed' | 'Processing' | 'Shipped' | 'Delivered' | 'Cancelled';

export interface IOrderItemSnapshot {
  product: Types.ObjectId;
  name: string;
  slug: string;
  image: string;
  scale: string;
  unitPrice: number;
  discountPercent: number;
  finalUnitPrice: number;
  quantity: number;
  lineTotal: number;
}

export interface IOrderAddressSnapshot {
  fullName: string;
  email: string;
  phone: string;
  line1: string;
  city: string;
  postalCode: string;
}

export interface IOrderStatusHistoryEntry {
  status: OrderStatus;
  note: string;
  updatedBy?: Types.ObjectId | null;
  changedAt: Date;
}

export interface IOrder extends Document {
  orderRef: string;
  customer: Types.ObjectId;
  items: IOrderItemSnapshot[];
  deliveryAddress: IOrderAddressSnapshot;
  orderNotes: string;
  subtotal: number;
  deliveryFee: number;
  discountTotal: number;
  total: number;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  orderStatus: OrderStatus;
  statusHistory: IOrderStatusHistoryEntry[];
  idempotencyKey?: string | null;
  stockRestored: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const orderItemSnapshotSchema = new Schema<IOrderItemSnapshot>(
  {
    product: { type: Schema.Types.ObjectId, ref: 'Product', required: true },
    name: { type: String, required: true },
    slug: { type: String, required: true },
    image: { type: String, required: true },
    scale: { type: String, required: true },
    unitPrice: { type: Number, required: true, min: 0 },
    discountPercent: { type: Number, required: true, min: 0, max: 95 },
    finalUnitPrice: { type: Number, required: true, min: 0 },
    quantity: { type: Number, required: true, min: 1 },
    lineTotal: { type: Number, required: true, min: 0 },
  },
  { _id: false },
);

const orderAddressSchema = new Schema<IOrderAddressSnapshot>(
  {
    fullName: { type: String, required: true },
    email: { type: String, required: true },
    phone: { type: String, required: true },
    line1: { type: String, required: true },
    city: { type: String, required: true },
    postalCode: { type: String, required: true },
  },
  { _id: false },
);

const statusHistorySchema = new Schema<IOrderStatusHistoryEntry>(
  {
    status: {
      type: String,
      enum: ['Pending', 'Confirmed', 'Processing', 'Shipped', 'Delivered', 'Cancelled'],
      required: true,
    },
    note: { type: String, default: '' },
    updatedBy: { type: Schema.Types.ObjectId, ref: 'User', default: null },
    changedAt: { type: Date, default: Date.now },
  },
  { _id: false },
);

const orderSchema = new Schema<IOrder>(
  {
    orderRef: { type: String, required: true, unique: true, index: true },
    customer: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    items: { type: [orderItemSnapshotSchema], required: true },
    deliveryAddress: { type: orderAddressSchema, required: true },
    orderNotes: { type: String, default: '' },
    subtotal: { type: Number, required: true, min: 0 },
    deliveryFee: { type: Number, required: true, min: 0 },
    discountTotal: { type: Number, required: true, min: 0 },
    total: { type: Number, required: true, min: 0 },
    paymentMethod: {
      type: String,
      enum: ['cod', 'bank_transfer', 'payhere'],
      required: true,
    },
    paymentStatus: {
      type: String,
      enum: ['Unpaid', 'Pending', 'Paid', 'Failed', 'Refunded'],
      default: 'Unpaid',
      index: true,
    },
    orderStatus: {
      type: String,
      enum: ['Pending', 'Confirmed', 'Processing', 'Shipped', 'Delivered', 'Cancelled'],
      default: 'Pending',
      index: true,
    },
    statusHistory: { type: [statusHistorySchema], default: [] },
    idempotencyKey: { type: String, default: null },
    stockRestored: { type: Boolean, default: false },
  },
  { timestamps: true },
);

orderSchema.index(
  { customer: 1, idempotencyKey: 1 },
  { unique: true, partialFilterExpression: { idempotencyKey: { $type: 'string' } } },
);
orderSchema.index({ createdAt: -1 });

export const Order: Model<IOrder> =
  mongoose.models.Order || mongoose.model<IOrder>('Order', orderSchema);
