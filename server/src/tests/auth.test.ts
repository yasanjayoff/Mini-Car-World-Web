import { randomBytes } from 'node:crypto';
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createApp } from '../app.js';
import { User } from '../models/User.js';
import { ensureAdminAccount } from '../services/adminBootstrap.js';

function extractCookie(setCookieHeader: string[] | undefined, name: string): string | null {
  if (!setCookieHeader) return null;
  for (const cookie of setCookieHeader) {
    const match = cookie.match(new RegExp(`^${name}=([^;]+)`));
    if (match) return match[1];
  }
  return null;
}

describe('Phase 4 Authentication, CSRF & RBAC', () => {
  let mongod: MongoMemoryServer;
  const app = createApp();

  beforeAll(async () => {
    mongod = await MongoMemoryServer.create();
    await mongoose.connect(mongod.getUri());
  });

  afterAll(async () => {
    await mongoose.disconnect();
    await mongod.stop();
  });

  it('registers a customer, enforces CSRF on cookie-authenticated mutations, and blocks admin routes', async () => {
    const regRes = await request(app).post('/api/auth/register').send({
      name: 'Kasun Perera',
      email: 'kasun@gmail.com',
      phone: '+94771234567',
      country: 'LK',
      password: 'Password!2026',
      confirmPassword: 'Password!2026',
      role: 'admin',
    });

    expect(regRes.status).toBe(201);
    expect(regRes.body.data.user.role).toBe('customer');
    expect(regRes.body.data.user.phone).toBe('+94771234567');
    const cookies = regRes.headers['set-cookie'] as unknown as string[];
    const csrf = extractCookie(cookies, 'mcw_csrf');
    expect(csrf).toBeTruthy();

    // Authenticated GET /me succeeds
    const meRes = await request(app).get('/api/auth/me').set('Cookie', cookies);
    expect(meRes.status).toBe(200);
    expect(meRes.body.data.email).toBe('kasun@gmail.com');

    // Customer cannot reach admin routes (403)
    const adminPingRes = await request(app).get('/api/admin/ping').set('Cookie', cookies);
    expect(adminPingRes.status).toBe(403);

    // State-changing request without X-CSRF-Token fails with 403
    const noCsrfRes = await request(app)
      .put('/api/account/profile')
      .set('Cookie', cookies)
      .send({ name: 'Kasun Perera', phone: '+94771234567' });
    expect(noCsrfRes.status).toBe(403);

    // State-changing request WITH valid X-CSRF-Token succeeds
    const okProfileRes = await request(app)
      .put('/api/account/profile')
      .set('Cookie', cookies)
      .set('X-CSRF-Token', csrf!)
      .send({ name: 'Kasun Perera', phone: '+94771234567' });
    expect(okProfileRes.status).toBe(200);
    expect(okProfileRes.body.data.name).toBe('Kasun Perera');
  });

  it('rejects invalid registration data and duplicate Gmail addresses', async () => {
    const invalidRequests: { name: string; email: string; phone: string; password?: string }[] = [
      { name: 'Kasun123 Silva', email: 'valid@gmail.com', phone: '771234567' },
      { name: 'Nimal Silva', email: 'person@yahoo.com', phone: '771234567' },
      { name: 'Nimal Silva', email: 'valid@gmail.com', phone: '12345' },
      { name: 'Nimal Silva', email: 'valid@gmail.com', phone: '771234567', password: 'weak' },
    ];

    for (const invalid of invalidRequests) {
      const response = await request(app).post('/api/auth/register').send({
        ...invalid,
        country: 'LK',
        password: invalid.password ?? 'Password!2026',
        confirmPassword: invalid.password ?? 'Password!2026',
      });
      expect(response.status).toBe(400);
    }

    const duplicate = await request(app).post('/api/auth/register').send({
      name: 'Kasun Perera',
      email: 'KASUN@gmail.com ',
      country: 'LK',
      phone: '771234567',
      password: 'Password!2026',
      confirmPassword: 'Password!2026',
    });
    expect(duplicate.status).toBe(409);
  });

  it('initializes an admin once and preserves existing account credentials and role', async () => {
    const bootstrapPassword = `Bootstrap!${randomBytes(8).toString('hex')}a1`;
    const newAdminOptions = {
      name: 'Site Administrator',
      email: 'bootstrap-admin@gmail.com',
      password: bootstrapPassword,
    };
    expect(await ensureAdminAccount(newAdminOptions)).toEqual({ status: 'created' });
    const createdAdmin = await User.findOne({ email: newAdminOptions.email }).select('+passwordHash');
    expect(createdAdmin?.role).toBe('admin');
    const originalHash = createdAdmin?.passwordHash;
    expect(
      await ensureAdminAccount({ ...newAdminOptions, password: 'Changed!Password2026' }),
    ).toEqual({ status: 'already-admin' });
    const preservedAdmin = await User.findOne({ email: newAdminOptions.email }).select(
      '+passwordHash',
    );
    expect(preservedAdmin?.passwordHash).toBe(originalHash);

    const adminLogin = await request(app).post('/api/auth/login').send({
      email: newAdminOptions.email,
      password: bootstrapPassword,
    });
    expect(adminLogin.status).toBe(200);
    expect(adminLogin.body.data.user.role).toBe('admin');
    const adminAccess = await request(app)
      .get('/api/admin/ping')
      .set('Cookie', adminLogin.headers['set-cookie'] as unknown as string[]);
    expect(adminAccess.status).toBe(200);

    const existingHash = await bcrypt.hash('Customer!2026Pass', 10);
    await User.create({
      name: 'Existing Customer',
      email: 'existing-admin@gmail.com',
      passwordHash: existingHash,
      role: 'customer',
    });
    expect(
      await ensureAdminAccount({
        ...newAdminOptions,
        email: 'existing-admin@gmail.com',
      }),
    ).toEqual({ status: 'existing-account' });
    const preservedCustomer = await User.findOne({ email: 'existing-admin@gmail.com' }).select(
      '+passwordHash',
    );
    expect(preservedCustomer?.role).toBe('customer');
    expect(preservedCustomer?.passwordHash).toBe(existingHash);
  });

  it('blocks inactive accounts and invalidates sessions on logout', async () => {
    const inactiveHash = await bcrypt.hash('Password!2026', 10);
    await User.create({
      name: 'Inactive User',
      email: 'inactive@example.com',
      passwordHash: inactiveHash,
      phone: '+94770000000',
      role: 'customer',
      isActive: false,
    });

    const inactiveRes = await request(app).post('/api/auth/login').send({
      email: 'inactive@example.com',
      password: 'Password!2026',
    });
    expect(inactiveRes.status).toBe(403);

    const loginRes = await request(app).post('/api/auth/login').send({
      email: 'kasun@gmail.com',
      password: 'Password!2026',
      rememberMe: true,
    });
    expect(loginRes.status).toBe(200);
    const cookies = loginRes.headers['set-cookie'] as unknown as string[];
    const csrf = extractCookie(cookies, 'mcw_csrf')!;

    const logoutRes = await request(app)
      .post('/api/auth/logout')
      .set('Cookie', cookies)
      .set('X-CSRF-Token', csrf);
    expect(logoutRes.status).toBe(200);

    // Old access token cookie is now invalid due to tokenVersion increment
    const meAfterLogout = await request(app).get('/api/auth/me').set('Cookie', cookies);
    expect(meAfterLogout.status).toBe(401);
  });

  it('does not leak email existence on forgot-password and enforces admin role', async () => {
    const unknownRes = await request(app)
      .post('/api/auth/forgot-password')
      .send({ email: 'nobody@example.com' });
    expect(unknownRes.status).toBe(200);

    const adminHash = await bcrypt.hash('Admin!2026Strong', 10);
    await User.create({
      name: 'Admin',
      email: 'admin@minicarworld.lk',
      passwordHash: adminHash,
      phone: '+94110000000',
      role: 'admin',
      isActive: true,
    });

    const adminLogin = await request(app).post('/api/auth/login').send({
      email: 'admin@minicarworld.lk',
      password: 'Admin!2026Strong',
    });
    expect(adminLogin.status).toBe(200);
    const adminCookies = adminLogin.headers['set-cookie'] as unknown as string[];

    const adminPing = await request(app).get('/api/admin/ping').set('Cookie', adminCookies);
    expect(adminPing.status).toBe(200);
  });
});
