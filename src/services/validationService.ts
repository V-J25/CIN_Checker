import type { BatchValidationResponse } from '../types/identifier';
import { validateBatchLocally } from '../utils/validationHelpers';

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL ?? '').replace(/\/$/, '');
const REQUEST_TIMEOUT_MS = 4000;

/**
 * Validates identifiers using the backend Express API when available
 * (via VITE_API_BASE_URL or the Vite /api proxy), and seamlessly falls back
 * to the identical client-side validation engine on static deployments.
 */
export async function validateIdentifiersBatch(
  rawInput: string
): Promise<BatchValidationResponse> {
  const endpoint = API_BASE_URL ? `${API_BASE_URL}/api/validate` : '/api/validate';

  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({ input: rawInput }),
      signal: controller.signal,
    });

    if (response.status === 429) {
      throw new Error('RATE_LIMITED');
    }

    if (!response.ok) {
      // Fall back to local structural validation if backend is not deployed
      return validateBatchLocally(rawInput);
    }

    const data = (await response.json()) as BatchValidationResponse;
    return {
      ...data,
      meta: {
        ...data.meta,
        mode: 'api',
      },
    };
  } catch (err) {
    if (err instanceof Error && err.message === 'RATE_LIMITED') {
      throw err;
    }
    return validateBatchLocally(rawInput);
  } finally {
    window.clearTimeout(timeoutId);
  }
}
