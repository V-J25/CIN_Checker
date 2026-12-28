import { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, Copy, Info, X, XCircle } from 'lucide-react';
import type { ValidationResult } from '../../types/identifier';
import { Badge } from '../ui/Badge';

interface DetailModalProps {
  result: ValidationResult | null;
  onClose: () => void;
  onCopyAll: (result: ValidationResult) => void;
}

export function DetailModal({ result, onClose, onCopyAll }: DetailModalProps) {
  useEffect(() => {
    if (!result) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [result, onClose]);

  return (
    <AnimatePresence>
      {result && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="detail-modal-title"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-slate-900/50 backdrop-blur-[2px]"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ duration: 0.18 }}
            className="relative z-10 max-h-[85vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-2xl"
          >
            {/* Header */}
            <div className="sticky top-0 flex items-start justify-between gap-4 border-b border-slate-100 bg-white/95 px-6 py-4 backdrop-blur">
              <div className="min-w-0">
                <p className="text-xs font-medium text-slate-400">
                  Line #{result.lineNumber} &middot; {result.identifierType} Inspection
                </p>
                <h3
                  id="detail-modal-title"
                  className="font-mono-id mt-0.5 break-all text-lg font-bold text-slate-900"
                >
                  {result.originalInput}
                </h3>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {result.isValid ? (
                    <Badge tone="emerald">
                      <CheckCircle2 className="h-3 w-3" />
                      Valid Format
                    </Badge>
                  ) : (
                    <Badge tone="rose">
                      <XCircle className="h-3 w-3" />
                      Invalid Format
                    </Badge>
                  )}
                  <Badge tone="indigo">{result.entityCategory}</Badge>
                  {result.isDuplicate && (
                    <Badge tone="amber">Duplicate of #{result.duplicateOfLine}</Badge>
                  )}
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg border border-slate-200 p-1.5 text-slate-500 transition hover:bg-slate-100 hover:text-slate-900"
                aria-label="Close modal"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Body */}
            <div className="space-y-5 p-6">
              {/* Visual CIN segment strip if valid CIN */}
              {result.decodedCin && (
                <div>
                  <h4 className="mb-2 text-xs font-semibold tracking-wider text-slate-500 uppercase">
                    Segment Breakdown
                  </h4>
                  <div className="flex flex-wrap gap-1.5">
                    <SegChip value={result.decodedCin.listingCode} label="Listing" color="bg-indigo-50 text-indigo-800 border-indigo-200" />
                    <SegChip value={result.decodedCin.industryCode} label="NIC Code" color="bg-slate-100 text-slate-800 border-slate-200" />
                    <SegChip value={result.decodedCin.stateCode} label="State/ROC" color="bg-emerald-50 text-emerald-800 border-emerald-200" />
                    <SegChip value={String(result.decodedCin.incorporationYear)} label="Year" color="bg-sky-50 text-sky-800 border-sky-200" />
                    <SegChip value={result.decodedCin.companyTypeCode} label="Type" color="bg-violet-50 text-violet-800 border-violet-200" />
                    <SegChip value={result.decodedCin.registrationNumber} label="Reg No." color="bg-slate-100 text-slate-800 border-slate-200" />
                  </div>
                </div>
              )}

              {/* Errors */}
              {result.errors.length > 0 && (
                <div className="space-y-2 rounded-xl border border-rose-200 bg-rose-50 p-4">
                  <h4 className="text-xs font-semibold tracking-wider text-rose-800 uppercase">
                    Why This Identifier Is Invalid
                  </h4>
                  <ul className="space-y-2 text-sm text-rose-900">
                    {result.errors.map((err, idx) => (
                      <li key={idx}>
                        <span className="font-semibold">{err.field}:</span> {err.message}
                        {err.suggestion && (
                          <p className="mt-0.5 text-xs text-rose-700">Suggestion: {err.suggestion}</p>
                        )}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Decoded fields */}
              {result.decodedCin && (
                <dl className="grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
                  <DetailRow label="Normalized CIN" value={result.normalizedInput} mono />
                  <DetailRow label="Listing Status" value={`${result.decodedCin.listingStatus} (${result.decodedCin.listingCode})`} />
                  <DetailRow label="State of Incorporation" value={result.decodedCin.state} />
                  <DetailRow label="ROC Jurisdiction" value={result.decodedCin.rocJurisdiction} />
                  <DetailRow label="Incorporation Year" value={String(result.decodedCin.incorporationYear)} />
                  <DetailRow label="Registration Number" value={result.decodedCin.registrationNumber} mono />
                  <div className="sm:col-span-2">
                    <DetailRow
                      label="Company Type"
                      value={`${result.decodedCin.companyType} (${result.decodedCin.companyTypeCode}) — ${result.decodedCin.companyTypeDescription}`}
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <DetailRow
                      label="Industry Code (NIC)"
                      value={`${result.decodedCin.industryCode} — ${result.decodedCin.industrySectorHint}`}
                    />
                  </div>
                </dl>
              )}

              {result.decodedLlpin && (
                <dl className="grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
                  <DetailRow label="Normalized LLPIN" value={result.decodedLlpin.formattedLlpin} mono />
                  <DetailRow label="Entity Category" value="Limited Liability Partnership (LLP)" />
                  <DetailRow label="Series" value={result.decodedLlpin.series} mono />
                  <DetailRow label="Sequence Number" value={result.decodedLlpin.sequenceNumber} mono />
                  <DetailRow label="State" value="Requires official record lookup" muted />
                  <DetailRow label="Year of Incorporation" value="Requires official record lookup" muted />
                </dl>
              )}

              {/* Warnings */}
              {result.warnings.length > 0 && (
                <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-3.5 text-xs text-amber-900">
                  <p className="mb-1 font-semibold">Normalization &amp; Reference Notes</p>
                  {result.warnings.map((w, i) => (
                    <p key={i}>&bull; {w}</p>
                  ))}
                </div>
              )}

              {/* Source disclaimer */}
              <div className="flex items-start gap-2 rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs text-slate-600">
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                <div>
                  <p className="font-semibold text-slate-800">
                    Data Source:{' '}
                    {result.enrichment.source === 'official-api'
                      ? 'Authorized MCA Master-Data API'
                      : 'Local MCA Structural Decoder'}
                  </p>
                  <p className="mt-0.5 leading-relaxed">{result.enrichment.disclaimer}</p>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="flex items-center justify-end gap-2 border-t border-slate-100 bg-slate-50/60 px-6 py-3.5">
              <button
                type="button"
                onClick={() => onCopyAll(result)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
              >
                <Copy className="h-3.5 w-3.5" />
                Copy decoded info
              </button>
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white transition hover:bg-indigo-600"
              >
                Done
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

function SegChip({ value, label, color }: { value: string; label: string; color: string }) {
  return (
    <div className={`rounded-lg border px-2.5 py-1.5 text-center ${color}`}>
      <div className="font-mono-id text-sm font-bold">{value}</div>
      <div className="text-[10px] font-medium opacity-75">{label}</div>
    </div>
  );
}

function DetailRow({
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
    <div className="rounded-lg border border-slate-200/80 bg-slate-50/60 px-3.5 py-2.5">
      <dt className="text-[11px] font-medium text-slate-500">{label}</dt>
      <dd
        className={`mt-0.5 text-xs font-medium ${mono ? 'font-mono-id' : ''} ${
          muted ? 'italic text-slate-400' : 'text-slate-900'
        }`}
      >
        {value}
      </dd>
    </div>
  );
}
