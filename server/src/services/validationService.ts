import type {
  BatchValidationResponse,
  DecodedCinDetails,
  DecodedLlpinDetails,
  IdentifierType,
  ValidationError,
  ValidationResult,
  ValidationSummary,
} from '../types/api.js';
import { enrichIdentifier } from '../services/mcaEnrichmentService.js';

const CIN_LENGTH = 21;
const MIN_INCORPORATION_YEAR = 1857;
const MAX_LINE_DISPLAY_LENGTH = 120;

const STRUCTURAL_DISCLAIMER =
  'Decoded structurally from MCA format rules. Official company name, active legal status, and directors require an authorized MCA master-data lookup.';

interface StateInfo {
  name: string;
  roc: string;
  kind: 'state' | 'ut' | 'sub-roc' | 'legacy';
  note?: string;
  replacedBy?: string;
}

const STATE_CODES: Record<string, StateInfo> = {
  AN: { name: 'Andaman and Nicobar Islands', roc: 'ROC Port Blair / Chennai', kind: 'ut' },
  AP: { name: 'Andhra Pradesh', roc: 'ROC Vijayawada', kind: 'state' },
  AD: { name: 'Andhra Pradesh', roc: 'ROC Vijayawada (New Code)', kind: 'sub-roc', note: 'Updated MCA code used for Andhra Pradesh registrations.' },
  AR: { name: 'Arunachal Pradesh', roc: 'ROC Shillong / Guwahati', kind: 'state' },
  AS: { name: 'Assam', roc: 'ROC Guwahati', kind: 'state' },
  BR: { name: 'Bihar', roc: 'ROC Patna', kind: 'state' },
  BH: { name: 'Bihar', roc: 'ROC Patna (Legacy Code)', kind: 'legacy', replacedBy: 'BR', note: 'Older MCA state code for Bihar; newer registrations use BR.' },
  CH: { name: 'Chandigarh', roc: 'ROC Chandigarh', kind: 'ut' },
  CT: { name: 'Chhattisgarh', roc: 'ROC Bilaspur', kind: 'state' },
  DN: { name: 'Dadra and Nagar Haveli and Daman and Diu', roc: 'ROC Ahmedabad', kind: 'ut' },
  DD: { name: 'Daman and Diu', roc: 'ROC Goa / Ahmedabad (Legacy)', kind: 'legacy', replacedBy: 'DN', note: 'Legacy code prior to the 2020 UT merger (DN).' },
  DL: { name: 'Delhi (NCT)', roc: 'ROC Delhi-I', kind: 'ut' },
  DC: { name: 'Delhi (NCT)', roc: 'ROC Delhi-II', kind: 'sub-roc', note: 'MCA sub-jurisdiction code assigned to ROC Delhi-II.' },
  GA: { name: 'Goa', roc: 'ROC Goa', kind: 'state' },
  GJ: { name: 'Gujarat', roc: 'ROC Ahmedabad', kind: 'state' },
  HR: { name: 'Haryana', roc: 'ROC Delhi & Haryana', kind: 'state' },
  HP: { name: 'Himachal Pradesh', roc: 'ROC Chandigarh', kind: 'state' },
  JK: { name: 'Jammu and Kashmir', roc: 'ROC Jammu', kind: 'ut' },
  JH: { name: 'Jharkhand', roc: 'ROC Ranchi', kind: 'state' },
  KA: { name: 'Karnataka', roc: 'ROC Bangalore', kind: 'state' },
  KL: { name: 'Kerala', roc: 'ROC Ernakulam', kind: 'state' },
  LA: { name: 'Ladakh', roc: 'ROC Jammu & Ladakh', kind: 'ut' },
  LD: { name: 'Lakshadweep', roc: 'ROC Ernakulam', kind: 'ut' },
  MP: { name: 'Madhya Pradesh', roc: 'ROC Gwalior', kind: 'state' },
  MH: { name: 'Maharashtra', roc: 'ROC Mumbai', kind: 'state' },
  MR: { name: 'Maharashtra', roc: 'ROC Mumbai-II (Navi Mumbai)', kind: 'sub-roc', note: 'MCA sub-jurisdiction code for ROC Mumbai-II.' },
  PN: { name: 'Maharashtra', roc: 'ROC Pune', kind: 'sub-roc', note: 'MCA sub-jurisdiction code assigned to ROC Pune.' },
  MN: { name: 'Manipur', roc: 'ROC Guwahati', kind: 'state' },
  ME: { name: 'Meghalaya', roc: 'ROC Shillong', kind: 'state', note: 'Note: In certain MCA sub-RoC splits, ME has also been referenced for ROC Nagpur.' },
  ML: { name: 'Meghalaya', roc: 'ROC Shillong (Alternate)', kind: 'legacy', replacedBy: 'ME' },
  MZ: { name: 'Mizoram', roc: 'ROC Guwahati', kind: 'state' },
  NL: { name: 'Nagaland', roc: 'ROC Guwahati', kind: 'state' },
  OD: { name: 'Odisha', roc: 'ROC Cuttack', kind: 'state' },
  OR: { name: 'Odisha', roc: 'ROC Cuttack (Legacy Code)', kind: 'legacy', replacedBy: 'OD', note: 'Legacy MCA code for Orissa; newer registrations use OD.' },
  PY: { name: 'Puducherry', roc: 'ROC Puducherry', kind: 'ut' },
  PB: { name: 'Punjab', roc: 'ROC Chandigarh', kind: 'state' },
  RJ: { name: 'Rajasthan', roc: 'ROC Jaipur', kind: 'state' },
  SK: { name: 'Sikkim', roc: 'ROC Gangtok', kind: 'state' },
  TN: { name: 'Tamil Nadu', roc: 'ROC Chennai', kind: 'state' },
  TZ: { name: 'Tamil Nadu', roc: 'ROC Coimbatore', kind: 'sub-roc', note: 'MCA sub-jurisdiction code assigned to ROC Coimbatore.' },
  TS: { name: 'Telangana', roc: 'ROC Hyderabad', kind: 'state' },
  TG: { name: 'Telangana', roc: 'ROC Hyderabad (Legacy Code)', kind: 'legacy', replacedBy: 'TS', note: 'Legacy MCA code for Telangana; official code is TS.' },
  TR: { name: 'Tripura', roc: 'ROC Guwahati', kind: 'state' },
  UP: { name: 'Uttar Pradesh', roc: 'ROC Kanpur', kind: 'state' },
  UW: { name: 'Uttar Pradesh', roc: 'ROC Noida (UP-II)', kind: 'sub-roc', note: 'MCA sub-jurisdiction code assigned to ROC Noida.' },
  UT: { name: 'Uttarakhand', roc: 'ROC Uttarakhand (Dehradun)', kind: 'state' },
  UR: { name: 'Uttarakhand', roc: 'ROC Uttarakhand (Legacy Code)', kind: 'legacy', replacedBy: 'UT', note: 'Legacy MCA code for Uttaranchal; newer registrations use UT.' },
  WB: { name: 'West Bengal', roc: 'ROC Kolkata-I', kind: 'state' },
  WR: { name: 'West Bengal', roc: 'ROC Kolkata-II', kind: 'sub-roc', note: 'MCA sub-jurisdiction code assigned to ROC Kolkata-II.' },
};

