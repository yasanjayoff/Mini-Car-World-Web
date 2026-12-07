import type { NextFunction, Request, Response } from 'express';

const PROHIBITED_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

/**
 * Recursively strips MongoDB operator keys (`$...`) and prototype-pollution keys
 * from request payloads in place without reassigning read-only getters.
 */
function sanitizeValue(value: unknown): unknown {
  if (Array.isArray(value)) {
    return value.map(sanitizeValue);
  }
  if (value !== null && typeof value === 'object') {
    const record = value as Record<string, unknown>;
    const clean: Record<string, unknown> = {};
    for (const [key, val] of Object.entries(record)) {
      if (PROHIBITED_KEYS.has(key) || key.startsWith('$') || key.includes('.')) {
        continue;
      }
      clean[key] = sanitizeValue(val);
    }
    return clean;
  }
  return value;
}

function mutateCleanObject(target: Record<string, unknown>): void {
  const cleaned = sanitizeValue(target) as Record<string, unknown>;
  for (const key of Object.keys(target)) {
    delete target[key];
  }
  Object.assign(target, cleaned);
}

export function mongoSanitizeMiddleware(req: Request, _res: Response, next: NextFunction): void {
  if (req.body && typeof req.body === 'object') {
    mutateCleanObject(req.body as Record<string, unknown>);
  }
  if (req.query && typeof req.query === 'object') {
    mutateCleanObject(req.query as Record<string, unknown>);
  }
  if (req.params && typeof req.params === 'object') {
    mutateCleanObject(req.params as Record<string, unknown>);
  }
  next();
}
