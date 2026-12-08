import { Router } from 'express';
import { env } from '../config/env.js';
import { Article } from '../models/Article.js';
import { CarManufacturer } from '../models/CarManufacturer.js';
import { Product } from '../models/Product.js';
import { RealCar } from '../models/RealCar.js';

export const seoRouter = Router();

function escapeXml(val: string): string {
  return val
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function getBaseUrl(): string {
  return env.CLIENT_PUBLIC_URL.replace(/\/$/, '');
}

seoRouter.get('/robots.txt', (_req, res) => {
  const baseUrl = getBaseUrl();
  const body = [
    'User-agent: *',
    'Allow: /',
    'Disallow: /admin',
    'Disallow: /account',
    'Disallow: /cart',
    'Disallow: /checkout',
    'Disallow: /order-confirmation',
    'Disallow: /api/',
    '',
    `Sitemap: ${baseUrl}/sitemap.xml`,
    '',
  ].join('\n');

  res.status(200).type('text/plain; charset=utf-8').send(body);
});

seoRouter.get('/sitemap.xml', async (_req, res, next) => {
  try {
    const baseUrl = getBaseUrl();
    const [products, manufacturers, realCars, articles] = await Promise.all([
      Product.find({ isActive: true }).select('slug updatedAt').lean(),
      CarManufacturer.find().select('slug updatedAt').lean(),
      RealCar.find()
        .populate<{ manufacturer: { slug: string } | null }>('manufacturer', 'slug')
        .select('slug manufacturer lastUpdated updatedAt')
        .lean(),
      Article.find({ status: 'published' }).select('slug publishedAt updatedAt').lean(),
    ]);

    const entries: Array<{ loc: string; lastmod?: string; changefreq: string; priority: string }> =
      [
        { loc: `${baseUrl}/`, changefreq: 'daily', priority: '1.0' },
        { loc: `${baseUrl}/shop`, changefreq: 'daily', priority: '0.9' },
        { loc: `${baseUrl}/real-cars`, changefreq: 'weekly', priority: '0.9' },
        { loc: `${baseUrl}/compare`, changefreq: 'weekly', priority: '0.8' },
        { loc: `${baseUrl}/blog`, changefreq: 'weekly', priority: '0.8' },
        { loc: `${baseUrl}/about`, changefreq: 'monthly', priority: '0.5' },
        { loc: `${baseUrl}/contact`, changefreq: 'monthly', priority: '0.5' },
        { loc: `${baseUrl}/faq`, changefreq: 'monthly', priority: '0.5' },
        { loc: `${baseUrl}/privacy-policy`, changefreq: 'yearly', priority: '0.3' },
        { loc: `${baseUrl}/cookie-policy`, changefreq: 'yearly', priority: '0.3' },
        { loc: `${baseUrl}/terms`, changefreq: 'yearly', priority: '0.3' },
        { loc: `${baseUrl}/shipping-returns`, changefreq: 'yearly', priority: '0.3' },
      ];

    for (const p of products) {
      entries.push({
        loc: `${baseUrl}/shop/product/${p.slug}`,
        lastmod: p.updatedAt ? new Date(p.updatedAt).toISOString() : undefined,
        changefreq: 'weekly',
        priority: '0.8',
      });
    }

    for (const m of manufacturers) {
      entries.push({
        loc: `${baseUrl}/real-cars/${m.slug}`,
        lastmod: m.updatedAt ? new Date(m.updatedAt).toISOString() : undefined,
        changefreq: 'weekly',
        priority: '0.7',
      });
    }

    for (const c of realCars) {
      const mfgSlug = c.manufacturer?.slug;
      if (!mfgSlug) continue;
      const lastDate = c.lastUpdated || c.updatedAt;
      entries.push({
        loc: `${baseUrl}/real-cars/${mfgSlug}/${c.slug}`,
        lastmod: lastDate ? new Date(lastDate).toISOString() : undefined,
        changefreq: 'monthly',
        priority: '0.8',
      });
    }

    for (const a of articles) {
      const lastDate = a.updatedAt || a.publishedAt;
      entries.push({
        loc: `${baseUrl}/blog/${a.slug}`,
        lastmod: lastDate ? new Date(lastDate).toISOString() : undefined,
        changefreq: 'monthly',
        priority: '0.7',
      });
    }

    const xml = [
      '<?xml version="1.0" encoding="UTF-8"?>',
      '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
      ...entries.map((entry) => {
        const parts = [`    <loc>${escapeXml(entry.loc)}</loc>`];
        if (entry.lastmod) parts.push(`    <lastmod>${escapeXml(entry.lastmod)}</lastmod>`);
        parts.push(`    <changefreq>${entry.changefreq}</changefreq>`);
        parts.push(`    <priority>${entry.priority}</priority>`);
        return `  <url>\n${parts.join('\n')}\n  </url>`;
      }),
      '</urlset>',
    ].join('\n');

    res.status(200).type('application/xml; charset=utf-8').send(xml);
  } catch (error) {
    next(error);
  }
});