const COMPANY_TYPES: Record<string, { label: string; description: string; ownershipNote?: string }> = {
  PTC: { label: 'Private Limited Company', description: 'Privately held company with restricted share transfers and limited member liability.' },
  PLC: { label: 'Public Limited Company', description: 'Public company permitted to offer shares to the public; may be listed or unlisted.' },
  OPC: { label: 'One Person Company', description: 'Private company structure formed by a single individual shareholder under the Companies Act, 2013.' },
  NPL: { label: 'Section 8 / Not-for-Profit Company', description: 'Licensed non-profit company incorporated for charitable, educational, scientific, or social objects.' },
  GOI: { label: 'Government of India Company', description: 'Company in which the Central Government holds 51% or more of paid-up share capital.', ownershipNote: 'Confirm current shareholding via official MCA records.' },
  SGC: { label: 'State Government Company', description: 'Company in which a State Government holds 51% or more of paid-up share capital.', ownershipNote: 'Confirm current shareholding via official MCA records.' },
  FTC: { label: 'Subsidiary of a Foreign Company', description: 'Indian company incorporated as a subsidiary of a foreign body corporate.' },
  ULT: { label: 'Private Company (Unlimited Liability)', description: 'Rare private company structure where members’ liability is not limited by shares.' },
  ULL: { label: 'Public Company (Unlimited Liability)', description: 'Rare public company structure with unlimited liability for members.' },
  GAP: { label: 'General Association (Public)', description: 'Public association or body corporate classification in legacy MCA records.' },
  GAT: { label: 'General Association (Private)', description: 'Private association or body corporate classification in legacy MCA records.' },
  FLC: { label: 'Financial Leasing Company', description: 'Financial leasing entity classified as a public limited company in MCA records.' },
};

