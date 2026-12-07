import mongoose, { Schema } from 'mongoose';
import type { Document, Model, Types } from 'mongoose';

export type ArticleStatus = 'draft' | 'published';

export interface IArticle extends Document {
  title: string;
  slug: string;
  excerpt: string;
  contentHtml: string;
  featuredImage: string;
  authorName: string;
  category: Types.ObjectId;
  tags: string[];
  relatedProducts: Types.ObjectId[];
  relatedCars: Types.ObjectId[];
  seoTitle: string;
  seoDescription: string;
  status: ArticleStatus;
  publishedAt?: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

const articleSchema = new Schema<IArticle>(
  {
    title: { type: String, required: true, trim: true, maxlength: 180 },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    excerpt: { type: String, required: true, trim: true, maxlength: 400 },
    contentHtml: { type: String, required: true },
    featuredImage: { type: String, trim: true, default: '' },
    authorName: { type: String, required: true, trim: true, default: 'Mini Car World Editorial' },
    category: {
      type: Schema.Types.ObjectId,
      ref: 'ArticleCategory',
      required: true,
      index: true,
    },
    tags: { type: [String], default: [], index: true },
    relatedProducts: [{ type: Schema.Types.ObjectId, ref: 'Product' }],
    relatedCars: [{ type: Schema.Types.ObjectId, ref: 'RealCar' }],
    seoTitle: { type: String, trim: true, default: '' },
    seoDescription: { type: String, trim: true, default: '' },
    status: { type: String, enum: ['draft', 'published'], default: 'draft', index: true },
    publishedAt: { type: Date, default: null, index: true },
  },
  { timestamps: true },
);

articleSchema.index({ title: 'text', excerpt: 'text', tags: 'text' });

export const Article: Model<IArticle> =
  mongoose.models.Article || mongoose.model<IArticle>('Article', articleSchema);
