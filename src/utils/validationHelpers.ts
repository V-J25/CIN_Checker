import type {
  BatchValidationResponse,
  IdentifierType,
  LiveInputStats,
  ValidationResult,
  ValidationSummary,
} from '../types/identifier';
import { validateCin } from './cinValidator';
import { validateLlpin } from './llpinValidator';

export const MAX_IDENTIFIERS_PER_BATCH = 500;
export const MAX_LINE_DISPLAY_LENGTH = 120;

const STRUCTURAL_DISCLAIMER =
  'Decoded structurally from MCA format rules. Official company name, active legal status, and directors require an authorized MCA master-data lookup.';

/**
 * Classifies a normalized string as likely CIN, likely LLPIN, or UNKNOWN.
 * Uses structural heuristics so malformed inputs still receive the most helpful
 * segment-level diagnostics possible.
 */
export function detectIdentifierType(rawInput: string): IdentifierType {
  const cleaned = rawInput.trim().replace(/\s+/g, '').toUpperCase();
  const compactAlnum = cleaned.replace(/[\-\u2010-\u2015]/g, '');

  if (!cleaned) return 'UNKNOWN';

  // Exact or near-match LLPIN: 3 letters + optional hyphen + 4 digits, or short hyphenated form
  if (/^[A-Z]{3}-?\d{4}$/.test(cleaned)) {
    return 'LLPIN';
  }
  if (
    /^[A-Z0-9]{1,5}[\-\u2010-\u2015][A-Z0-9]{1,6}$/.test(cleaned) &&
    compactAlnum.length <= 10 &&
    /\d/.test(compactAlnum)
  ) {
    return 'LLPIN';
  }

  // Exact 21-char alphanumeric starting with letter
  if (cleaned.length === 21 && /^[A-Z]/.test(cleaned)) {
    return 'CIN';
  }

  // Likely malformed CIN (starts with L/U or contains typical length 14–26 alphanumeric chars)
  if (
    compactAlnum.length >= 14 &&
    compactAlnum.length <= 26 &&
    /^[A-Z]/.test(compactAlnum) &&
    /\d/.test(compactAlnum)
  ) {
    return 'CIN';
  }

  // Likely malformed LLPIN (short alphanumeric with 3 letters or length 6–8)
  if (compactAlnum.length >= 6 && compactAlnum.length <= 8 && /^[A-Z]{2,4}\d{2,5}$/.test(compactAlnum)) {
    return 'LLPIN';
  }

  return 'UNKNOWN';
}

function sanitizeDisplayInput(raw: string): string {
  if (raw.length <= MAX_LINE_DISPLAY_LENGTH) return raw;
  return `${raw.slice(0, MAX_LINE_DISPLAY_LENGTH)}… (${raw.length} chars)`;
}

/**
 * Validates a single raw identifier line safely without throwing.
 */
export function validateSingleIdentifier(
  rawInput: string,
  lineNumber: number,
  seenNormalized: Map<string, number>
): ValidationResult {
  const originalTrimmed = rawInput.trim();
  const displayInput = sanitizeDisplayInput(originalTrimmed);
  const id = `${lineNumber}-${originalTrimmed.slice(0, 24)}`;

  // Extremely long input guard
  if (originalTrimmed.length > 200) {
    return {
      id,
      lineNumber,
      originalInput: displayInput,
      normalizedInput: originalTrimmed.slice(0, 60).toUpperCase(),
      identifierType: 'UNKNOWN',
      entityCategory: 'Unknown',
      isValid: false,
      isDuplicate: false,
      warnings: [],
      errors: [
        {
          code: 'INPUT_TOO_LONG',
          field: 'Length',
          message: `Input is unusually long (${originalTrimmed.length} characters). Expected a 21-character CIN or a 7–8 character LLPIN (AAA-1234).`,
          suggestion: 'Ensure each identifier is placed on its own line.',
        },
      ],
      enrichment: {
        source: 'structural-decoder',
        status: 'not_configured',
        disclaimer: STRUCTURAL_DISCLAIMER,
      },
    };
  }

  const detectedType = detectIdentifierType(originalTrimmed);

  if (detectedType === 'CIN') {
    const cinRes = validateCin(originalTrimmed);
    const duplicateOfLine = seenNormalized.get(cinRes.normalized);
    if (duplicateOfLine === undefined) {
      seenNormalized.set(cinRes.normalized, lineNumber);
    }

    return {
      id,
      lineNumber,
      originalInput: displayInput,
      normalizedInput: cinRes.normalized,
      identifierType: 'CIN',
      entityCategory: 'Company',
      isValid: cinRes.isValid,
      isDuplicate: duplicateOfLine !== undefined,
      duplicateOfLine,
      warnings: duplicateOfLine !== undefined
        ? [...cinRes.warnings, `Duplicate of line ${duplicateOfLine}.`]
        : cinRes.warnings,
      errors: cinRes.errors,
      decodedCin: cinRes.decoded,
      enrichment: {
        source: 'structural-decoder',
        status: 'not_configured',
        disclaimer: STRUCTURAL_DISCLAIMER,
      },
    };
  }

  if (detectedType === 'LLPIN') {
    const llpinRes = validateLlpin(originalTrimmed);
    const duplicateOfLine = seenNormalized.get(llpinRes.normalized);
    if (duplicateOfLine === undefined) {
      seenNormalized.set(llpinRes.normalized, lineNumber);
    }

    return {
      id,
      lineNumber,
      originalInput: displayInput,
      normalizedInput: llpinRes.normalized,
      identifierType: 'LLPIN',
      entityCategory: 'LLP',
      isValid: llpinRes.isValid,
      isDuplicate: duplicateOfLine !== undefined,
      duplicateOfLine,
      warnings: duplicateOfLine !== undefined
        ? [...llpinRes.warnings, `Duplicate of line ${duplicateOfLine}.`]
        : llpinRes.warnings,
      errors: llpinRes.errors,
      decodedLlpin: llpinRes.decoded,
      enrichment: {
        source: 'structural-decoder',
        status: 'not_configured',
        disclaimer: STRUCTURAL_DISCLAIMER,
      },
    };
  }

  // Unsupported / unrecognized identifier
  const normKey = originalTrimmed.toUpperCase();
  const duplicateOfLine = seenNormalized.get(normKey);
  if (duplicateOfLine === undefined) {
    seenNormalized.set(normKey, lineNumber);
  }

  return {
    id,
    lineNumber,
    originalInput: displayInput,
    normalizedInput: normKey,
    identifierType: 'UNKNOWN',
    entityCategory: 'Unknown',
    isValid: false,
    isDuplicate: duplicateOfLine !== undefined,
    duplicateOfLine,
    warnings: duplicateOfLine !== undefined ? [`Duplicate of line ${duplicateOfLine}.`] : [],
    errors: [
      {
        code: 'UNSUPPORTED_IDENTIFIER',
        field: 'Identifier Format',
        message: `Unrecognized identifier format "${displayInput}". This does not match a 21-character CIN or an LLPIN (AAA-1234).`,
        suggestion:
          'Paste a valid 21-character CIN (e.g., L17110MH1973PLC019786) or a 7-character LLPIN (e.g., AAA-1234).',
      },
    ],
    enrichment: {
      source: 'structural-decoder',
      status: 'not_configured',
      disclaimer: STRUCTURAL_DISCLAIMER,
    },
  };
}