const NIC_HINTS: Record<string, string> = {
  '01': 'Crop & animal production / Agriculture',
  '10': 'Manufacture of food products',
  '13': 'Manufacture of textiles',
  '17': 'Textiles / Paper products (NIC-2004/2008)',
  '20': 'Chemicals & chemical products',
  '21': 'Pharmaceuticals & medicinal products',
  '24': 'Manufacture of basic metals',
  '26': 'Computer, electronic & optical products',
  '28': 'Manufacture of machinery & equipment',
  '29': 'Motor vehicles & trailers',
  '35': 'Electricity, gas & power supply',
  '41': 'Construction of buildings',
  '45': 'Construction / Motor vehicle trade (NIC-2004/2008)',
  '46': 'Wholesale trade',
  '47': 'Retail trade',
  '52': 'Warehousing & support for transportation',
  '61': 'Telecommunications',
  '62': 'Computer programming, consultancy & IT',
  '63': 'Information service activities',
  '64': 'Financial service activities (ex. insurance)',
  '65': 'Financial intermediation / Insurance (NIC-2004/2008)',
  '68': 'Real estate activities',
  '69': 'Legal & accounting activities',
  '70': 'Real estate / Management consultancy (NIC-2004/2008)',
  '72': 'Computer & related activities / R&D (NIC-2004/2008)',
  '74': 'Other business / professional activities',
  '85': 'Education / Health & social work (NIC-2004/2008)',
  '86': 'Human health activities',
};

function getNicHint(industryCode: string): string {
  const div = industryCode.slice(0, 2);
  const hint = NIC_HINTS[div];
  return hint ? `${hint} (NIC division ${div} — approx.)` : `NIC division ${div} (lookup official NIC table for exact activity)`;
}

function detectType(raw: string): IdentifierType {
  const cleaned = raw.trim().replace(/\s+/g, '').toUpperCase();
  const compact = cleaned.replace(/[\-\u2010-\u2015]/g, '');
  if (!cleaned) return 'UNKNOWN';
  if (/^[A-Z]{3}-?\d{4}$/.test(cleaned)) return 'LLPIN';
  if (
    /^[A-Z0-9]{1,5}[\-\u2010-\u2015][A-Z0-9]{1,6}$/.test(cleaned) &&
    compact.length <= 10 &&
    /\d/.test(compact)
  ) return 'LLPIN';
  if (cleaned.length === 21 && /^[A-Z]/.test(cleaned)) return 'CIN';
  if (compact.length >= 14 && compact.length <= 26 && /^[A-Z]/.test(compact) && /\d/.test(compact)) return 'CIN';
  if (compact.length >= 6 && compact.length <= 8 && /^[A-Z]{2,4}\d{2,5}$/.test(compact)) return 'LLPIN';
  return 'UNKNOWN';
}

