import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createApp } from '../app.js';
import { createTestProduct } from './helpers.js';
import {
  ArticleCategory,
  AuditLog,
  Brand,
  CarManufacturer,
  Order,
  Product,
  ProductCategory,
  RealCar,
  User,
} from '../models/index.js';
import { seedDatabase } from '../seeds/seedDatabase.js';

function extractCookie(setCookieHeader: string[] | undefined, name: string): string {
  for (const cookie of setCookieHeader ?? []) {
    const match = cookie.match(new RegExp(`^${name}=([^;]+)`));
    if (match) return match[1];
  }
  return '';
}

describe('Phase 7 Admin Dashboard REST API', () => {
  let mongod: MongoMemoryServer;
  const app = createApp();
  let adminCookies: string[] = [];
  let adminCsrf = '';

  beforeAll(async () => {
    mongod = await MongoMemoryServer.create();
    await mongoose.connect(mongod.getUri());
    await seedDatabase();

    const hash = await bcrypt.hash('Admin!2026Strong', 10);
    await User.create({
      name: 'Admin User',
      email: 'admin@minicarworld.lk',
      passwordHash: hash,
      phone: '+94110000000',
      role: 'admin',
      isActive: true,
    });

    const login = await request(app).post('/api/auth/login').send({
      email: 'admin@minicarworld.lk',
      password: 'Admin!2026Strong',
    });
    adminCookies = login.headers['set-cookie'] as unknown as string[];
    adminCsrf = extractCookie(adminCookies, 'mcw_csrf');
  });

  afterAll(async () => {
    await mongoose.disconnect();
    await mongod.stop();
  });

  it('loads dashboard KPIs and creates/edits/deletes products and categories with audit log', async () => {
    const dash = await request(app).get('/api/admin/dashboard?days=14').set('Cookie', adminCookies);
    expect(dash.status).toBe(200);
    expect(dash.body.data.kpis.totalProducts).toBe(0);

    const cat = await ProductCategory.findOne().lean();
    const brand = await Brand.findOne().lean();

    const created = await request(app)
      .post('/api/admin/products')
      .set('Cookie', adminCookies)
      .set('X-CSRF-Token', adminCsrf)
      .send({
        name: 'Porsche 918 Spyder 1:18',
        description: 'Hybrid hypercar miniature model.',
        brand: brand!._id.toString(),
        category: cat!._id.toString(),
        modelRepresented: 'Porsche 918 Spyder',
        scale: '1:18',
        price: 52000,
        stock: 4,
      });
    expect(created.status).toBe(201);
    const prodId = created.body.data._id;

    const updated = await request(app)
      .put(`/api/admin/products/${prodId}`)
      .set('Cookie', adminCookies)
      .set('X-CSRF-Token', adminCsrf)
      .send({ price: 49500 });
    expect(updated.status).toBe(200);
    expect(updated.body.data.price).toBe(49500);

    const deleted = await request(app)
      .delete(`/api/admin/products/${prodId}`)
      .set('Cookie', adminCookies)
      .set('X-CSRF-Token', adminCsrf);
    expect(deleted.status).toBe(200);

    const logs = await AuditLog.find({ resourceId: prodId }).lean();
    expect(logs.length).toBeGreaterThanOrEqual(3);
  });

  it('updates real car specs & sources and sanitizes article HTML', async () => {
    const mfg = await CarManufacturer.findOne({ slug: 'bmw' }).lean();
    const car = await RealCar.findOne({ slug: 'm5-f90' }).lean();

    const carUpdate = await request(app)
      .put(`/api/admin/cars/${car!._id}`)
      .set('Cookie', adminCookies)
      .set('X-CSRF-Token', adminCsrf)
      .send({
        manufacturer: mfg!._id.toString(),
        engine: {
          ...car!.engine,
          sources: [
            {
              title: 'BMW PressClub Updated',
              url: 'https://www.press.bmwgroup.com',
              accessedAt: '2026-12-08',
            },
          ],
        },
      });
    expect(carUpdate.status).toBe(200);
    expect(carUpdate.body.data.engine.sources[0].title).toBe('BMW PressClub Updated');

    const artCat = await ArticleCategory.findOne().lean();
    const artRes = await request(app)
      .post('/api/admin/articles')
      .set('Cookie', adminCookies)
      .set('X-CSRF-Token', adminCsrf)
      .send({
        title: 'Sanitized Collector Guide',
        excerpt: 'Testing server-side HTML sanitization for blog posts.',
        contentHtml: '<h2>Guide</h2><script>alert(1)</script><p>Safe text</p>',
        featuredImage: 'https://images.example.com/collector-guide.png',
        category: artCat!._id.toString(),
        status: 'published',
      });
    expect(artRes.status).toBe(201);
    expect(artRes.body.data.featuredImage).toBe(
      'https://images.example.com/collector-guide.png',
    );
    expect(artRes.body.data.contentHtml).not.toContain('<script>');
    expect(artRes.body.data.contentHtml).toContain('Safe text');
  });

  it('restores stock once when admin cancels an order and rejects invalid upload payloads', async () => {
    const prod = await createTestProduct({
      slug: 'bmw-m3-e30-118',
      name: 'Admin Order Test Miniature',
      stock: 3,
    });
    const initialStock = prod.stock;

    const cust = await User.create({
      name: 'Order Customer',
      email: 'order-cust@example.com',
      passwordHash: await bcrypt.hash('Pass!1234', 10),
      phone: '+94771234567',
    });

    await Product.updateOne({ _id: prod._id }, { $inc: { stock: -1 } });
    const order = await Order.create({
      orderRef: 'MCW-2026-999111',
      customer: cust._id,
      items: [
        {
          product: prod._id,
          name: prod.name,
          slug: prod.slug,
          image: '/x.jpg',
          scale: prod.scale,
          unitPrice: prod.price,
          discountPercent: 0,
          finalUnitPrice: prod.price,
          quantity: 1,
          lineTotal: prod.price,
        },
      ],
      deliveryAddress: {
        fullName: 'Order Customer',
        email: 'order-cust@example.com',
        phone: '+94771234567',
        line1: '10 Main St',
        city: 'Colombo',
        postalCode: '00100',
      },
      subtotal: prod.price,
      deliveryFee: 0,
      discountTotal: 0,
      total: prod.price,
      paymentMethod: 'cod',
      paymentStatus: 'Unpaid',
      orderStatus: 'Pending',
    });

    const cancelRes = await request(app)
      .put(`/api/admin/orders/${order._id}`)
      .set('Cookie', adminCookies)
      .set('X-CSRF-Token', adminCsrf)
      .send({ orderStatus: 'Cancelled' });
    expect(cancelRes.status).toBe(200);

    const afterCancel = await Product.findById(prod._id).lean();
    expect(afterCancel!.stock).toBe(initialStock);

    // Reject fake PNG disguised file
    const badUpload = await request(app)
      .post('/api/admin/upload')
      .set('Cookie', adminCookies)
      .set('X-CSRF-Token', adminCsrf)
      .attach('images', Buffer.from('not-really-an-image'), {
        filename: 'fake.png',
        contentType: 'image/png',
      });
    expect(badUpload.status).toBe(400);

    const oversizedUpload = await request(app)
      .post('/api/admin/upload')
      .set('Cookie', adminCookies)
      .set('X-CSRF-Token', adminCsrf)
      .attach('images', Buffer.alloc(4 * 1024 * 1024 + 1), {
        filename: 'oversized.png',
        contentType: 'image/png',
      });
    expect(oversizedUpload.status).toBe(413);
    expect(oversizedUpload.body.message).toContain('4 MB or smaller');
  });
});
