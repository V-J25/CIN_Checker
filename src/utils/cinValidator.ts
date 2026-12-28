import type { DecodedCinDetails, ValidationError } from '../types/identifier';
import { lookupCompanyType, KNOWN_COMPANY_TYPE_CODES } from './companyTypes';
import { getNicSectorHint } from './nicCodes';
import { lookupStateCode } from './stateCodes';

export const CIN_LENGTH = 21;
export const MIN_INCORPORATION_YEAR = 1857;

export interface CinValidationOutput {
  isValid: boolean;
  normalized: string;
  errors: ValidationError[];
  warnings: string[];
  decoded?: DecodedCinDetails;
}

function getCurrentYear(): number {
  return new Date().getFullYear();
}

/**
 * Validates and decodes an Indian Corporate Identity Number (CIN).
 * Official MCA 21-character structure (6 segments):
 *   [1]     Listing status        (L | U)
 *   [2–6]   Industry code         (5 digits, NIC)
 *   [7–8]   State / RoC code      (2 letters)
 *   [9–12]  Year of incorporation (4 digits)
 *   [13–15] Company type code     (3 letters: PTC, PLC, OPC, NPL, GOI, SGC, FTC, ...)
 *   [16–21] Registration number   (6 digits, assigned by RoC)
 */
export function validateCin(rawInput: string): CinValidationOutput {
  const errors: ValidationError[] = [];
  const warnings: string[] = [];

  const trimmed = rawInput.trim();
  const normalized = trimmed.replace(/\s+/g, '').toUpperCase();

  if (trimmed !== normalized && trimmed.toUpperCase() === normalized) {
    warnings.push('Internal whitespace was removed during normalization.');
  } else if (trimmed !== trimmed.toUpperCase()) {
    warnings.push('Converted lowercase letters to uppercase for validation.');
  }

  // Check for non-ASCII or illegal characters before segment parsing
  if (/[^A-Z0-9]/.test(normalized)) {
    const badChars = Array.from(new Set(normalized.match(/[^A-Z0-9]/g) ?? [])).join(' ');
    errors.push({
      code: 'CIN_INVALID_CHARS',
      field: 'Format',
      message: `Contains unsupported character(s): ${badChars}. A CIN must contain only uppercase letters (A–Z) and digits (0–9).`,
      suggestion: 'Remove spaces, hyphens, symbols, or hidden Unicode characters.',
    });
  }

  // Length check
  if (normalized.length !== CIN_LENGTH) {
    errors.push({
      code: 'CIN_INVALID_LENGTH',
      field: 'Length',
      message: `Invalid length: expected ${CIN_LENGTH} characters, received ${normalized.length}.`,
      suggestion:
        normalized.length < CIN_LENGTH
          ? 'Check if any digits or letters are missing from the CIN.'
          : 'Check for extra characters or two identifiers merged on the same line.',
    });

    return {
      isValid: false,
      normalized,
      errors,
      warnings,
    };
  }

  // Extract all 6 official segments
  const listingCode = normalized.slice(0, 1);
  const industryCode = normalized.slice(1, 6);
  const stateCode = normalized.slice(6, 8);
  const yearStr = normalized.slice(8, 12);
  const companyTypeCode = normalized.slice(12, 15);
  const registrationNumber = normalized.slice(15, 21);

  // 1. Listing status (char 1)
  if (listingCode !== 'L' && listingCode !== 'U') {
    errors.push({
      code: 'CIN_INVALID_PREFIX',
      field: 'Listing Status (char 1)',
      message: `Invalid listing prefix "${listingCode}". Expected "L" (Listed) or "U" (Unlisted).`,
      suggestion: 'Verify the first character of the CIN from your MCA document or certificate.',
    });
  }

  // 2. Industry code (chars 2–6)
  if (!/^\d{5}$/.test(industryCode)) {
    errors.push({
      code: 'CIN_INVALID_INDUSTRY',
      field: 'Industry Code (chars 2–6)',
      message: `Invalid industry classification code "${industryCode}". Expected exactly 5 numeric digits (NIC code).`,
    });
  }

  // 3. State / RoC code (chars 7–8)
  const stateInfo = lookupStateCode(stateCode);
  if (!/^[A-Z]{2}$/.test(stateCode)) {
    errors.push({
      code: 'CIN_INVALID_STATE_FORMAT',
      field: 'State Code (chars 7–8)',
      message: `Invalid state code format "${stateCode}". Expected 2 uppercase letters (e.g., MH, DL, KA).`,
    });
  } else if (!stateInfo) {
    errors.push({
      code: 'CIN_UNKNOWN_STATE',
      field: 'State Code (chars 7–8)',
      message: `Unrecognized MCA state/RoC code "${stateCode}".`,
      suggestion: 'Check characters 7–8 against valid Indian state/UT codes (e.g., MH, DL, GJ, TN, KA, WB).',
    });
  } else if (stateInfo.kind === 'legacy' && stateInfo.replacedBy) {
    warnings.push(
      `State code "${stateCode}" is a legacy MCA code for ${stateInfo.name} (newer registrations use "${stateInfo.replacedBy}").`
    );
  } else if (stateInfo.note) {
    warnings.push(stateInfo.note);
  }

  // 4. Year of incorporation (chars 9–12)
  const currentYear = getCurrentYear();
  let incorporationYear = 0;
  if (!/^\d{4}$/.test(yearStr)) {
    errors.push({
      code: 'CIN_INVALID_YEAR_FORMAT',
      field: 'Incorporation Year (chars 9–12)',
      message: `Invalid incorporation year "${yearStr}". Expected a 4-digit year (e.g., 1973, 2021).`,
    });
  } else {
    incorporationYear = Number.parseInt(yearStr, 10);
    if (incorporationYear < MIN_INCORPORATION_YEAR || incorporationYear > currentYear) {
      errors.push({
        code: 'CIN_INVALID_YEAR_RANGE',
        field: 'Incorporation Year (chars 9–12)',
        message: `Incorporation year ${incorporationYear} is out of range. Expected a year between ${MIN_INCORPORATION_YEAR} and ${currentYear}.`,
        suggestion:
          incorporationYear > currentYear
            ? 'The year cannot be in the future.'
            : 'Verify the 4-digit year of incorporation.',
      });
    }
  }

  // 5. Company type / ownership code (chars 13–15)
  const companyTypeInfo = lookupCompanyType(companyTypeCode);
  if (!/^[A-Z]{3}$/.test(companyTypeCode)) {
    errors.push({
      code: 'CIN_INVALID_TYPE_FORMAT',
      field: 'Company Type (chars 13–15)',
      message: `Invalid company type code format "${companyTypeCode}". Expected 3 uppercase letters (e.g., PTC, PLC, OPC).`,
    });
  } else if (!companyTypeInfo) {
    errors.push({
      code: 'CIN_UNKNOWN_TYPE',
      field: 'Company Type (chars 13–15)',
      message: `Unrecognized MCA company type code "${companyTypeCode}".`,
      suggestion: `Expected one of: ${KNOWN_COMPANY_TYPE_CODES.join(', ')}.`,
    });
  } else {
    if (listingCode === 'L' && (companyTypeCode === 'OPC' || companyTypeCode === 'NPL')) {
      warnings.push(
        `Unusual combination: "${listingCode}" (Listed) with "${companyTypeCode}" (${companyTypeInfo.shortLabel}). Verify the listing prefix on official MCA records.`
      );
    }
    if (listingCode === 'L' && companyTypeCode === 'PTC') {
      warnings.push(
        'Unusual combination: Private Limited companies (PTC) are typically unlisted ("U"). Verify whether the prefix should be "U" or if this entity is a listed debt issuer.'
      );
    }
  }

  // 6. Registration / RoC serial number (chars 16–21)
  if (!/^\d{6}$/.test(registrationNumber)) {
    errors.push({
      code: 'CIN_INVALID_REG_NUMBER',
      field: 'Registration Number (chars 16–21)',
      message: `Invalid registration number "${registrationNumber}". Expected exactly 6 numeric digits.`,
    });
  } else if (registrationNumber === '000000') {
    errors.push({
      code: 'CIN_ZERO_REG_NUMBER',
      field: 'Registration Number (chars 16–21)',
      message: 'Registration number "000000" is invalid. Sequential RoC registration numbers begin at 000001.',
    });
  }

  if (errors.length > 0) {
    return {
      isValid: false,
      normalized,
      errors,
      warnings,
    };
  }

  const decoded: DecodedCinDetails = {
    listingCode: listingCode as 'L' | 'U',
    listingStatus: listingCode === 'L' ? 'Listed' : 'Unlisted',
    industryCode,
    industrySectorHint: getNicSectorHint(industryCode),
    stateCode,
    state: stateInfo!.name,
    rocJurisdiction: stateInfo!.roc,
    stateCodeNote: stateInfo!.note,
    isLegacyStateCode: stateInfo!.kind === 'legacy',
    incorporationYear,
    companyTypeCode,
    companyType: companyTypeInfo!.label,
    companyTypeDescription: companyTypeInfo!.description,
    ownershipNote: companyTypeInfo!.ownershipNote,
    registrationNumber,
  };

  return {
    isValid: true,
    normalized,
    errors: [],
    warnings,
    decoded,
  };
}
