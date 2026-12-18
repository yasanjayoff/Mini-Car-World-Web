import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createTestProduct } from './helpers.js';
import { Product, SiteSettings } from '../models/index.js';
import { seedDatabase } from '../seeds/seedDatabase.js';

describe('Catalog seeding', () => {
  let mongod: MongoMemoryServer;

  beforeAll(async () => {
    mongod = await MongoMemoryServer.create();
    await mongoose.connect(mongod.getUri());
    await seedDatabase();
  });

  afterAll(async () => {
    await mongoose.disconnect();
    await mongod.stop();
  });

  it('removes legacy demo products once and preserves products added afterward', async () => {
    expect(await Product.countDocuments()).toBe(0);

    const legacyProduct = await createTestProduct({
      slug: 'bmw-m3-e30-118',
      name: 'Legacy Demo Miniature',
    });
    await SiteSettings.updateOne(
      { key: 'default' },
      { $set: { demoProductCleanupApplied: false } },
    );

    await seedDatabase();
    expect(await Product.exists({ _id: legacyProduct._id })).toBeNull();

    const adminProduct = await createTestProduct({
      slug: 'bmw-m3-e30-118',
      name: 'Admin Added Miniature',
    });
    await seedDatabase();

    expect(await Product.exists({ _id: adminProduct._id })).not.toBeNull();
    expect(await Product.countDocuments()).toBe(1);
  });
});
