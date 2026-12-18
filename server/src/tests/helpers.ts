import { Brand, Product, ProductCategory } from '../models/index.js';

interface TestProductOptions {
  slug: string;
  name?: string;
  scale?: string;
  price?: number;
  stock?: number;
}

export async function createTestProduct(options: TestProductOptions) {
  const [brand, category] = await Promise.all([
    Brand.findOne().orFail(),
    ProductCategory.findOne().orFail(),
  ]);

  return Product.create({
    name: options.name ?? 'Test Die-Cast Product',
    slug: options.slug,
    description: 'A miniature product created for API tests.',
    brand: brand._id,
    category: category._id,
    modelRepresented: 'Test Car',
    scale: options.scale ?? '1:18',
    price: options.price ?? 10000,
    stock: options.stock ?? 5,
    condition: 'New',
    images: [{ url: '/test-product.jpg', alt: 'Test miniature car' }],
  });
}
