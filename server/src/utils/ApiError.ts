export interface ValidationErrorDetail {
  field?: string;
  message: string;
}

/**
 * Operational application error carrying HTTP status and optional field errors.
 */
export class ApiError extends Error {
  public readonly statusCode: number;
  public readonly errors: ValidationErrorDetail[];
  public readonly isOperational: boolean;

  constructor(
    statusCode: number,
    message: string,
    errors: ValidationErrorDetail[] = [],
    isOperational = true,
  ) {
    super(message);
    this.name = 'ApiError';
    this.statusCode = statusCode;
    this.errors = errors;
    this.isOperational = isOperational;
    Object.setPrototypeOf(this, new.target.prototype);
  }
}
