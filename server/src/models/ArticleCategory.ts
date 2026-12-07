import mongoose, { Schema } from 'mongoose';
import type { Document, Model } from 'mongoose';

export interface IArticleCategory extends Document {
  name: string;
  slug: string;
  description: string;
  createdAt: Date;
  updatedAt: Date;
}

const articleCategorySchema = new Schema<IArticleCategory>(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    description: { type: String, trim: true, default: '' },
  },
  { timestamps: true },
);

export const ArticleCategory: Model<IArticleCategory> =
  mongoose.models.ArticleCategory ||
  mongoose.model<IArticleCategory>('ArticleCategory', articleCategorySchema);
