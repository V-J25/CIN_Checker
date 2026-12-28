import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  Copy,
  Eye,
  XCircle,
} from 'lucide-react';
import type { ValidationResult } from '../../types/identifier';
import { Badge } from '../ui/Badge';

interface ResultCardProps {
  result: ValidationResult;
  onCopyId: (text: string) => void;
  onCopyDecoded: (result: ValidationResult) => void;
  onOpenDetails: (result: ValidationResult) => void;
}

export function ResultCard({
  result,
  onCopyId,
  onCopyDecoded,
  onOpenDetails,
}: ResultCardProps) {
  const [expanded, setExpanded] = useState(!result.isValid);

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className={`overflow-hidden rounded-xl border bg-white transition ${
        result.isValid
          ? 'border-slate-200 hover:border-slate-300'
          : 'border-rose-200/90 hover:border-rose-300'
      }`}
    >
      {/* Main header */}
      <div className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-medium text-slate-400 tabular-nums">
              #{result.lineNumber}
            </span>
            <code className="font-mono-id break-all text-sm font-semibold text-slate-900 sm:text-[15px]">
              {result.originalInput}
            </code>
            <button
              type="button"
              onClick={() => onCopyId(result.normalizedInput)}
              className="rounded-md p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
              aria-label={`Copy ${result.originalInput}`}
              title="Copy normalized identifier"
            >
              <Copy className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="mt-2 flex flex-wrap items-center gap-1.5">
            {result.isValid ? (
              <Badge tone="emerald">
                <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                Valid Format
              </Badge>
            ) : (
              <Badge tone="rose">
                <XCircle className="h-3 w-3" aria-hidden="true" />
                Invalid Format
              </Badge>
            )}

            <Badge tone={result.identifierType === 'CIN' ? 'indigo' : result.identifierType === 'LLPIN' ? 'slate' : 'neutral'}>
              {result.identifierType} &middot; {result.entityCategory}
            </Badge>

            {result.decodedCin && (
              <Badge tone={result.decodedCin.listingStatus === 'Listed' ? 'indigo' : 'neutral'}>
                {result.decodedCin.listingStatus}
              </Badge>
            )}

            {result.isDuplicate && (
              <Badge tone="amber">Duplicate of #{result.duplicateOfLine}</Badge>
            )}

            {!result.isDuplicate && result.warnings.length > 0 && (
              <Badge tone="amber">
                <AlertTriangle className="h-3 w-3" aria-hidden="true" />
                Note
              </Badge>
            )}
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-1.5 self-end sm:self-center">
          <button
            type="button"
            onClick={() => onCopyDecoded(result)}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50"
          >
            <Copy className="h-3.5 w-3.5" aria-hidden="true" />
            Copy info
          </button>
          <button
            type="button"
            onClick={() => onOpenDetails(result)}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50"
          >
            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
            Details
          </button>
          <button
            type="button"
            onClick={() => setExpanded((prev) => !prev)}
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-50"
            aria-expanded={expanded}
            aria-label={expanded ? 'Collapse details' : 'Expand details'}
          >
            <ChevronDown
              className={`h-4 w-4 transition-transform duration-200 ${expanded ? 'rotate-180' : ''}`}
            />
          </button>
        </div>
      </div>

      {/* Quick key facts row for valid items */}
      {result.decodedCin && !expanded && (
        <div className="grid grid-cols-2 gap-3 border-t border-slate-100 bg-slate-50/60 px-4 py-2.5 text-xs sm:grid-cols-4">
          <div>
            <span className="text-slate-400">State</span>
            <p className="font-medium text-slate-800">{result.decodedCin.state}</p>
          </div>
          <div>
            <span className="text-slate-400">Year</span>
            <p className="font-medium text-slate-800 tabular-nums">{result.decodedCin.incorporationYear}</p>
          </div>
          <div>
            <span className="text-slate-400">Type</span>
            <p className="font-medium text-slate-800">{result.decodedCin.companyType}</p>
          </div>
          <div>
            <span className="text-slate-400">NIC Code</span>
            <p className="font-mono-id font-medium text-slate-800">{result.decodedCin.industryCode}</p>
          </div>
        </div>
      )}

      {/* Expandable detailed section */}
      <AnimatePresence initial={false}>
        {expanded && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden border-t border-slate-100 bg-slate-50/70"
          >
            <div className="space-y-3 p-4 text-xs sm:text-sm">
              {/* Errors list */}
              {result.errors.length > 0 && (
                <div className="space-y-2 rounded-lg border border-rose-200 bg-rose-50/80 p-3">
                  <p className="text-xs font-semibold tracking-wide text-rose-800 uppercase">
                    Validation Errors ({result.errors.length})
                  </p>
                  <ul className="space-y-1.5 text-xs text-rose-900">
                    {result.errors.map((err, i) => (
                      <li key={`${err.code}-${i}`} className="flex flex-col gap-0.5">
                        <span>
                          <strong className="font-semibold">{err.field}:</strong> {err.message}
                        </span>
                        {err.suggestion && (
                          <span className="text-rose-700/90">Tip: {err.suggestion}</span>
                        )}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Decoded CIN */}
              {result.decodedCin && (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  <Field label="Listing Status" value={`${result.decodedCin.listingStatus} (${result.decodedCin.listingCode})`} />
                  <Field label="State of Incorporation" value={`${result.decodedCin.state} (${result.decodedCin.stateCode})`} />
                  <Field label="ROC Jurisdiction" value={result.decodedCin.rocJurisdiction} />
                  <Field label="Year of Incorporation" value={String(result.decodedCin.incorporationYear)} />
                  <Field label="Company Type" value={`${result.decodedCin.companyType} (${result.decodedCin.companyTypeCode})`} />
                  <Field label="Registration Number" value={result.decodedCin.registrationNumber} mono />
                  <div className="sm:col-span-2 lg:col-span-3">
                    <Field
                      label="Industry Classification (NIC)"
                      value={`${result.decodedCin.industryCode} — ${result.decodedCin.industrySectorHint}`}
                    />
                  </div>
                </div>
              )}

              {/* Decoded LLPIN */}
              {result.decodedLlpin && (
                <div className="space-y-3">
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    <Field label="Normalized LLPIN" value={result.decodedLlpin.formattedLlpin} mono />
                    <Field label="Letter Series" value={result.decodedLlpin.series} mono />
                    <Field label="Sequence Number" value={result.decodedLlpin.sequenceNumber} mono />
                  </div>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    <Field label="State" value="Requires official record lookup" muted />
                    <Field label="Incorporation Year" value="Requires official record lookup" muted />
                    <Field label="Listing Status" value="Not applicable (LLP)" muted />
                  </div>
                </div>
              )}

              {/* Warnings / notes */}
              {result.warnings.length > 0 && (
                <div className="rounded-lg border border-amber-200 bg-amber-50/70 p-2.5 text-xs text-amber-900">
                  {result.warnings.map((w, idx) => (
                    <p key={idx}>&bull; {w}</p>
                  ))}
                </div>
              )}

              <p className="text-[11px] text-slate-500">
                Source:{' '}
                <strong className="font-medium text-slate-700">
                  {result.enrichment.source === 'official-api'
                    ? 'Authorized Official API'
                    : 'MCA Format Structural Decoder'}
                </strong>{' '}
                &middot; {result.enrichment.disclaimer}
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.article>
  );
}

function Field({
  label,
  value,
  mono = false,
  muted = false,
}: {
  label: string;
  value: string;
  mono?: boolean;
  muted?: boolean;
}) {
  return (
    <div className="rounded-lg border border-slate-200/70 bg-white px-3 py-2">
      <div className="text-[11px] font-medium text-slate-400">{label}</div>
      <div
        className={`mt-0.5 text-xs font-medium ${mono ? 'font-mono-id' : ''} ${
          muted ? 'italic text-slate-400' : 'text-slate-900'
        }`}
      >
        {value}
      </div>
    </div>
  );
}
