import { describe, expect, it } from 'vitest';
import { validateCin } from '../cinValidator';
import { validateLlpin } from '../llpinValidator';
import {
  MAX_IDENTIFIERS_PER_BATCH,
  analyzeLiveInput,
  validateBatchLocally,
} from '../validationHelpers';
import { buildCsvContent, buildJsonContent } from '../exportHelpers';

describe('CIN Validator', () => {
  it('1. validates and accurately decodes a standard listed public CIN', () => {
    const res = validateCin('L17110MH1973PLC019786');
    expect(res.isValid).toBe(true);
    expect(res.errors).toHaveLength(0);
    expect(res.decoded).toMatchObject({
      listingCode: 'L',
      listingStatus: 'Listed',
      industryCode: '17110',
      stateCode: 'MH',
      state: 'Maharashtra',
      incorporationYear: 1973,
      companyTypeCode: 'PLC',
      companyType: 'Public Limited Company',
      registrationNumber: '019786',
    });
  });

  it('decodes unlisted private, OPC, Section 8 (NPL), GOI, SGC, and FTC CINs', () => {
    const cases: Array<[string, string, string]> = [
      ['U72200KA2021PTC145678', 'PTC', 'Karnataka'],
      ['U74999DL2020OPC361234', 'OPC', 'Delhi (NCT)'],
      ['U85100TN2019NPL129876', 'NPL', 'Tamil Nadu'],
      ['U40100DL1975GOI007966', 'GOI', 'Delhi (NCT)'],
      ['U40101GJ1960SGC000999', 'SGC', 'Gujarat'],
      ['U72900HR2018FTC075432', 'FTC', 'Haryana'],
    ];

    for (const [cin, expectedType, expectedState] of cases) {
      const res = validateCin(cin);
      expect(res.isValid, `${cin} should be valid`).toBe(true);
      expect(res.decoded?.companyTypeCode).toBe(expectedType);
      expect(res.decoded?.state).toBe(expectedState);
    }
  });

  it('2. rejects incorrect CIN length with exact count', () => {
    const shortRes = validateCin('L17110MH1973PLC019');
    expect(shortRes.isValid).toBe(false);
    expect(shortRes.errors[0]?.code).toBe('CIN_INVALID_LENGTH');
    expect(shortRes.errors[0]?.message).toContain('expected 21 characters, received 18');

    const longRes = validateCin('L17110MH1973PLC01978699');
    expect(longRes.isValid).toBe(false);
    expect(longRes.errors[0]?.message).toContain('received 23');
  });

  it('3. rejects invalid listing prefix', () => {
    const res = validateCin('X17110MH1973PLC019786');
    expect(res.isValid).toBe(false);
    expect(res.errors.some((e) => e.code === 'CIN_INVALID_PREFIX')).toBe(true);
  });

  it('4. rejects unknown state code and warns on legacy state codes', () => {
    const bad = validateCin('L17110ZZ1973PLC019786');
    expect(bad.isValid).toBe(false);
    expect(bad.errors.some((e) => e.code === 'CIN_UNKNOWN_STATE')).toBe(true);

    const legacy = validateCin('U72200OR2010PTC012345');
    expect(legacy.isValid).toBe(true);
    expect(legacy.decoded?.state).toBe('Odisha');
    expect(legacy.warnings.some((w) => w.includes('legacy'))).toBe(true);
  });

  it('5. rejects invalid or future incorporation years', () => {
    const futureYear = new Date().getFullYear() + 2;
    const future = validateCin(`U72200MH${futureYear}PTC123456`);
    expect(future.isValid).toBe(false);
    expect(future.errors.some((e) => e.code === 'CIN_INVALID_YEAR_RANGE')).toBe(true);

    const old = validateCin('U72200MH1700PTC123456');
    expect(old.isValid).toBe(false);
    expect(old.errors.some((e) => e.code === 'CIN_INVALID_YEAR_RANGE')).toBe(true);

    const alpha = validateCin('U72200MH20ABPTC123456');
    expect(alpha.isValid).toBe(false);
    expect(alpha.errors.some((e) => e.code === 'CIN_INVALID_YEAR_FORMAT')).toBe(true);
  });

  it('6. rejects unknown company type code', () => {
    const res = validateCin('L17110MH1973XYZ019786');
    expect(res.isValid).toBe(false);
    expect(res.errors.some((e) => e.code === 'CIN_UNKNOWN_TYPE')).toBe(true);
  });

  it('7. rejects invalid industry code and zero registration number', () => {
    const badInd = validateCin('L17A10MH1973PLC019786');
    expect(badInd.isValid).toBe(false);
    expect(badInd.errors.some((e) => e.code === 'CIN_INVALID_INDUSTRY')).toBe(true);

    const zeroReg = validateCin('L17110MH1973PLC000000');
    expect(zeroReg.isValid).toBe(false);
    expect(zeroReg.errors.some((e) => e.code === 'CIN_ZERO_REG_NUMBER')).toBe(true);
  });

  it('8. handles lowercase and whitespace normalization cleanly', () => {
    const res = validateCin('  l17110mh1973plc019786  ');
    expect(res.isValid).toBe(true);
    expect(res.normalized).toBe('L17110MH1973PLC019786');
    expect(res.warnings.length).toBeGreaterThan(0);
  });
});

