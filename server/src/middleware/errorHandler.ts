import type { NextFunction, Request, Response } from 'express';

export function errorHandler(
  err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  const statusCode = (err as Error & { statusCode?: number }).statusCode ?? 500;
  res.status(statusCode).json({
    error: statusCode >= 500 ? 'Internal server error' : err.message,
    message:
      statusCode >= 500
        ? 'An unexpected error occurred while processing the validation request.'
        : err.message,
  });
}
