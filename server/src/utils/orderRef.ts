import crypto from 'node:crypto';

/**
 * Generates a unique human-readable order reference: MCW-YYYY-XXXXXX
 */
export function generateOrderRef(): string {
  const year = new Date().getFullYear();
  const num = crypto.randomInt(100000, 999999);
  return `MCW-${year}-${num}`;
}
