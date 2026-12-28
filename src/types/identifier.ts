export type IdentifierType = 'CIN' | 'LLPIN' | 'UNKNOWN';
export type EntityCategory = 'Company' | 'LLP' | 'Unknown';
export type ListingStatus = 'Listed' | 'Unlisted';

export interface ValidationError {
  code: string;
  field: string;
  message: string;
  suggestion?: string;
}

export interface DecodedCinDetails {
  listingCode: 'L' | 'U';
  listingStatus: ListingStatus;
  industryCode: string;
  industrySectorHint: string;
  stateCode: string;
  state: string;
  rocJurisdiction: string;
  stateCodeNote?: string;
  isLegacyStateCode?: boolean;
  incorporationYear: number;
  companyTypeCode: string;
  companyType: string;
  companyTypeDescription: string;
  ownershipNote?: string;
  registrationNumber: string;
}

export interface DecodedLlpinDetails {
  series: string;
  sequenceNumber: string;
  formattedLlpin: string;
  note: string;
}

export interface EnrichmentInfo {
  source: 'structural-decoder' | 'official-api';
  status: 'not_configured' | 'retrieved' | 'unavailable';
  disclaimer: string;
  fetchedAt?: string;
  companyName?: string;
  officialStatus?: string;
}

export interface ValidationResult {
  id: string;
  lineNumber: number;
  originalInput: string;
  normalizedInput: string;
  identifierType: IdentifierType;
  entityCategory: EntityCategory;
  isValid: boolean;
  isDuplicate: boolean;
  duplicateOfLine?: number;
  warnings: string[];
  errors: ValidationError[];
  decodedCin?: DecodedCinDetails;
  decodedLlpin?: DecodedLlpinDetails;
  enrichment: EnrichmentInfo;
}

export interface ValidationSummary {
  total: number;
  valid: number;
  invalid: number;
  companies: number;
  llps: number;
  unknown: number;
  duplicates: number;
  listed: number;
  unlisted: number;
}

export interface BatchValidationResponse {
  results: ValidationResult[];
  summary: ValidationSummary;
  meta: {
    processedAt: string;
    mode: 'api' | 'local';
    totalLinesReceived: number;
    maxIdentifiers: number;
    limitExceeded: boolean;
    truncatedCount: number;
  };
}

export interface LiveInputStats {
  totalLines: number;
  nonEmptyLines: number;
  potentialCins: number;
  potentialLlpins: number;
  unrecognized: number;
  duplicates: number;
  limitExceeded: boolean;
  maxIdentifiers: number;
  characterCount: number;
}

export interface HistoryEntry {
  id: string;
  timestamp: string;
  rawInput: string;
  total: number;
  valid: number;
  invalid: number;
  preview: string;
}
