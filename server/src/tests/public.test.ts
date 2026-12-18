import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createApp } from '../app.js';
import { Product } from '../models/index.js';
import { seedDatabase } from '../seeds/seedDatabase.js';
import { createTestProduct } from './helpers.js';

describe('Phase 2 Public REST API', () => {
  let mongod: MongoMemoryServer;
  const app = createApp();

  beforeAll(async () => {
    mongod = await MongoMemoryServer.create();
    await mongoose.connect(mongod.getUri());
    await seedDatabase();
    expect(await Product.countDocuments()).toBe(0);
    await createTestProduct({
      slug: 'public-porsche-test-product',
      name: 'Public Porsche Miniature',
      scale: '1:18',
      price: 18000,
    });
    await createTestProduct({
      slug: 'public-bmw-test-product',
      name: 'Public BMW Miniature',
      scale: '1:18',
      price: 12000,
    });
    await createTestProduct({
      slug: 'public-toyota-test-product',
      name: 'Public Toyota Miniature',
      scale: '1:64',
      price: 3000,
    });
  });

  afterAll(async () => {
    await mongoose.disconnect();
    await mongod.stop();
  });

  it('lists admin-created products with server-side pagination, filtering, and sorting', async () => {
    const res = await request(app).get('/api/products?scale=1:18&sort=price_asc&limit=5');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.length).toBeGreaterThan(0);
    expect(res.body.meta.page).toBe(1);
    for (const item of res.body.data) {
      expect(item.scale).toBe('1:18');
    }
    const prices = res.body.data.map((p: { price: number }) => p.price);
    const sorted = [...prices].sort((a, b) => a - b);
    expect(prices).toEqual(sorted);
  });

  it('fetches single product details by slug and returns 404 for missing slug', async () => {
    const okRes = await request(app).get('/api/products/public-porsche-test-product');
    expect(okRes.status).toBe(200);
    expect(okRes.body.data.product.slug).toBe('public-porsche-test-product');

    const missRes = await request(app).get('/api/products/does-not-exist-slug');
    expect(missRes.status).toBe(404);
    expect(missRes.body.success).toBe(false);
  });

  it('lists real cars, supports lookup by manufacturer/model, and preserves null specs', async () => {
    const listRes = await request(app).get('/api/cars?manufacturer=bmw');
    expect(listRes.status).toBe(200);
    expect(listRes.body.data.length).toBe(1);
    expect(listRes.body.data[0].slug).toBe('m5-f90');
    expect(listRes.body.data[0].efficiencyAndOther.co2Gkm).toBeNull();
    expect(listRes.body.data[0].engine.sources.length).toBeGreaterThan(0);

    const lookupRes = await request(app).get('/api/cars/by-manufacturer/bmw/m5');
    expect(lookupRes.status).toBe(200);
    expect(lookupRes.body.data.car.generation).toBe('F90 Competition');
  });

  it('compares multiple real cars via /api/cars/compare', async () => {
    const res = await request(app).get('/api/cars/compare?cars=m5-f90,911-gt3-992');
    expect(res.status).toBe(200);
    expect(res.body.data.length).toBe(2);
    expect(res.body.data.map((c: { slug: string }) => c.slug)).toEqual(['m5-f90', '911-gt3-992']);
  });

  it('returns only published articles on GET /api/articles', async () => {
    const res = await request(app).get('/api/articles');
    expect(res.status).toBe(200);
    expect(res.body.data.length).toBe(4);
    for (const article of res.body.data) {
      expect(article.status).toBe('published');
    }
  });

  it('validates contact and newsletter submissions safely', async () => {
    const badNews = await request(app).post('/api/newsletter').send({ email: 'not-an-email' });
    expect(badNews.status).toBe(400);
    expect(badNews.body.success).toBe(false);

    const okNews = await request(app)
      .post('/api/newsletter')
      .send({ email: 'collector@example.com' });
    expect(okNews.status).toBe(201);

    const okContact = await request(app).post('/api/contact').send({
      name: 'Nimal Silva',
      email: 'nimal@example.com',
      subject: 'Scale inquiry',
      message: 'Do you restock 1:18 Porsche models in Colombo?',
    });
    expect(okContact.status).toBe(201);
  });
});
