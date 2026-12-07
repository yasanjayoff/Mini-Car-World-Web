import type { Response } from 'express';
import type { ValidationErrorDetail } from './ApiError.js';

export interface PaginationMeta {
  page: number;
  limit: number;
  totalItems: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

export interface ApiResponseBody<T> {
  success: boolean;
  data: T | null;
  message: string;
  errors: ValidationErrorDetail[];
  meta?: PaginationMeta;
}

export function sendSuccess<T>(
  res: Response,
  data: T,
  message = 'OK',
  statusCode = 200,
  meta?: PaginationMeta,
): Response<ApiResponseBody<T>> {
  const body: ApiResponseBody<T> = {
    success: true,
    data,
    message,
    errors: [],
  };
  if (meta) {
    body.meta = meta;
  }
  return res.status(statusCode).json(body);
}

export function sendError(
  res: Response,
  statusCode: number,
  message: string,
  errors: ValidationErrorDetail[] = [],
): Response<ApiResponseBody<null>> {
  return res.status(statusCode).json({
    success: false,
    data: null,
    message,
    errors,
  });
}
