import type { NextFunction, Request, Response } from 'express';
import { isEnrichmentConfigured } from '../services/mcaEnrichmentService.js';
import { validateBatchOnServer } from '../services/validationService.js';
import { validateRequestSchema } from '../validators/requestSchemas.js';

export function getHealth(_req: Request, res: Response): void {
  res.json({
    status: 'ok',
    service: 'filesure-cin-checker-api',
    timestamp: new Date().toISOString(),
    enrichmentConfigured: isEnrichmentConfigured(),
  });
}

export async function validateIdentifiers(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const parsed = validateRequestSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        error: 'Validation failed',
        message: parsed.error.issues[0]?.message ?? 'Invalid request payload.',
        issues: parsed.error.issues,
      });
      return;
    }

    const result = await validateBatchOnServer(parsed.data.input);
    res.status(200).json(result);
  } catch (err) {
    next(err);
  }
}
