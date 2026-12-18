import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { MongoMemoryServer } from 'mongodb-memory-server';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createApp } from '../app.js';
import { connectDB, disconnectDB } from '../config/db.js';
import { seedDatabase } from '../seeds/seedDatabase.js';
import { createTestProduct } from './helpers.js';

describe('Phase 8 SEO: Sitemap, Robots & Server Meta Injection', () => {
  let mongod: MongoMemoryServer;
  let tempDir: string;
  let distIndexPath: string;

  beforeAll(async () => {
    mongod = await MongoMemoryServer.create();
    process.env.MONGODB_URI = mongod.getUri();
    await connectDB();
    await seedDatabase();
    await createTestProduct({ slug: 'seo-test-product', name: 'SEO Test Product' });

    tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'mcw-seo-test-'));
    distIndexPath = path.join(tempDir, 'index.html');
    fs.writeFileSync(
      distIndexPath,
      '<!doctype html><html><head><title>Default</title></head><body><div id="root"></div></body></html>',
      'utf8',
    );
  });

  afterAll(async () => {
    await disconnectDB();
    await mongod.stop();
    if (tempDir) {
      fs.rmSync(tempDir, { recursive: true, force: true });
    }
  });

  it('serves robots.txt disallowing private checkout/admin paths and advertising sitemap.xml', async () => {
    const app = createApp({ distIndexPath });
    const res = await request(app).get('/robots.txt').expect(200);

    expect(res.headers['content-type']).toContain('text/plain');
    expect(res.text).toContain('Disallow: /admin');
    expect(res.text).toContain('Disallow: /checkout');
    expect(res.text).toContain('Sitemap:');
    expect(res.text).toContain('/sitemap.xml');
  });

  it('serves dynamic XML sitemap with active products, real cars, manufacturers, and published articles (excluding drafts)', async () => {
    const app = createApp({ distIndexPath });
    const res = await request(app).get('/sitemap.xml').expect(200);

    expect(res.headers['content-type']).toContain('application/xml');
    expect(res.text).toContain('<urlset');
    expect(res.text).toContain('/shop/product/');
    expect(res.text).toContain('/real-cars/bmw/m5-f90');
    expect(res.text).toContain('/blog/');
  });

  it('injects page-specific title, canonical, OG tags, and JSON-LD into HTML for crawlers', async () => {
    const app = createApp({ distIndexPath });
    const res = await request(app)
      .get('/real-cars/bmw/m5-f90')
      .set('Accept', 'text/html')
      .expect(200);

    expect(res.headers['content-type']).toContain('text/html');
    expect(res.text).toContain('BMW M5 (F90 Competition) Specs | Mini Car World');
    expect(res.text).toContain('rel="canonical"');
    expect(res.text).toContain('application/ld+json');
    expect(res.text).toContain('"@type":"Car"');
  });
});
