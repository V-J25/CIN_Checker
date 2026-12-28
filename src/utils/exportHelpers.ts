import type { ValidationResult, ValidationSummary } from '../types/identifier';

function escapeCsvCell(value: string | number | boolean | undefined): string {
  const str = String(value ?? '');
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function formatResultAsText(result: ValidationResult): string {
  const lines: string[] = [
    `Identifier: ${result.originalInput}`,
    `Normalized: ${result.normalizedInput}`,
    `Type: ${result.identifierType} (${result.entityCategory})`,
    `Status: ${result.isValid ? 'Valid Format' : 'Invalid Format'}${result.isDuplicate ? ` (Duplicate of line ${result.duplicateOfLine})` : ''}`,
  ];

  if (result.decodedCin) {
    const d = result.decodedCin;
    lines.push(
      `Listing Status: ${d.listingStatus} (${d.listingCode})`,
      `State: ${d.state} (${d.stateCode}) — ${d.rocJurisdiction}`,
      `Year of Incorporation: ${d.incorporationYear}`,
      `Company Type: ${d.companyType} (${d.companyTypeCode})`,
      `Industry Code (NIC): ${d.industryCode} — ${d.industrySectorHint}`,
      `Registration Number: ${d.registrationNumber}`
    );
  } else if (result.decodedLlpin) {
    const d = result.decodedLlpin;
    lines.push(
      `LLPIN Series: ${d.series}`,
      `Sequence Number: ${d.sequenceNumber}`,
      `Note: ${d.note}`
    );
  }

  if (result.errors.length > 0) {
    lines.push('Errors:');
    for (const err of result.errors) {
      lines.push(`  - [${err.field}] ${err.message}`);
    }
  }

  if (result.warnings.length > 0) {
    lines.push('Notes:');
    for (const w of result.warnings) {
      lines.push(`  - ${w}`);
    }
  }

  lines.push(`Source: ${result.enrichment.source === 'official-api' ? 'Official API' : 'Structural Decoder (MCA Format Rules)'}`);
  return lines.join('\n');
}

export function buildCsvContent(results: ValidationResult[]): string {
  const headers = [
    'Line',
    'Original Input',
    'Normalized Input',
    'Identifier Type',
    'Entity Category',
    'Valid Format',
    'Duplicate',
    'Listing Status',
    'State',
    'State Code',
    'ROC Jurisdiction',
    'Incorporation Year',
    'Company Type',
    'Company Type Code',
    'Industry Code (NIC)',
    'Industry Sector Hint',
    'Registration / Sequence No.',
    'Errors',
    'Warnings / Notes',
    'Data Source',
  ];

  const rows = results.map((r) => [
    r.lineNumber,
    r.originalInput,
    r.normalizedInput,
    r.identifierType,
    r.entityCategory,
    r.isValid ? 'Yes' : 'No',
    r.isDuplicate ? `Yes (Line ${r.duplicateOfLine})` : 'No',
    r.decodedCin ? r.decodedCin.listingStatus : r.identifierType === 'LLPIN' ? 'Not applicable (LLP)' : 'Not available',
    r.decodedCin ? r.decodedCin.state : r.identifierType === 'LLPIN' ? 'Requires official record lookup' : 'Not available',
    r.decodedCin ? r.decodedCin.stateCode : '',
    r.decodedCin ? r.decodedCin.rocJurisdiction : '',
    r.decodedCin ? r.decodedCin.incorporationYear : r.identifierType === 'LLPIN' ? 'Requires official record lookup' : '',
    r.decodedCin ? r.decodedCin.companyType : r.identifierType === 'LLPIN' ? 'Limited Liability Partnership (LLP)' : '',
    r.decodedCin ? r.decodedCin.companyTypeCode : '',
    r.decodedCin ? r.decodedCin.industryCode : '',
    r.decodedCin ? r.decodedCin.industrySectorHint : '',
    r.decodedCin ? r.decodedCin.registrationNumber : r.decodedLlpin ? r.decodedLlpin.sequenceNumber : '',
    r.errors.map((e) => `[${e.field}] ${e.message}`).join(' | '),
    r.warnings.join(' | '),
    r.enrichment.source === 'official-api' ? 'Official API' : 'Structural Decoder (Not Official Registry Confirmation)',
  ]);

  return [headers, ...rows].map((row) => row.map(escapeCsvCell).join(',')).join('\r\n');
}

export function buildJsonContent(results: ValidationResult[], summary: ValidationSummary): string {
  return JSON.stringify(
    {
      generatedAt: new Date().toISOString(),
      tool: 'FileSure CIN & LLPIN Checker',
      disclaimer:
        'Structural format validation does not confirm active legal status or official registry existence. Connect an authorized MCA master-data API for live company names and status.',
      summary,
      results,
    },
    null,
    2
  );
}

export function buildShareableSummary(results: ValidationResult[], summary: ValidationSummary): string {
  const header = [
    `FileSure CIN & LLPIN Validation Report`,
    `Total: ${summary.total} | Valid: ${summary.valid} | Invalid: ${summary.invalid} | Companies: ${summary.companies} | LLPs: ${summary.llps}`,
    `---`,
  ];

  const lines = results.slice(0, 50).map((r) => {
    const icon = r.isValid ? '✓' : '✗';
    if (r.decodedCin) {
      return `${icon} ${r.normalizedInput} — ${r.decodedCin.listingStatus} ${r.decodedCin.companyType} (${r.decodedCin.state}, ${r.decodedCin.incorporationYear})`;
    }
    if (r.decodedLlpin) {
      return `${icon} ${r.normalizedInput} — LLP (Series ${r.decodedLlpin.series}, Seq ${r.decodedLlpin.sequenceNumber})`;
    }
    return `${icon} ${r.originalInput} — Invalid: ${r.errors[0]?.message ?? 'Format error'}`;
  });

  if (results.length > 50) {
    lines.push(`...and ${results.length - 50} more identifiers.`);
  }

  return [...header, ...lines].join('\n');
}

export function downloadFile(content: string, filename: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