function validateCin(rawInput: string) {
  const errors: ValidationError[] = [];
  const warnings: string[] = [];
  const trimmed = rawInput.trim();
  const normalized = trimmed.replace(/\s+/g, '').toUpperCase();

  if (trimmed !== normalized && trimmed.toUpperCase() === normalized) {
    warnings.push('Internal whitespace was removed during normalization.');
  } else if (trimmed !== trimmed.toUpperCase()) {
    warnings.push('Converted lowercase letters to uppercase for validation.');
  }

  if (/[^A-Z0-9]/.test(normalized)) {
    const badChars = Array.from(new Set(normalized.match(/[^A-Z0-9]/g) ?? [])).join(' ');
    errors.push({
      code: 'CIN_INVALID_CHARS',
      field: 'Format',
      message: `Contains unsupported character(s): ${badChars}. A CIN must contain only uppercase letters (A–Z) and digits (0–9).`,
    });
  }

  if (normalized.length !== CIN_LENGTH) {
    errors.push({
      code: 'CIN_INVALID_LENGTH',
      field: 'Length',
      message: `Invalid length: expected ${CIN_LENGTH} characters, received ${normalized.length}.`,
    });
    return { isValid: false, normalized, errors, warnings };
  }

  const listingCode = normalized.slice(0, 1);
  const industryCode = normalized.slice(1, 6);
  const stateCode = normalized.slice(6, 8);
  const yearStr = normalized.slice(8, 12);
  const companyTypeCode = normalized.slice(12, 15);
  const registrationNumber = normalized.slice(15, 21);

  if (listingCode !== 'L' && listingCode !== 'U') {
    errors.push({
      code: 'CIN_INVALID_PREFIX',
      field: 'Listing Status (char 1)',
      message: `Invalid listing prefix "${listingCode}". Expected "L" (Listed) or "U" (Unlisted).`,
    });
  }

  if (!/^\d{5}$/.test(industryCode)) {
    errors.push({
      code: 'CIN_INVALID_INDUSTRY',
      field: 'Industry Code (chars 2–6)',
      message: `Invalid industry classification code "${industryCode}". Expected exactly 5 numeric digits (NIC code).`,
    });
  }

  const stateInfo = STATE_CODES[stateCode];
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
    });
  } else if (stateInfo.kind === 'legacy' && stateInfo.replacedBy) {
    warnings.push(`State code "${stateCode}" is a legacy MCA code for ${stateInfo.name} (newer registrations use "${stateInfo.replacedBy}").`);
  } else if (stateInfo.note) {
    warnings.push(stateInfo.note);
  }

  const currentYear = new Date().getFullYear();
  let incorporationYear = 0;
  if (!/^\d{4}$/.test(yearStr)) {
    errors.push({
      code: 'CIN_INVALID_YEAR_FORMAT',
      field: 'Incorporation Year (chars 9–12)',
      message: `Invalid incorporation year "${yearStr}". Expected a 4-digit year.`,
    });
  } else {
    incorporationYear = Number.parseInt(yearStr, 10);
    if (incorporationYear < MIN_INCORPORATION_YEAR || incorporationYear > currentYear) {
      errors.push({
        code: 'CIN_INVALID_YEAR_RANGE',
        field: 'Incorporation Year (chars 9–12)',
        message: `Incorporation year ${incorporationYear} is out of range (${MIN_INCORPORATION_YEAR}–${currentYear}).`,
      });
    }
  }

  const companyTypeInfo = COMPANY_TYPES[companyTypeCode];
  if (!/^[A-Z]{3}$/.test(companyTypeCode)) {
    errors.push({
      code: 'CIN_INVALID_TYPE_FORMAT',
      field: 'Company Type (chars 13–15)',
      message: `Invalid company type code format "${companyTypeCode}". Expected 3 uppercase letters.`,
    });
  } else if (!companyTypeInfo) {
    errors.push({
      code: 'CIN_UNKNOWN_TYPE',
      field: 'Company Type (chars 13–15)',
      message: `Unrecognized MCA company type code "${companyTypeCode}". Expected one of: ${Object.keys(COMPANY_TYPES).join(', ')}.`,
    });
  } else if (listingCode === 'L' && (companyTypeCode === 'OPC' || companyTypeCode === 'NPL' || companyTypeCode === 'PTC')) {
    warnings.push(`Unusual combination: "${listingCode}" (Listed) with "${companyTypeCode}" (${companyTypeInfo.label}). Verify via official MCA records.`);
  }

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
      message: 'Registration number "000000" is invalid. Sequential RoC numbers begin at 000001.',
    });
  }

  if (errors.length > 0) {
    return { isValid: false, normalized, errors, warnings };
  }

  const decodedCin: DecodedCinDetails = {
    listingCode: listingCode as 'L' | 'U',
    listingStatus: listingCode === 'L' ? 'Listed' : 'Unlisted',
    industryCode,
    industrySectorHint: getNicHint(industryCode),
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

  return { isValid: true, normalized, errors: [], warnings, decodedCin };
}

