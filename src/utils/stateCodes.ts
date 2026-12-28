export interface StateCodeInfo {
  code: string;
  name: string;
  roc: string;
  kind: 'state' | 'ut' | 'sub-roc' | 'legacy';
  note?: string;
  replacedBy?: string;
}

/**
 * Verified MCA State / Union Territory & RoC Jurisdiction codes used in
 * characters 7–8 of the 21-character Indian Corporate Identity Number (CIN).
 */
export const STATE_CODES: Record<string, StateCodeInfo> = {
  AN: { code: 'AN', name: 'Andaman and Nicobar Islands', roc: 'ROC Port Blair / Chennai', kind: 'ut' },
  AP: { code: 'AP', name: 'Andhra Pradesh', roc: 'ROC Vijayawada', kind: 'state' },
  AD: {
    code: 'AD',
    name: 'Andhra Pradesh',
    roc: 'ROC Vijayawada (New Code)',
    kind: 'sub-roc',
    note: 'Updated MCA code used for Andhra Pradesh registrations.',
  },
  AR: { code: 'AR', name: 'Arunachal Pradesh', roc: 'ROC Shillong / Guwahati', kind: 'state' },
  AS: { code: 'AS', name: 'Assam', roc: 'ROC Guwahati', kind: 'state' },
  BR: { code: 'BR', name: 'Bihar', roc: 'ROC Patna', kind: 'state' },
  BH: {
    code: 'BH',
    name: 'Bihar',
    roc: 'ROC Patna (Legacy Code)',
    kind: 'legacy',
    replacedBy: 'BR',
    note: 'Older MCA state code for Bihar; newer registrations use BR.',
  },
  CH: { code: 'CH', name: 'Chandigarh', roc: 'ROC Chandigarh', kind: 'ut' },
  CT: { code: 'CT', name: 'Chhattisgarh', roc: 'ROC Bilaspur', kind: 'state' },
  DN: {
    code: 'DN',
    name: 'Dadra and Nagar Haveli and Daman and Diu',
    roc: 'ROC Ahmedabad',
    kind: 'ut',
  },
  DD: {
    code: 'DD',
    name: 'Daman and Diu',
    roc: 'ROC Goa / Ahmedabad (Legacy)',
    kind: 'legacy',
    replacedBy: 'DN',
    note: 'Legacy code prior to the 2020 UT merger with Dadra and Nagar Haveli (DN).',
  },
  DL: { code: 'DL', name: 'Delhi (NCT)', roc: 'ROC Delhi-I', kind: 'ut' },
  DC: {
    code: 'DC',
    name: 'Delhi (NCT)',
    roc: 'ROC Delhi-II',
    kind: 'sub-roc',
    note: 'MCA sub-jurisdiction code assigned to ROC Delhi-II.',
  },
  GA: { code: 'GA', name: 'Goa', roc: 'ROC Goa', kind: 'state' },
  GJ: { code: 'GJ', name: 'Gujarat', roc: 'ROC Ahmedabad', kind: 'state' },
  HR: { code: 'HR', name: 'Haryana', roc: 'ROC Delhi & Haryana', kind: 'state' },
  HP: { code: 'HP', name: 'Himachal Pradesh', roc: 'ROC Chandigarh', kind: 'state' },
  JK: { code: 'JK', name: 'Jammu and Kashmir', roc: 'ROC Jammu', kind: 'ut' },
  JH: { code: 'JH', name: 'Jharkhand', roc: 'ROC Ranchi', kind: 'state' },
  KA: { code: 'KA', name: 'Karnataka', roc: 'ROC Bangalore', kind: 'state' },
  KL: { code: 'KL', name: 'Kerala', roc: 'ROC Ernakulam', kind: 'state' },
  LA: {
    code: 'LA',
    name: 'Ladakh',
    roc: 'ROC Jammu & Ladakh',
    kind: 'ut',
    note: 'Union Territory code created after reorganisation.',
  },
  LD: { code: 'LD', name: 'Lakshadweep', roc: 'ROC Ernakulam', kind: 'ut' },
  MP: { code: 'MP', name: 'Madhya Pradesh', roc: 'ROC Gwalior', kind: 'state' },
  MH: { code: 'MH', name: 'Maharashtra', roc: 'ROC Mumbai', kind: 'state' },
  MR: {
    code: 'MR',
    name: 'Maharashtra',
    roc: 'ROC Mumbai-II (Navi Mumbai)',
    kind: 'sub-roc',
    note: 'MCA sub-jurisdiction code for ROC Mumbai-II.',
  },
  PN: {
    code: 'PN',
    name: 'Maharashtra',
    roc: 'ROC Pune',
    kind: 'sub-roc',
    note: 'MCA sub-jurisdiction code assigned to ROC Pune.',
  },
  MN: { code: 'MN', name: 'Manipur', roc: 'ROC Guwahati', kind: 'state' },
  ME: {
    code: 'ME',
    name: 'Meghalaya',
    roc: 'ROC Shillong',
    kind: 'state',
    note: 'Note: In certain MCA sub-RoC splits, ME has also been referenced for ROC Nagpur; verify via official master data.',
  },
  ML: {
    code: 'ML',
    name: 'Meghalaya',
    roc: 'ROC Shillong (Alternate)',
    kind: 'legacy',
    replacedBy: 'ME',
    note: 'Alternate state abbreviation occasionally seen on older records.',
  },
  MZ: { code: 'MZ', name: 'Mizoram', roc: 'ROC Guwahati', kind: 'state' },
  NL: { code: 'NL', name: 'Nagaland', roc: 'ROC Guwahati', kind: 'state' },
  OD: { code: 'OD', name: 'Odisha', roc: 'ROC Cuttack', kind: 'state' },
  OR: {
    code: 'OR',
    name: 'Odisha',
    roc: 'ROC Cuttack (Legacy Code)',
    kind: 'legacy',
    replacedBy: 'OD',
    note: 'Legacy MCA code for Orissa; newer registrations use OD.',
  },
  PY: { code: 'PY', name: 'Puducherry', roc: 'ROC Puducherry', kind: 'ut' },
  PB: { code: 'PB', name: 'Punjab', roc: 'ROC Chandigarh', kind: 'state' },
  RJ: { code: 'RJ', name: 'Rajasthan', roc: 'ROC Jaipur', kind: 'state' },
  SK: { code: 'SK', name: 'Sikkim', roc: 'ROC Gangtok', kind: 'state' },
  TN: { code: 'TN', name: 'Tamil Nadu', roc: 'ROC Chennai', kind: 'state' },
  TZ: {
    code: 'TZ',
    name: 'Tamil Nadu',
    roc: 'ROC Coimbatore',
    kind: 'sub-roc',
    note: 'MCA sub-jurisdiction code assigned to ROC Coimbatore.',
  },
  TS: { code: 'TS', name: 'Telangana', roc: 'ROC Hyderabad', kind: 'state' },
  TG: {
    code: 'TG',
    name: 'Telangana',
    roc: 'ROC Hyderabad (Legacy Code)',
    kind: 'legacy',
    replacedBy: 'TS',
    note: 'Legacy MCA code for Telangana; official code is TS.',
  },
  TR: { code: 'TR', name: 'Tripura', roc: 'ROC Guwahati', kind: 'state' },
  UP: { code: 'UP', name: 'Uttar Pradesh', roc: 'ROC Kanpur', kind: 'state' },
  UW: {
    code: 'UW',
    name: 'Uttar Pradesh',
    roc: 'ROC Noida (UP-II)',
    kind: 'sub-roc',
    note: 'MCA sub-jurisdiction code assigned to ROC Noida.',
  },
  UT: { code: 'UT', name: 'Uttarakhand', roc: 'ROC Uttarakhand (Dehradun)', kind: 'state' },
  UR: {
    code: 'UR',
    name: 'Uttarakhand',
    roc: 'ROC Uttarakhand (Legacy Code)',
    kind: 'legacy',
    replacedBy: 'UT',
    note: 'Legacy MCA code for Uttaranchal; newer registrations use UT.',
  },
  WB: { code: 'WB', name: 'West Bengal', roc: 'ROC Kolkata-I', kind: 'state' },
  WR: {
    code: 'WR',
    name: 'West Bengal',
    roc: 'ROC Kolkata-II',
    kind: 'sub-roc',
    note: 'MCA sub-jurisdiction code assigned to ROC Kolkata-II.',
  },
};

export function lookupStateCode(code: string): StateCodeInfo | undefined {
  return STATE_CODES[code.toUpperCase()];
}
