import mongoose, { Schema } from 'mongoose';
import type { Document, Model } from 'mongoose';

export interface ISiteSettings extends Document {
  key: string;
  storeName: string;
  contactEmail: string;
  contactPhone: string;
  storeAddress: string;
  paymentMethods: {
    codEnabled: boolean;
    bankTransferEnabled: boolean;
    payhereEnabled: boolean;
  };
  bankDetails: {
    bankName: string;
    accountName: string;
    accountNumber: string;
    branch: string;
  };
  deliveryFeeRules: {
    flatFeeLkr: number;
    freeDeliveryThresholdLkr: number;
  };
  adsensePublisherId: string;
  demoProductCleanupApplied: boolean;
  homepageContent: {
    heroTitle: string;
    heroSubtitle: string;
    whyChooseUs: Array<{ title: string; description: string }>;
    showCustomerReviews: boolean;
  };
  createdAt: Date;
  updatedAt: Date;
}

const siteSettingsSchema = new Schema<ISiteSettings>(
  {
    key: { type: String, default: 'default', unique: true },
    storeName: { type: String, default: 'Mini Car World' },
    contactEmail: { type: String, default: 'hello@minicarworld.lk' },
    contactPhone: { type: String, default: '+94 11 234 5678' },
    storeAddress: { type: String, default: 'Colombo, Sri Lanka' },
    paymentMethods: {
      codEnabled: { type: Boolean, default: true },
      bankTransferEnabled: { type: Boolean, default: true },
      payhereEnabled: { type: Boolean, default: true },
    },
    bankDetails: {
      bankName: { type: String, default: 'Commercial Bank of Ceylon' },
      accountName: { type: String, default: 'Mini Car World (Pvt) Ltd' },
      accountNumber: { type: String, default: '1000-2345-6789 (Configure in Admin)' },
      branch: { type: String, default: 'Colombo City Branch' },
    },
    deliveryFeeRules: {
      flatFeeLkr: { type: Number, default: 450, min: 0 },
      freeDeliveryThresholdLkr: { type: Number, default: 15000, min: 0 },
    },
    adsensePublisherId: { type: String, default: '' },
    demoProductCleanupApplied: { type: Boolean, default: false, select: false },
    homepageContent: {
      heroTitle: { type: String, default: 'Welcome to Mini Car World' },
      heroSubtitle: {
        type: String,
        default:
          "Discover collectible miniature cars and explore the world's most iconic automobiles.",
      },
      whyChooseUs: {
        type: [
          {
            title: { type: String, required: true },
            description: { type: String, required: true },
          },
        ],
        default: [],
      },
      showCustomerReviews: { type: Boolean, default: true },
    },
  },
  { timestamps: true },
);

export const SiteSettings: Model<ISiteSettings> =
  mongoose.models.SiteSettings || mongoose.model<ISiteSettings>('SiteSettings', siteSettingsSchema);