function validateLlpin(rawInput: string) {
  const errors: ValidationError[] = [];
  const warnings: string[] = [];
  const trimmed = rawInput.trim();
  const compact = trimmed.replace(/[\s\u2010-\u2015]+/g, '-').toUpperCase();
  const noHyphen = compact.replace(/-/g, '');

  if (/^[A-Z]{3}\d{4}$/.test(noHyphen)) {
    const formatted = `${noHyphen.slice(0, 3)}-${noHyphen.slice(3)}`;
    if (trimmed !== formatted) {
      warnings.push(`Normalized input to standard MCA format: "${formatted}".`);
    }
    if (noHyphen.slice(3) === '0000') {
      errors.push({
        code: 'LLPIN_ZERO_SEQUENCE',
        field: 'Sequence Number',
        message: 'Sequence number "0000" is invalid. Sequential MCA LLPIN numbers start from 0001.',
      });
      return { isValid: false, normalized: formatted, errors, warnings };
    }
    const decodedLlpin: DecodedLlpinDetails = {
      series: noHyphen.slice(0, 3),
      sequenceNumber: noHyphen.slice(3),
      formattedLlpin: formatted,
      note: 'LLPINs are sequential identifiers assigned chronologically by the MCA. They do not encode state, year of incorporation, or industry.',
    };
    return { isValid: true, normalized: formatted, errors: [], warnings, decodedLlpin };
  }

  if (noHyphen.length !== 7) {
    errors.push({
      code: 'LLPIN_INVALID_LENGTH',
      field: 'Length',
      message: `Invalid LLPIN length: expected 3 letters and 4 digits (formatted as AAA-1234), received ${noHyphen.length} character(s).`,
    });
  } else {
    if (!/^[A-Z]{3}$/.test(noHyphen.slice(0, 3))) {
      errors.push({
        code: 'LLPIN_INVALID_SERIES',
        field: 'Letter Series (first 3 chars)',
        message: `Invalid LLPIN series "${noHyphen.slice(0, 3)}". Expected 3 uppercase letters (A–Z).`,
      });
    }
    if (!/^\d{4}$/.test(noHyphen.slice(3))) {
      errors.push({
        code: 'LLPIN_INVALID_SEQUENCE',
        field: 'Sequence Number (last 4 chars)',
        message: `Invalid LLPIN sequence "${noHyphen.slice(3)}". Expected 4 numeric digits (0–9).`,
      });
    }
  }

  return { isValid: false, normalized: compact, errors, warnings };
}

