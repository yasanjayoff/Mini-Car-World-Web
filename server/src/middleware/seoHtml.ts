import fs from 'node:fs';
import path from 'node:path';
import type { NextFunction, Request, Response } from 'express';
import { env } from '../config/env.js';
import { Article } from '../models/Article.js';
import { CarManufacturer } from '../models/CarManufacturer.js';
import { Product } from '../models/Product.js';
import { RealCar } from '../models/RealCar.js';

interface SeoMetaPayload {
  title: string;
  description: string;
  canonicalPath: string;
  ogType: string;
  imageUrl?: string;
  jsonLd?: Record<string, unknown>;
}

function escapeAttr(val: string): string {
  return val
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function escapeJsonScript(obj: Record<string, unknown>): string {
  return JSON.stringify(obj).replace(/</g, '\\u003c');
}

export async function resolveRouteSeoMeta(urlPath: string): Promise<SeoMetaPayload> {
  const cleanPath = urlPath.split('?')[0] || '/';
  const baseUrl = env.CLIENT_PUBLIC_URL.replace(/\/$/, '');

  const productMatch = /^\/shop\/product\/([^/]+)$/.exec(cleanPath);
  if (productMatch) {
    const slug = decodeURIComponent(productMatch[1]);
    const product = await Product.findOne({ slug, isActive: true })
      .populate<{ brand: { name: string } | null }>('brand', 'name')
      .lean();
    if (product) {
      const effectivePrice =
        product.discountPercent > 0
          ? Math.round(product.price * (1 - product.discountPercent / 100))
          : product.price;
      const img = product.images[0]?.url;
      return {
        title: `${product.name} | Mini Car World`,
        description: product.description.slice(0, 155),
        canonicalPath: cleanPath,
        ogType: 'product',
        imageUrl: img,
        jsonLd: {
          '@context': 'https://schema.org',
          '@type': 'Product',
          name: product.name,
          description: product.description,
          sku: product.slug,
          brand: { '@type': 'Brand', name: product.brand?.name || 'Mini Car World' },
          offers: {
            '@type': 'Offer',
            url: `${baseUrl}${cleanPath}`,
            priceCurrency: 'LKR',
            price: effectivePrice,
            availability:
              product.stock > 0 ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
          },
        },
      };
    }
  }

  const carMatch = /^\/real-cars\/([^/]+)\/([^/]+)$/.exec(cleanPath);
  if (carMatch) {
    const mfgSlug = decodeURIComponent(carMatch[1]);
    const carSlug = decodeURIComponent(carMatch[2]);
    const mfg = await CarManufacturer.findOne({ slug: mfgSlug }).lean();
    if (mfg) {
      const car = await RealCar.findOne({
        manufacturer: mfg._id,
        slug: carSlug,
      }).lean();
      if (car) {
        const jsonLd: Record<string, unknown> = {
          '@context': 'https://schema.org',
          '@type': 'Car',
          name: `${mfg.name} ${car.model} (${car.generation})`,
          brand: { '@type': 'Brand', name: mfg.name },
          model: car.model,
          bodyType: car.vehicleCategory,
          description: car.overview,
          url: `${baseUrl}${cleanPath}`,
        };
        if (car.engine?.maxPowerHp !== null && car.engine?.maxPowerHp !== undefined) {
          jsonLd.vehicleEngine = {
            '@type': 'EngineSpecification',
            enginePower: {
              '@type': 'QuantitativeValue',
              value: car.engine.maxPowerHp,
              unitText: 'hp',
            },
          };
        }
        return {
          title: `${mfg.name} ${car.model} (${car.generation}) Specs | Mini Car World`,
          description: car.overview.slice(0, 155),
          canonicalPath: cleanPath,
          ogType: 'website',
          imageUrl: car.images[0]?.url,
          jsonLd,
        };
      }
    }
  }

  const mfgMatch = /^\/real-cars\/([^/]+)$/.exec(cleanPath);
  if (mfgMatch) {
    const mfgSlug = decodeURIComponent(mfgMatch[1]);
    const mfg = await CarManufacturer.findOne({ slug: mfgSlug }).lean();
    if (mfg) {
      return {
        title: `${mfg.name} Models & Specifications | Mini Car World`,
        description:
          mfg.description?.slice(0, 155) || `Explore ${mfg.name} vehicle specs on Mini Car World.`,
        canonicalPath: cleanPath,
        ogType: 'website',
      };
    }
  }

  const articleMatch = /^\/blog\/([^/]+)$/.exec(cleanPath);
  if (articleMatch) {
    const slug = decodeURIComponent(articleMatch[1]);
    const article = await Article.findOne({ slug, status: 'published' }).lean();
    if (article) {
      const title = article.seoTitle || article.title;
      const desc = (article.seoDescription || article.excerpt).slice(0, 155);
      return {
        title: `${title} | Mini Car World`,
        description: desc,
        canonicalPath: cleanPath,
        ogType: 'article',
        imageUrl: article.featuredImage,
        jsonLd: {
          '@context': 'https://schema.org',
          '@type': 'Article',
          headline: title,
          description: desc,
          author: { '@type': 'Person', name: article.authorName },
          mainEntityOfPage: `${baseUrl}${cleanPath}`,
        },
      };
    }
  }

  return {
    title: 'Mini Car World — Collectible Miniature Cars & Real Auto Encyclopedia',
    description:
      'Shop authentic die-cast miniature cars in Sri Lanka and explore source-verified real full-size automobile specifications and comparisons.',
    canonicalPath: cleanPath,
    ogType: 'website',
  };
}

export function applySeoMetaToHtml(
  baseHtml: string,
  meta: SeoMetaPayload,
  baseUrl: string,
): string {
  const canonicalUrl = `${baseUrl}${meta.canonicalPath}`;
  const ogImage = meta.imageUrl
    ? /^https?:\/\//i.test(meta.imageUrl)
      ? meta.imageUrl
      : `${baseUrl}${meta.imageUrl.startsWith('/') ? meta.imageUrl : `/${meta.imageUrl}`}`
    : `${baseUrl}/favicon.svg`;

  const tags = [
    `<title>${escapeAttr(meta.title)}</title>`,
    `<meta name="description" content="${escapeAttr(meta.description)}" />`,
    `<link rel="canonical" href="${escapeAttr(canonicalUrl)}" />`,
    `<meta property="og:type" content="${escapeAttr(meta.ogType)}" />`,
    `<meta property="og:title" content="${escapeAttr(meta.title)}" />`,
    `<meta property="og:description" content="${escapeAttr(meta.description)}" />`,
    `<meta property="og:url" content="${escapeAttr(canonicalUrl)}" />`,
    `<meta property="og:image" content="${escapeAttr(ogImage)}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    meta.jsonLd
      ? `<script type="application/ld+json">${escapeJsonScript(meta.jsonLd)}</script>`
      : '',
  ]
    .filter(Boolean)
    .join('\n    ');

  const withoutExistingTitle = baseHtml.replace(/<title>[\s\S]*?<\/title>/i, '');
  return withoutExistingTitle.replace(/<\/head>/i, `    ${tags}\n  </head>`);
}

export function createSeoHtmlMiddleware(distIndexPath?: string) {
  const defaultDistIndex = path.resolve(process.cwd(), '../client/dist/index.html');
  const resolvedIndexPath = distIndexPath ?? defaultDistIndex;

  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    if (req.method !== 'GET' || req.path.startsWith('/api')) {
      next();
      return;
    }

    const accept = req.headers.accept ?? '';
    if (!accept.includes('text/html') && !req.headers['user-agent']?.includes('bot')) {
      next();
      return;
    }

    if (!fs.existsSync(resolvedIndexPath)) {
      next();
      return;
    }

    try {
      const baseHtml = fs.readFileSync(resolvedIndexPath, 'utf8');
      const meta = await resolveRouteSeoMeta(req.path);
      const baseUrl = env.CLIENT_PUBLIC_URL.replace(/\/$/, '');
      const html = applySeoMetaToHtml(baseHtml, meta, baseUrl);
      res.status(200).type('text/html; charset=utf-8').send(html);
    } catch (error) {
      next(error);
    }
  };
}
