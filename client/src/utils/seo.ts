import type { ArticleDTO, ProductDTO, RealCarDTO } from '@/types/domain';

export function getSiteOrigin(): string {
  const configured =
    (import.meta.env.VITE_PUBLIC_SITE_URL as string | undefined) ||
    (import.meta.env.VITE_SITE_URL as string | undefined);
  if (configured && configured.trim().length > 0) {
    return configured.trim().replace(/\/$/, '');
  }
  if (typeof window !== 'undefined' && window.location.origin) {
    return window.location.origin.replace(/\/$/, '');
  }
  return 'https://minicarworld.lk';
}

export function buildCanonicalUrl(path: string): string {
  const origin = getSiteOrigin();
  const normalized = path.startsWith('/') ? path : `/${path}`;
  return `${origin}${normalized}`;
}

export function buildAbsoluteAssetUrl(url?: string): string {
  if (!url) return `${getSiteOrigin()}/favicon.svg`;
  if (/^https?:\/\//i.test(url)) return url;
  const origin = getSiteOrigin();
  return `${origin}${url.startsWith('/') ? url : `/${url}`}`;
}

export function buildBreadcrumbJsonLd(items: Array<{ name: string; path?: string }>) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      ...(item.path ? { item: buildCanonicalUrl(item.path) } : {}),
    })),
  };
}

export function buildProductJsonLd(product: ProductDTO) {
  const effectivePrice =
    product.discountPercent > 0
      ? Math.round(product.price * (1 - product.discountPercent / 100))
      : product.price;

  return {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    description: product.description,
    image: product.images.map((img) => buildAbsoluteAssetUrl(img.url)),
    brand: {
      '@type': 'Brand',
      name: product.brand.name,
    },
    category: product.category.name,
    sku: product.slug,
    offers: {
      '@type': 'Offer',
      url: buildCanonicalUrl(`/shop/product/${product.slug}`),
      priceCurrency: 'LKR',
      price: effectivePrice,
      availability:
        product.stock > 0 ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
      itemCondition:
        product.condition === 'Pre-Owned'
          ? 'https://schema.org/UsedCondition'
          : 'https://schema.org/NewCondition',
    },
    ...(product.ratingCount > 0
      ? {
          aggregateRating: {
            '@type': 'AggregateRating',
            ratingValue: product.ratingAverage.toFixed(1),
            reviewCount: product.ratingCount,
          },
        }
      : {}),
  };
}

export function buildRealCarJsonLd(car: RealCarDTO) {
  // Strictly emit verified non-null specifications only — never invent defaults.
  const engineObj: Record<string, unknown> = { '@type': 'EngineSpecification' };
  if (car.engine.type) engineObj.name = car.engine.type;
  if (car.engine.fuelType) engineObj.fuelType = car.engine.fuelType;
  if (car.engine.maxPowerHp !== null) {
    engineObj.enginePower = {
      '@type': 'QuantitativeValue',
      value: car.engine.maxPowerHp,
      unitText: 'hp',
    };
  }
  if (car.engine.maxTorqueNm !== null) {
    engineObj.torque = {
      '@type': 'QuantitativeValue',
      value: car.engine.maxTorqueNm,
      unitText: 'Nm',
    };
  }
  if (car.engine.capacityCc !== null) {
    engineObj.engineDisplacement = {
      '@type': 'QuantitativeValue',
      value: car.engine.capacityCc,
      unitText: 'cc',
    };
  }

  return {
    '@context': 'https://schema.org',
    '@type': 'Car',
    name: `${car.manufacturer.name} ${car.model} (${car.generation})`,
    brand: {
      '@type': 'Brand',
      name: car.manufacturer.name,
    },
    model: car.model,
    vehicleModelDate: String(car.productionYears.start),
    bodyType: car.vehicleCategory,
    description: car.overview,
    image: car.images.map((img) => buildAbsoluteAssetUrl(img.url)),
    url: buildCanonicalUrl(`/real-cars/${car.manufacturer.slug}/${car.slug}`),
    ...(Object.keys(engineObj).length > 1 ? { vehicleEngine: engineObj } : {}),
    ...(car.performance.transmission ? { vehicleTransmission: car.performance.transmission } : {}),
    ...(car.performance.drivetrain ? { driveWheelConfiguration: car.performance.drivetrain } : {}),
    ...(car.performance.topSpeedKmh !== null
      ? {
          speed: {
            '@type': 'QuantitativeValue',
            value: car.performance.topSpeedKmh,
            unitText: 'km/h',
          },
        }
      : {}),
    ...(car.efficiencyAndOther.fuelConsumptionCombined
      ? { fuelConsumption: car.efficiencyAndOther.fuelConsumptionCombined }
      : {}),
    ...(car.efficiencyAndOther.co2Gkm !== null
      ? {
          emissionsCO2: car.efficiencyAndOther.co2Gkm,
        }
      : {}),
  };
}

export function buildArticleJsonLd(article: ArticleDTO) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: article.seoTitle || article.title,
    description: article.seoDescription || article.excerpt,
    image: [buildAbsoluteAssetUrl(article.featuredImage)],
    datePublished: article.publishedAt ?? undefined,
    author: {
      '@type': 'Person',
      name: article.authorName,
    },
    publisher: {
      '@type': 'Organization',
      name: 'Mini Car World',
    },
    mainEntityOfPage: buildCanonicalUrl(`/blog/${article.slug}`),
  };
}
