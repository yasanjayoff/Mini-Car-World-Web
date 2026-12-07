import mongoose, { Schema } from 'mongoose';
import type { Document, Model, Types } from 'mongoose';
import type { PaymentMethod, PaymentStatus } from './Order.js';

export interface IPayment extends Document {
  order: Types.ObjectId;
  orderRef: string;
  provider: PaymentMethod;
  transactionRef?: string | null;
  amount: number;
  currency: string;
  status: PaymentStatus;
  rawPayload?: Record<string, unknown>;
  verifiedAt?: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

const paymentSchema = new Schema<IPayment>(
  {
    order: { type: Schema.Types.ObjectId, ref: 'Order', required: true, index: true },
    orderRef: { type: String, required: true, index: true },
    provider: { type: String, enum: ['cod', 'bank_transfer', 'payhere'], required: true },
    transactionRef: { type: String, default: null },
    amount: { type: Number, required: true, min: 0 },
    currency: { type: String, default: 'LKR' },
    status: {
      type: String,
      enum: ['Unpaid', 'Pending', 'Paid', 'Failed', 'Refunded'],
      default: 'Pending',
    },
    rawPayload: { type: Schema.Types.Mixed, default: {} },
    verifiedAt: { type: Date, default: null },
  },
  { timestamps: true },
);

paymentSchema.index(
  { transactionRef: 1 },
  { unique: true, partialFilterExpression: { transactionRef: { $type: 'string' } } },
);

export const Payment: Model<IPayment> =
  mongoose.models.Payment || mongoose.model<IPayment>('Payment', paymentSchema);
