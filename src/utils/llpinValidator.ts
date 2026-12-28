import type { DecodedLlpinDetails, ValidationError } from '../types/identifier';

export interface LlpinValidationOutput {
  isValid: boolean;
  normalized: string;
  errors: ValidationError[];
  warnings: string[];
  decoded?: DecodedLlpinDetails;
}

/**
 * Validates and decodes an Indian Limited Liability Partnership Identification Number (LLPIN).
 * Official MCA format: AAA-1234 (3 uppercase ASCII letters, hyphen, 4 numeric digits).
 *
 * Input normalization handles optional hyphens, extra whitespace, and lowercase letters
 * while preserving the user's original input separately for display.
 *
 * Note: Unlike a CIN, an LLPIN does NOT encode state, year of incorporation, or industry.
 */
export function validateLlpin(rawInput: string): LlpinValidationOutput {
  const errors: ValidationError[] = [];
  const warnings: string[] = [];

  const trimmed = rawInput.trim();
  const compact = trimmed.replace(/[\s\u2010-\u2015]+/g, '-').toUpperCase();
  const noHyphen = compact.replace(/-/g, '');

  // If the user omitted the hyphen (e.g., AAA1234) or used spaces (AAA 1234)
  if (/^[A-Z]{3}\d{4}$/.test(noHyphen)) {
    const formatted = `${noHyphen.slice(0, 3)}-${noHyphen.slice(3)}`;

    if (trimmed !== formatted) {
      if (!trimmed.includes('-') && !trimmed.includes(' ')) {
        warnings.push(`Normalized by inserting the standard hyphen: "${formatted}".`);
      } else if (trimmed.toUpperCase() !== formatted) {
        warnings.push(`Normalized spacing/separator to standard MCA format: "${formatted}".`);
      } else if (trimmed !== formatted) {
        warnings.push('Converted lowercase letters to uppercase for validation.');
      }
    }

    const sequenceNumber = noHyphen.slice(3);
    if (sequenceNumber === '0000') {
      errors.push({
        code: 'LLPIN_ZERO_SEQUENCE',
        field: 'Sequence Number',
        message: 'Sequence number "0000" is invalid. Sequential MCA LLPIN numbers start from 0001.',
      });
      return { isValid: false, normalized: formatted, errors, warnings };
    }

    // Warn on unexpected extra hyphens (like A-AA-1234)
    if (compact !== formatted && compact.includes('-')) {
      warnings.push(`Unexpected hyphen placement in original input; normalized to "${formatted}".`);
    }

    return {
      isValid: true,
      normalized: formatted,
      errors: [],
      warnings,
      decoded: {
        series: noHyphen.slice(0, 3),
        sequenceNumber,
        formattedLlpin: formatted,
        note: 'LLPINs are sequential identifiers assigned chronologically by the MCA. They do not encode state, year of incorporation, or industry.',
      },
    };
  }

  // Otherwise provide exact, actionable error diagnostics
  if (/[^A-Z0-9-]/.test(compact)) {
    const badChars = Array.from(new Set(compact.match(/[^A-Z0-9-]/g) ?? [])).join(' ');
    errors.push({
      code: 'LLPIN_INVALID_CHARS',
      field: 'Format',
      message: `Contains unsupported character(s): ${badChars}. An LLPIN may only contain letters (A–Z), digits (0–9), and a hyphen (-).`,
    });
  }

  const parts = compact.split('-').filter(Boolean);
  if (parts.length > 2) {
    errors.push({
      code: 'LLPIN_TOO_MANY_HYPHENS',
      field: 'Separator',
      message: `Invalid LLPIN structure "${trimmed}". Expected at most one hyphen separating 3 letters and 4 digits (e.g., AAA-1234).`,
    });
  } else if (noHyphen.length !== 7) {
    errors.push({
      code: 'LLPIN_INVALID_LENGTH',
      field: 'Length',
      message: `Invalid LLPIN length: expected 3 letters and 4 digits (7 alphanumeric characters, formatted as AAA-1234), received ${noHyphen.length} character(s).`,
      suggestion: 'Example of a valid LLPIN: AAA-1234.',
    });
  } else {
    const prefix = noHyphen.slice(0, 3);
    const suffix = noHyphen.slice(3);
    if (!/^[A-Z]{3}$/.test(prefix)) {
      errors.push({
        code: 'LLPIN_INVALID_SERIES',
        field: 'Letter Series (first 3 chars)',
        message: `Invalid LLPIN series "${prefix}". The first 3 characters must be uppercase letters (A–Z).`,
      });
    }
    if (!/^\d{4}$/.test(suffix)) {
      errors.push({
        code: 'LLPIN_INVALID_SEQUENCE',
        field: 'Sequence Number (last 4 chars)',
        message: `Invalid LLPIN sequence "${suffix}". The last 4 characters must be numeric digits (0–9).`,
      });
    }
  }

  return {
    isValid: false,
    normalized: compact,
    errors,
    warnings,
  };
}
