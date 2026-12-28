/**
 * Broad 2-digit NIC sector hints for display purposes only.
 * Because MCA records span both NIC-2004 (used for older companies) and
 * NIC-2008 (used for newer incorporations), these labels are always
 * presented as approximate sector hints rather than exact sub-activity claims.
 */
const NIC_DIVISION_HINTS: Record<string, string> = {
  '01': 'Crop & animal production / Agriculture',
  '02': 'Forestry & logging',
  '03': 'Fishing & aquaculture',
  '05': 'Mining of coal & lignite',
  '06': 'Extraction of crude petroleum & natural gas',
  '07': 'Mining of metal ores',
  '08': 'Other mining & quarrying',
  '10': 'Manufacture of food products',
  '11': 'Manufacture of beverages',
  '13': 'Manufacture of textiles',
  '14': 'Manufacture of wearing apparel',
  '15': 'Leather & related products',
  '17': 'Textiles / Paper products (NIC-2004/2008)',
  '18': 'Printing & recorded media',
  '20': 'Chemicals & chemical products',
  '21': 'Pharmaceuticals & medicinal products',
  '22': 'Rubber & plastics products',
  '23': 'Other non-metallic mineral products',
  '24': 'Manufacture of basic metals',
  '25': 'Fabricated metal products',
  '26': 'Computer, electronic & optical products',
  '27': 'Manufacture of electrical equipment',
  '28': 'Manufacture of machinery & equipment',
  '29': 'Motor vehicles & trailers',
  '30': 'Other transport equipment',
  '31': 'Manufacture of furniture',
  '32': 'Other manufacturing',
  '35': 'Electricity, gas & power supply',
  '36': 'Water collection, treatment & supply',
  '41': 'Construction of buildings',
  '42': 'Civil engineering',
  '43': 'Specialized construction activities',
  '45': 'Construction / Motor vehicle trade (NIC-2004/2008)',
  '46': 'Wholesale trade',
  '47': 'Retail trade',
  '49': 'Land transport & pipelines',
  '50': 'Water transport',
  '51': 'Air transport / Wholesale trade (NIC-2004/2008)',
  '52': 'Warehousing & support for transportation',
  '55': 'Accommodation / Hotels',
  '56': 'Food & beverage service activities',
  '58': 'Publishing activities',
  '60': 'Air transport / Broadcasting (NIC-2004/2008)',
  '61': 'Telecommunications',
  '62': 'Computer programming, consultancy & IT',
  '63': 'Information service activities',
  '64': 'Financial service activities (ex. insurance)',
  '65': 'Financial intermediation / Insurance (NIC-2004/2008)',
  '66': 'Activities auxiliary to financial services',
  '67': 'Financial auxiliary activities (NIC-2004)',
  '68': 'Real estate activities',
  '69': 'Legal & accounting activities',
  '70': 'Real estate / Management consultancy (NIC-2004/2008)',
  '71': 'Architecture, engineering & testing',
  '72': 'Computer & related activities / R&D (NIC-2004/2008)',
  '73': 'Advertising & market research',
  '74': 'Other business / professional activities',
  '78': 'Employment activities',
  '79': 'Travel agency & tour operator activities',
  '80': 'Education / Security activities (NIC-2004/2008)',
  '82': 'Office administrative & business support',
  '85': 'Education / Health & social work (NIC-2004/2008)',
  '86': 'Human health activities',
  '90': 'Creative, arts & entertainment',
  '93': 'Sports, amusement & recreation',
  '96': 'Other personal service activities',
};

export function getNicSectorHint(industryCode: string): string {
  const division = industryCode.slice(0, 2);
  const hint = NIC_DIVISION_HINTS[division];
  if (hint) {
    return `${hint} (NIC division ${division} — approx.)`;
  }
  return `NIC division ${division} (lookup official NIC table for exact activity)`;
}
