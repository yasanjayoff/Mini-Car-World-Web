import crypto from 'node:crypto';
import { env } from '../config/env.js';

function md5Upper(input: string): string {
  return crypto.createHash('md5').update(input).digest('hex').toUpperCase();
}

export function formatPayHereAmount(amount: number): string {
  return Number(amount).toFixed(2);
}

/**
 * Generates outbound PayHere checkout MD5 hash per PayHere documentation:
 * strtoupper(md5(merchant_id + order_id + amount_formatted + currency + strtoupper(md5(merchant_secret))))
 */
export function generatePayHereCheckoutHash(params: {
  merchantId: string;
  merchantSecret: string;
  orderRef: string;
  amount: number;
  currency?: string;
}): string {
  const currency = params.currency ?? 'LKR';
  const hashedSecret = md5Upper(params.merchantSecret);
  const amountFormatted = formatPayHereAmount(params.amount);
  return md5Upper(
    `${params.merchantId}${params.orderRef}${amountFormatted}${currency}${hashedSecret}`,
  );
}

/**
 * Verifies inbound PayHere server-to-server notification signature:
 * strtoupper(md5(merchant_id + order_id + payhere_amount + payhere_currency + status_code + strtoupper(md5(merchant_secret))))
 */
export function verifyPayHereNotifySignature(payload: {
  merchant_id: string;
  order_id: string;
  payhere_amount: string;
  payhere_currency: string;
  status_code: string;
  md5sig: string;
}): boolean {
  if (!env.PAYHERE_MERCHANT_ID || !env.PAYHERE_MERCHANT_SECRET) {
    return false;
  }
  if (payload.merchant_id !== env.PAYHERE_MERCHANT_ID) {
    return false;
  }
  const hashedSecret = md5Upper(env.PAYHERE_MERCHANT_SECRET);
  const expectedSig = md5Upper(
    `${payload.merchant_id}${payload.order_id}${payload.payhere_amount}${payload.payhere_currency}${payload.status_code}${hashedSecret}`,
  );
  return expectedSig === String(payload.md5sig ?? '').toUpperCase();
}

export function getPayHereCheckoutUrl(): string {
  return env.PAYHERE_MODE === 'live'
    ? 'https://www.payhere.lk/pay/checkout'
    : 'https://sandbox.payhere.lk/pay/checkout';
}
