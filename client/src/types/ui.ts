export interface ProductCardItem {
  id: string;
  name: string;
  slug: string;
  brandName: string;
  scale: string;
  price: number;
  discountPercent?: number;
  stock: number;
  imageUrl: string;
  imageAlt?: string;
  condition?: string;
}

export interface CarCardItem {
  id: string;
  manufacturerName: string;
  manufacturerSlug: string;
  model: string;
  generation: string;
  slug: string;
  productionYearsLabel: string;
  imageUrl: string;
  imageAlt?: string;
  maxPowerHp?: number | null;
  zeroToHundredSec?: number | null;
  drivetrain?: string | null;
}

export interface BreadcrumbItem {
  label: string;
  to?: string;
}
