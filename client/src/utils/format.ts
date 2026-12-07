/**
 * Formats an amount in Sri Lankan Rupees (LKR).
 */
export function formatLkr(amount: number): string {
  return `LKR ${new Intl.NumberFormat('en-LK', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(Math.round(amount))}`;
}

export function calculateDiscountedPrice(price: number, discountPercent = 0): number {
  if (discountPercent <= 0) return price;
  const clamped = Math.min(Math.max(discountPercent, 0), 95);
  return Math.round(price * (1 - clamped / 100));
}

export function formatSpecValue(value: string | number | null | undefined, unit?: string): string {
  if (value === null || value === undefined || value === '') {
    return 'Not available';
  }
  return unit ? `${value} ${unit}` : String(value);
}