describe('LLPIN Validator', () => {
  it('9. validates standard LLPIN AAA-1234', () => {
    const res = validateLlpin('AAA-1234');
    expect(res.isValid).toBe(true);
    expect(res.decoded).toMatchObject({
      series: 'AAA',
      sequenceNumber: '1234',
      formattedLlpin: 'AAA-1234',
    });
  });

  it('normalizes missing hyphen, spaces, and lowercase LLPINs', () => {
    const noHyphen = validateLlpin('aab5678');
    expect(noHyphen.isValid).toBe(true);
    expect(noHyphen.normalized).toBe('AAB-5678');
    expect(noHyphen.warnings.length).toBeGreaterThan(0);

    const spaced = validateLlpin('  AAC 0042 ');
    expect(spaced.isValid).toBe(true);
    expect(spaced.normalized).toBe('AAC-0042');
  });

  it('10. rejects malformed LLPINs with specific errors', () => {
    const zeroSeq = validateLlpin('AAA-0000');
    expect(zeroSeq.isValid).toBe(false);
    expect(zeroSeq.errors[0]?.code).toBe('LLPIN_ZERO_SEQUENCE');

    const badLen = validateLlpin('AA-12345');
    expect(badLen.isValid).toBe(false);

    const badSeries = validateLlpin('A1A-1234');
    expect(badSeries.isValid).toBe(false);
    expect(badSeries.errors.some((e) => e.code === 'LLPIN_INVALID_SERIES')).toBe(true);
  });
});

describe('Batch Validation & Edge Cases', () => {
  it('handles mixed CINs, LLPINs, empty lines, duplicates, unicode, and malformed text', () => {
    const raw = [
      'L17110MH1973PLC019786',
      '',
      '   ',
      'AAA-1234',
      'l17110mh1973plc019786', // duplicate (case-insensitive)
      'U72200ZZ2020PTC123456', // invalid state
      'NOT_AN_ID_$$$',
      'अवैध-पहचान',
      'A'.repeat(350), // very long line
    ].join('\n');

    const batch = validateBatchLocally(raw);
    expect(batch.summary.total).toBe(7);
    expect(batch.summary.valid).toBe(3); // L17110..., AAA-1234, duplicate l17110...
    expect(batch.summary.invalid).toBe(4);
    expect(batch.summary.companies).toBe(3);
    expect(batch.summary.llps).toBe(1);
    expect(batch.summary.duplicates).toBe(1);

    const dupRow = batch.results.find((r) => r.isDuplicate);
    expect(dupRow?.duplicateOfLine).toBe(1);

    const longRow = batch.results.find((r) => r.errors[0]?.code === 'INPUT_TOO_LONG');
    expect(longRow).toBeDefined();
    expect(longRow?.isValid).toBe(false);
  });

  it('enforces maximum batch identifier limit safely', () => {
    const lines = Array.from({ length: MAX_IDENTIFIERS_PER_BATCH + 10 }, (_, i) =>
      `U72200MH2020PTC${String(i + 1).padStart(6, '0')}`
    ).join('\n');

    const live = analyzeLiveInput(lines);
    expect(live.limitExceeded).toBe(true);

    const batch = validateBatchLocally(lines);
    expect(batch.meta.limitExceeded).toBe(true);
    expect(batch.meta.truncatedCount).toBe(10);
    expect(batch.results).toHaveLength(MAX_IDENTIFIERS_PER_BATCH);
  });

  it('generates valid CSV and JSON exports matching decoded data', () => {
    const batch = validateBatchLocally('L17110MH1973PLC019786\nAAA-1234\nBAD-ID');
    const csv = buildCsvContent(batch.results);
    expect(csv).toContain('L17110MH1973PLC019786');
    expect(csv).toContain('Maharashtra');
    expect(csv).toContain('AAA-1234');
    expect(csv).toContain('Requires official record lookup');

    const json = JSON.parse(buildJsonContent(batch.results, batch.summary));
    expect(json.summary.total).toBe(3);
    expect(json.results).toHaveLength(3);
  });
});
