import crypto from 'node:crypto';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createApp } from '../app.js';
import { env } from '../config/env.js';
import { Order, Product } from '../models/index.js';
import { seedDatabase } from '../seeds/seedDatabase.js';
import { createTestProduct } from './helpers.js';

function extractCookie(setCookieHeader: string[] | undefined, name: string): string {
  for (const cookie of setCookieHeader ?? []) {
    const match = cookie.match(new RegExp(`^${name}=([^;]+)`));
    if (match) return match[1];
  }
  return '';
}

function md5Upper(s: string): string {
  return crypto.createHash('md5').update(s).digest('hex').toUpperCase();
}

describe('Phase 5 E-Commerce, Stock Integrity, PayHere & Order Ownership', () => {
  let mongod: MongoMemoryServer;
  const app = createApp();

  beforeAll(async () => {
    mongod = await MongoMemoryServer.create();
    await mongoose.connect(mongod.getUri());
    await seedDatabase();
    await createTestProduct({
      slug: 'toyota-gr86-zn8-164',
      name: 'Toyota GR86 Test Miniature',
      scale: '1:64',
      price: 2950,
      stock: 2,
    });
    await createTestProduct({
      slug: 'honda-civic-type-r-fl5-164',
      name: 'Honda Civic Test Miniature',
      scale: '1:64',
      price: 3450,
      stock: 4,
    });
    env.PAYHERE_MERCHANT_ID = '1211149';
    env.PAYHERE_MERCHANT_SECRET = 'TEST_PAYHERE_SECRET';
  });

  afterAll(async () => {
    await mongoose.disconnect();
    await mongod.stop();
  });

  it('merges guest cart capped at stock, enforces idempotent order creation, and isolates customer orders', async () => {
    const prod = await Product.findOne({ slug: 'toyota-gr86-zn8-164' }).lean();
    expect(prod).toBeTruthy();
    expect(prod!.stock).toBe(2);

    // Guest quote calculates server LKR pricing & delivery fee
    const quoteRes = await request(app)
      .post('/api/cart/quote')
      .send({ items: [{ productId: prod!._id.toString(), quantity: 10 }] });
    expect(quoteRes.status).toBe(200);
    expect(quoteRes.body.data.items[0].quantity).toBe(2); // capped at stock 2
    expect(quoteRes.body.data.summary.subtotal).toBe(2950 * 2);

    // Register Customer A
    const custARes = await request(app).post('/api/auth/register').send({
      name: 'Customer A',
      email: 'cust-a@gmail.com',
      phone: '+94771111111',
      password: 'Password!2026',
      confirmPassword: 'Password!2026',
    });
    const cookiesA = custARes.headers['set-cookie'] as unknown as string[];
    const csrfA = extractCookie(cookiesA, 'mcw_csrf');

    // Merge guest cart (capped at stock 2)
    const mergeRes = await request(app)
      .post('/api/cart/merge')
      .set('Cookie', cookiesA)
      .set('X-CSRF-Token', csrfA)
      .send({ items: [{ productId: prod!._id.toString(), quantity: 5 }] });
    expect(mergeRes.status).toBe(200);
    expect(mergeRes.body.data.items[0].quantity).toBe(2);

    // Place COD order with Idempotency-Key
    const idempKey = 'order-key-001';
    const orderPayload = {
      deliveryAddress: {
        fullName: 'Customer A',
        email: 'cust-a@example.com',
        phone: '+94771111111',
        line1: '123 Galle Road',
        city: 'Colombo',
        postalCode: '00300',
      },
      orderNotes: 'Ring bell',
      paymentMethod: 'cod',
    };

    const order1 = await request(app)
      .post('/api/orders')
      .set('Cookie', cookiesA)
      .set('X-CSRF-Token', csrfA)
      .set('Idempotency-Key', idempKey)
      .send(orderPayload);
    expect(order1.status).toBe(201);
    expect(order1.body.data.order.orderRef).toMatch(/^MCW-\d{4}-\d{6}$/);
    expect(order1.body.data.order.total).toBe(2950 * 2 + 450);

    // Retry with same Idempotency-Key -> returns existing order, does NOT double create
    const orderDup = await request(app)
      .post('/api/orders')
      .set('Cookie', cookiesA)
      .set('X-CSRF-Token', csrfA)
      .set('Idempotency-Key', idempKey)
      .send(orderPayload);
    expect(orderDup.status).toBe(200);
    expect(orderDup.body.data.order._id).toBe(order1.body.data.order._id);

    const updatedProd = await Product.findById(prod!._id).lean();
    expect(updatedProd!.stock).toBe(0);

    // Register Customer B -> cannot access Customer A's order
    const custBRes = await request(app).post('/api/auth/register').send({
      name: 'Customer B',
      email: 'cust-b@gmail.com',
      phone: '+94772222222',
      password: 'Password!2026',
      confirmPassword: 'Password!2026',
    });
    const cookiesB = custBRes.headers['set-cookie'] as unknown as string[];
    const csrfB = extractCookie(cookiesB, 'mcw_csrf');

    const forbiddenRead = await request(app)
      .get(`/api/orders/${order1.body.data.order._id}`)
      .set('Cookie', cookiesB);
    expect(forbiddenRead.status).toBe(404);

    // Non-purchaser Customer B cannot review product
    const fakeReview = await request(app)
      .post(`/api/products/${prod!.slug}/reviews`)
      .set('Cookie', cookiesB)
      .set('X-CSRF-Token', csrfB)
      .send({ rating: 5, title: 'Great', comment: 'Loved the die-cast details!' });
    expect(fakeReview.status).toBe(403);

    // Verified purchaser Customer A CAN review
    const realReview = await request(app)
      .post(`/api/products/${prod!.slug}/reviews`)
      .set('Cookie', cookiesA)
      .set('X-CSRF-Token', csrfA)
      .send({ rating: 5, title: 'Awesome GR86', comment: 'Super clean paint and wheels!' });
    expect(realReview.status).toBe(201);
  });

  it('rejects tampered PayHere notifications and verifies authentic PayHere notify callback', async () => {
    const prod = await Product.findOne({ slug: 'honda-civic-type-r-fl5-164' }).lean();
    expect(prod).toBeTruthy();

    const loginRes = await request(app).post('/api/auth/login').send({
      email: 'cust-a@gmail.com',
      password: 'Password!2026',
    });
    const cookies = loginRes.headers['set-cookie'] as unknown as string[];
    const csrf = extractCookie(cookies, 'mcw_csrf');

    await request(app)
      .post('/api/cart/items')
      .set('Cookie', cookies)
      .set('X-CSRF-Token', csrf)
      .send({ productId: prod!._id.toString(), quantity: 1 });

    const orderRes = await request(app)
      .post('/api/orders')
      .set('Cookie', cookies)
      .set('X-CSRF-Token', csrf)
      .set('Idempotency-Key', 'payhere-order-001')
      .send({
        deliveryAddress: {
          fullName: 'Customer A',
          email: 'cust-a@example.com',
          phone: '+94771111111',
          line1: '123 Galle Road',
          city: 'Colombo',
          postalCode: '00300',
        },
        orderNotes: '',
        paymentMethod: 'payhere',
      });

    expect(orderRes.status).toBe(201);
    const { order, payherePayload } = orderRes.body.data;
    expect(order.paymentStatus).toBe('Unpaid');
    expect(payherePayload.hash).toBeTruthy();

    // Fake PayHere callback with invalid md5sig must be rejected
    const fakeNotify = await request(app).post('/api/payments/payhere/notify').send({
      merchant_id: env.PAYHERE_MERCHANT_ID,
      order_id: order.orderRef,
      payment_id: '999999',
      payhere_amount: payherePayload.amount,
      payhere_currency: 'LKR',
      status_code: '2',
      md5sig: 'INVALID_SIG',
    });
    expect(fakeNotify.status).toBe(400);

    // Authentic PayHere callback marks order Paid & Confirmed
    const hashedSecret = md5Upper(env.PAYHERE_MERCHANT_SECRET);
    const validSig = md5Upper(
      `${env.PAYHERE_MERCHANT_ID}${order.orderRef}${payherePayload.amount}LKR2${hashedSecret}`,
    );

    const validNotify = await request(app).post('/api/payments/payhere/notify').send({
      merchant_id: env.PAYHERE_MERCHANT_ID,
      order_id: order.orderRef,
      payment_id: '320025120',
      payhere_amount: payherePayload.amount,
      payhere_currency: 'LKR',
      status_code: '2',
      md5sig: validSig,
    });
    expect(validNotify.status).toBe(200);

    const paidOrder = await Order.findById(order._id).lean();
    expect(paidOrder!.paymentStatus).toBe('Paid');
    expect(paidOrder!.orderStatus).toBe('Confirmed');
  });
});
