import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { AlertTriangle, CheckCircle2, Info, SearchX, Server } from 'lucide-react';
import type { BatchValidationResponse, ValidationResult } from '../../types/identifier';
import {
  buildCsvContent,
  buildJsonContent,
  buildShareableSummary,
  downloadFile,
  formatResultAsText,
} from '../../utils/exportHelpers';
import { SummaryCards, type ResultFilter } from './SummaryCards';
import { ResultsToolbar, type SortOption, type ViewMode } from './ResultsToolbar';
import { ResultCard } from './ResultCard';
import { ResultsTable } from './ResultsTable';
import { DetailModal } from './DetailModal';

interface ResultsSectionProps {
  response: BatchValidationResponse;
  onNotify: (message: string, variant?: 'success' | 'error' | 'info') => void;
}

export function ResultsSection({ response, onNotify }: ResultsSectionProps) {
  const [filter, setFilter] = useState<ResultFilter>('all');
  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('line');
  const [viewMode, setViewMode] = useState<ViewMode>('table');
  const [selectedResult, setSelectedResult] = useState<ValidationResult | null>(null);

  // Debounce search for smooth performance on large batches
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(searchInput.trim().toLowerCase());
    }, 180);
    return () => window.clearTimeout(timer);
  }, [searchInput]);

  // Reset filter when a brand new batch arrives
  useEffect(() => {
    setFilter('all');
    setSearchInput('');
    setDebouncedSearch('');
  }, [response.meta.processedAt]);

  const filteredResults = useMemo(() => {
    let list = response.results.filter((r) => {
      if (filter === 'valid' && !r.isValid) return false;
      if (filter === 'invalid' && r.isValid) return false;
      if (filter === 'companies' && r.entityCategory !== 'Company') return false;
      if (filter === 'llps' && r.entityCategory !== 'LLP') return false;

      if (debouncedSearch) {
        const haystack = [
          r.originalInput,
          r.normalizedInput,
          r.identifierType,
          r.entityCategory,
          r.decodedCin?.state,
          r.decodedCin?.stateCode,
          r.decodedCin?.companyType,
          r.decodedCin?.companyTypeCode,
          r.decodedCin?.listingStatus,
          r.decodedCin?.incorporationYear,
          r.decodedCin?.industryCode,
          r.decodedCin?.industrySectorHint,
          r.decodedLlpin?.series,
          ...r.errors.map((e) => e.message),
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();

        if (!haystack.includes(debouncedSearch)) return false;
      }

      return true;
    });

    list = [...list].sort((a, b) => {
      if (sortBy === 'validity') {
        if (a.isValid !== b.isValid) return a.isValid ? 1 : -1;
        return a.lineNumber - b.lineNumber;
      }
      if (sortBy === 'type') {
        const cmp = a.identifierType.localeCompare(b.identifierType);
        return cmp !== 0 ? cmp : a.lineNumber - b.lineNumber;
      }
      if (sortBy === 'year') {
        const ya = a.decodedCin?.incorporationYear ?? 9999;
        const yb = b.decodedCin?.incorporationYear ?? 9999;
        return ya - yb;
      }
      return a.lineNumber - b.lineNumber;
    });

    return list;
  }, [response.results, filter, debouncedSearch, sortBy]);

  const copyToClipboard = async (text: string, successMsg: string) => {
    try {
      await navigator.clipboard.writeText(text);
      onNotify(successMsg, 'success');
    } catch {
      onNotify('Clipboard access denied by browser.', 'error');
    }
  };

  const handleDownloadCsv = () => {
    try {
      const csv = buildCsvContent(response.results);
      downloadFile(csv, `filesure-cin-report-${new Date().toISOString().slice(0, 10)}.csv`, 'text/csv;charset=utf-8;');
      onNotify('Downloaded CSV validation report.', 'success');
    } catch {
      onNotify('Failed to generate CSV file.', 'error');
    }
  };

  const handleDownloadJson = () => {
    try {
      const json = buildJsonContent(response.results, response.summary);
      downloadFile(json, `filesure-cin-report-${new Date().toISOString().slice(0, 10)}.json`, 'application/json');
      onNotify('Downloaded JSON validation report.', 'success');
    } catch {
      onNotify('Failed to generate JSON file.', 'error');
    }
  };

  const handlePrintPdf = () => {
    window.print();
  };

  const { summary, meta } = response;
  const allValid = summary.total > 0 && summary.invalid === 0;
  const allInvalid = summary.total > 0 && summary.valid === 0;

  return (
    <motion.section
      id="results"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="mx-auto max-w-6xl space-y-5 px-4 pt-4 pb-14 sm:px-6 lg:px-8"
      aria-label="Validation results"
    >
      {/* Header row */}
      <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-slate-900">
            Validation Results
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Showing structural MCA format decoding &middot; Validated at{' '}
            {new Date(meta.processedAt).toLocaleTimeString()}
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs text-slate-500">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-2.5 py-1 font-medium">
            <Server className="h-3.5 w-3.5 text-indigo-500" aria-hidden="true" />
            {meta.mode === 'api' ? 'Verified via API' : 'Local Engine'}
          </span>
        </div>
      </div>

      {/* Limit truncation banner */}
      {meta.limitExceeded && (
        <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-900">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
          <p>
            <strong>Batch limit applied:</strong> You submitted {meta.totalLinesReceived}{' '}
            identifiers. The first {meta.maxIdentifiers} were validated and{' '}
            {meta.truncatedCount} remaining line(s) were skipped. Split large lists into multiple
            batches to validate all rows.
          </p>
        </div>
      )}

      {/* Status banner */}
      {allValid && (
        <div className="flex items-center gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50/70 px-4 py-3 text-sm font-medium text-emerald-900">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
          All {summary.total} identifiers passed MCA structural format validation.
        </div>
      )}
      {allInvalid && (
        <div className="flex items-center gap-2.5 rounded-xl border border-rose-200 bg-rose-50/70 px-4 py-3 text-sm font-medium text-rose-900">
          <AlertTriangle className="h-4 w-4 shrink-0 text-rose-600" />
          None of the {summary.total} submitted identifiers matched a valid CIN or LLPIN format. Review the exact errors below.
        </div>
      )}

      {/* Summary KPI cards */}
      <SummaryCards
        summary={summary}
        activeFilter={filter}
        onSelectFilter={setFilter}
      />

      {/* Toolbar */}
      <ResultsToolbar
        activeFilter={filter}
        onFilterChange={setFilter}
        searchQuery={searchInput}
        onSearchChange={setSearchInput}
        sortBy={sortBy}
        onSortChange={setSortBy}
        viewMode={viewMode}
        onViewModeChange={setViewMode}
        counts={{
          all: summary.total,
          valid: summary.valid,
          invalid: summary.invalid,
          companies: summary.companies,
          llps: summary.llps,
        }}
        onCopyAll={() =>
          copyToClipboard(
            response.results.map(formatResultAsText).join('\n\n---\n\n'),
            'Copied all validation results to clipboard.'
          )
        }
        onCopyShareSummary={() =>
          copyToClipboard(
            buildShareableSummary(response.results, summary),
            'Copied shareable summary to clipboard.'
          )
        }
        onDownloadCsv={handleDownloadCsv}
        onDownloadJson={handleDownloadJson}
        onPrintPdf={handlePrintPdf}
      />

      {/* Filtered results */}
      {filteredResults.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
          <SearchX className="h-8 w-8 text-slate-400" aria-hidden="true" />
          <h3 className="mt-3 text-sm font-semibold text-slate-900">
            No matching results
          </h3>
          <p className="mt-1 text-xs text-slate-500">
            Try clearing your search query or switching back to the All filter.
          </p>
          <button
            type="button"
            onClick={() => {
              setFilter('all');
              setSearchInput('');
            }}
            className="mt-4 rounded-lg border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            Reset filters
          </button>
        </div>
      ) : (
        <>
          {/* Table view (desktop only when toggled) */}
          {viewMode === 'table' && (
            <div className="hidden md:block">
              <ResultsTable
                results={filteredResults}
                onCopyId={(id) => copyToClipboard(id, `Copied ${id}`)}
                onOpenDetails={setSelectedResult}
              />
            </div>
          )}

          {/* Cards view (always shown on mobile, or on desktop when selected) */}
          <div className={`space-y-3 ${viewMode === 'table' ? 'md:hidden' : ''}`}>
            {filteredResults.map((res) => (
              <ResultCard
                key={res.id}
                result={res}
                onCopyId={(id) => copyToClipboard(id, `Copied ${id}`)}
                onCopyDecoded={(r) =>
                  copyToClipboard(formatResultAsText(r), `Copied details for ${r.normalizedInput}`)
                }
                onOpenDetails={setSelectedResult}
              />
            ))}
          </div>
        </>
      )}

      {/* Structural disclaimer footer */}
      <div className="flex items-start gap-2.5 rounded-xl border border-slate-200 bg-white p-3.5 text-xs leading-relaxed text-slate-600">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-indigo-500" aria-hidden="true" />
        <p>
          <strong>Structural Validation vs. Official Record Lookup:</strong> Decoded fields (listing
          prefix, NIC industry code, state/ROC jurisdiction, year, company type, and registration
          number) are extracted directly from the MCA identifier format. Company names, current
          active/struck-off status, and director lists require an authorized MCA master-data API
          lookup and are never fabricated here.
        </p>
      </div>

      {/* Modal */}
      <DetailModal
        result={selectedResult}
        onClose={() => setSelectedResult(null)}
        onCopyAll={(r) =>
          copyToClipboard(formatResultAsText(r), `Copied details for ${r.normalizedInput}`)
        }
      />
    </motion.section>
  );
}