export function computeSummary(results: ValidationResult[]): ValidationSummary {
  let valid = 0;
  let invalid = 0;
  let companies = 0;
  let llps = 0;
  let unknown = 0;
  let duplicates = 0;
  let listed = 0;
  let unlisted = 0;

  for (const r of results) {
    if (r.isValid) valid++;
    else invalid++;

    if (r.entityCategory === 'Company') companies++;
    else if (r.entityCategory === 'LLP') llps++;
    else unknown++;

    if (r.isDuplicate) duplicates++;

    if (r.decodedCin?.listingStatus === 'Listed') listed++;
    else if (r.decodedCin?.listingStatus === 'Unlisted') unlisted++;
  }

  return {
    total: results.length,
    valid,
    invalid,
    companies,
    llps,
    unknown,
    duplicates,
    listed,
    unlisted,
  };
}

/**
 * Splits raw multiline text into non-empty entries preserving their 1-based line numbers.
 */
export function parseInputLines(rawText: string): Array<{ lineNumber: number; text: string }> {
  const lines = rawText.split(/\r?\n/);
  const parsed: Array<{ lineNumber: number; text: string }> = [];
  for (let i = 0; i < lines.length; i++) {
    const trimmed = lines[i].trim();
    if (trimmed.length > 0) {
      parsed.push({ lineNumber: i + 1, text: trimmed });
    }
  }
  return parsed;
}

/**
 * Fast, non-authoritative live statistics shown while the user types or pastes.
 * Deliberately avoids claiming validity before validation runs.
 */
export function analyzeLiveInput(rawText: string): LiveInputStats {
  const allLines = rawText.length === 0 ? [] : rawText.split(/\r?\n/);
  const parsed = parseInputLines(rawText);

  let potentialCins = 0;
  let potentialLlpins = 0;
  let unrecognized = 0;
  const seen = new Set<string>();
  let duplicates = 0;

  for (const item of parsed) {
    const type = detectIdentifierType(item.text);
    if (type === 'CIN') potentialCins++;
    else if (type === 'LLPIN') potentialLlpins++;
    else unrecognized++;

    const norm = item.text.replace(/\s+/g, '').toUpperCase();
    if (seen.has(norm)) duplicates++;
    else seen.add(norm);
  }

  return {
    totalLines: allLines.length,
    nonEmptyLines: parsed.length,
    potentialCins,
    potentialLlpins,
    unrecognized,
    duplicates,
    limitExceeded: parsed.length > MAX_IDENTIFIERS_PER_BATCH,
    maxIdentifiers: MAX_IDENTIFIERS_PER_BATCH,
    characterCount: rawText.length,
  };
}

/**
 * Validates an entire batch of identifiers from raw multiline text.
 */
export function validateBatchLocally(rawText: string): BatchValidationResponse {
  const parsed = parseInputLines(rawText);
  const limitExceeded = parsed.length > MAX_IDENTIFIERS_PER_BATCH;
  const toProcess = limitExceeded ? parsed.slice(0, MAX_IDENTIFIERS_PER_BATCH) : parsed;
  const truncatedCount = limitExceeded ? parsed.length - MAX_IDENTIFIERS_PER_BATCH : 0;

  const seenNormalized = new Map<string, number>();
  const results = toProcess.map((item) =>
    validateSingleIdentifier(item.text, item.lineNumber, seenNormalized)
  );

  return {
    results,
    summary: computeSummary(results),
    meta: {
      processedAt: new Date().toISOString(),
      mode: 'local',
      totalLinesReceived: parsed.length,
      maxIdentifiers: MAX_IDENTIFIERS_PER_BATCH,
      limitExceeded,
      truncatedCount,
    },
  };
}