export async function validateBatchOnServer(rawText: string): Promise<BatchValidationResponse> {
  const maxIdentifiers = Number.parseInt(process.env.MAX_IDENTIFIERS ?? '500', 10);
  const lines = rawText.split(/\r?\n/);
  const parsed: Array<{ lineNumber: number; text: string }> = [];

  for (let i = 0; i < lines.length; i++) {
    const t = lines[i].trim();
    if (t.length > 0) parsed.push({ lineNumber: i + 1, text: t });
  }

  const limitExceeded = parsed.length > maxIdentifiers;
  const toProcess = limitExceeded ? parsed.slice(0, maxIdentifiers) : parsed;
  const truncatedCount = limitExceeded ? parsed.length - maxIdentifiers : 0;

  const seen = new Map<string, number>();
  const results: ValidationResult[] = [];

  for (const item of toProcess) {
    const display =
      item.text.length <= MAX_LINE_DISPLAY_LENGTH
        ? item.text
        : `${item.text.slice(0, MAX_LINE_DISPLAY_LENGTH)}… (${item.text.length} chars)`;
    const id = `${item.lineNumber}-${item.text.slice(0, 24)}`;

    if (item.text.length > 200) {
      results.push({
        id,
        lineNumber: item.lineNumber,
        originalInput: display,
        normalizedInput: item.text.slice(0, 60).toUpperCase(),
        identifierType: 'UNKNOWN',
        entityCategory: 'Unknown',
        isValid: false,
        isDuplicate: false,
        warnings: [],
        errors: [{ code: 'INPUT_TOO_LONG', field: 'Length', message: `Input is unusually long (${item.text.length} chars).` }],
        enrichment: { source: 'structural-decoder', status: 'not_configured', disclaimer: STRUCTURAL_DISCLAIMER },
      });
      continue;
    }

    const type = detectType(item.text);
    if (type === 'CIN') {
      const res = validateCin(item.text);
      const dupLine = seen.get(res.normalized);
      if (dupLine === undefined) seen.set(res.normalized, item.lineNumber);
      const enrichment = res.isValid
        ? await enrichIdentifier(res.normalized)
        : { source: 'structural-decoder' as const, status: 'not_configured' as const, disclaimer: STRUCTURAL_DISCLAIMER };

      results.push({
        id,
        lineNumber: item.lineNumber,
        originalInput: display,
        normalizedInput: res.normalized,
        identifierType: 'CIN',
        entityCategory: 'Company',
        isValid: res.isValid,
        isDuplicate: dupLine !== undefined,
        duplicateOfLine: dupLine,
        warnings: dupLine !== undefined ? [...res.warnings, `Duplicate of line ${dupLine}.`] : res.warnings,
        errors: res.errors,
        decodedCin: res.decodedCin,
        enrichment,
      });
    } else if (type === 'LLPIN') {
      const res = validateLlpin(item.text);
      const dupLine = seen.get(res.normalized);
      if (dupLine === undefined) seen.set(res.normalized, item.lineNumber);
      const enrichment = res.isValid
        ? await enrichIdentifier(res.normalized)
        : { source: 'structural-decoder' as const, status: 'not_configured' as const, disclaimer: STRUCTURAL_DISCLAIMER };

      results.push({
        id,
        lineNumber: item.lineNumber,
        originalInput: display,
        normalizedInput: res.normalized,
        identifierType: 'LLPIN',
        entityCategory: 'LLP',
        isValid: res.isValid,
        isDuplicate: dupLine !== undefined,
        duplicateOfLine: dupLine,
        warnings: dupLine !== undefined ? [...res.warnings, `Duplicate of line ${dupLine}.`] : res.warnings,
        errors: res.errors,
        decodedLlpin: res.decodedLlpin,
        enrichment,
      });
    } else {
      const norm = item.text.toUpperCase();
      const dupLine = seen.get(norm);
      if (dupLine === undefined) seen.set(norm, item.lineNumber);
      results.push({
        id,
        lineNumber: item.lineNumber,
        originalInput: display,
        normalizedInput: norm,
        identifierType: 'UNKNOWN',
        entityCategory: 'Unknown',
        isValid: false,
        isDuplicate: dupLine !== undefined,
        duplicateOfLine: dupLine,
        warnings: dupLine !== undefined ? [`Duplicate of line ${dupLine}.`] : [],
        errors: [{ code: 'UNSUPPORTED_IDENTIFIER', field: 'Identifier Format', message: `Unrecognized identifier format "${display}".` }],
        enrichment: { source: 'structural-decoder', status: 'not_configured', disclaimer: STRUCTURAL_DISCLAIMER },
      });
    }
  }

  const summary: ValidationSummary = {
    total: results.length,
    valid: results.filter((r) => r.isValid).length,
    invalid: results.filter((r) => !r.isValid).length,
    companies: results.filter((r) => r.entityCategory === 'Company').length,
    llps: results.filter((r) => r.entityCategory === 'LLP').length,
    unknown: results.filter((r) => r.entityCategory === 'Unknown').length,
    duplicates: results.filter((r) => r.isDuplicate).length,
    listed: results.filter((r) => r.decodedCin?.listingStatus === 'Listed').length,
    unlisted: results.filter((r) => r.decodedCin?.listingStatus === 'Unlisted').length,
  };

  return {
    results,
    summary,
    meta: {
      processedAt: new Date().toISOString(),
      mode: 'api',
      totalLinesReceived: parsed.length,
      maxIdentifiers,
      limitExceeded,
      truncatedCount,
    },
  };
}
