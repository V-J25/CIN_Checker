export interface CompanyTypeInfo {
  code: string;
  label: string;
  shortLabel: string;
  description: string;
  ownershipNote?: string;
}

/**
 * Verified MCA Company Type / Ownership Codes (characters 13–15 of a 21-character CIN).
 * Note: Ownership status can change over a company's lifetime; always verify against
 * official MCA master data for legal/compliance reliance.
 */
export const COMPANY_TYPES: Record<string, CompanyTypeInfo> = {
  PTC: {
    code: 'PTC',
    label: 'Private Limited Company',
    shortLabel: 'Private Limited',
    description: 'Privately held company with restricted share transfers and limited member liability.',
  },
  PLC: {
    code: 'PLC',
    label: 'Public Limited Company',
    shortLabel: 'Public Limited',
    description: 'Public company permitted to offer shares to the public; may be listed or unlisted.',
  },
  OPC: {
    code: 'OPC',
    label: 'One Person Company',
    shortLabel: 'OPC',
    description: 'Private company structure formed by a single individual shareholder under the Companies Act, 2013.',
  },
  NPL: {
    code: 'NPL',
    label: 'Section 8 / Not-for-Profit Company',
    shortLabel: 'Section 8 (NPL)',
    description: 'Licensed non-profit company incorporated for charitable, educational, scientific, or social objects.',
  },
  GOI: {
    code: 'GOI',
    label: 'Government of India Company',
    shortLabel: 'Central Govt. Co.',
    description: 'Company in which the Central Government holds 51% or more of paid-up share capital.',
    ownershipNote: 'Code reflects classification at incorporation; confirm current shareholding via MCA records.',
  },
  SGC: {
    code: 'SGC',
    label: 'State Government Company',
    shortLabel: 'State Govt. Co.',
    description: 'Company in which a State Government holds 51% or more of paid-up share capital.',
    ownershipNote: 'Code reflects classification at incorporation; confirm current shareholding via MCA records.',
  },
  FTC: {
    code: 'FTC',
    label: 'Subsidiary of a Foreign Company',
    shortLabel: 'Foreign Subsidiary',
    description: 'Indian company incorporated as a subsidiary of a foreign body corporate.',
  },
  ULT: {
    code: 'ULT',
    label: 'Private Company (Unlimited Liability)',
    shortLabel: 'Unlimited (Private)',
    description: 'Rare private company structure where members’ liability is not limited by shares.',
  },
  ULL: {
    code: 'ULL',
    label: 'Public Company (Unlimited Liability)',
    shortLabel: 'Unlimited (Public)',
    description: 'Rare public company structure with unlimited liability for members.',
  },
  GAP: {
    code: 'GAP',
    label: 'General Association (Public)',
    shortLabel: 'Gen. Assoc. Public',
    description: 'Public association or body corporate classification in legacy MCA records.',
  },
  GAT: {
    code: 'GAT',
    label: 'General Association (Private)',
    shortLabel: 'Gen. Assoc. Private',
    description: 'Private association or body corporate classification in legacy MCA records.',
  },
  FLC: {
    code: 'FLC',
    label: 'Financial Leasing Company',
    shortLabel: 'Financial Leasing',
    description: 'Financial leasing entity classified as a public limited company in MCA records.',
  },
};

export function lookupCompanyType(code: string): CompanyTypeInfo | undefined {
  return COMPANY_TYPES[code.toUpperCase()];
}

export const KNOWN_COMPANY_TYPE_CODES = Object.keys(COMPANY_TYPES);
