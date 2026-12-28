import { AlertTriangle, Building2, FileText, Hash, Info } from 'lucide-react';
import type { LiveInputStats } from '../../types/identifier';

interface LiveFeedbackBarProps {
  stats: LiveInputStats;
}

export function LiveFeedbackBar({ stats }: LiveFeedbackBarProps) {
  if (stats.nonEmptyLines === 0) {
    return (
      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
        <Info className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
        <span>Paste one CIN or LLPIN per line. Empty lines and extra spaces are ignored automatically.</span>
      </div>
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs" role="status" aria-live="polite">
      <span className="inline-flex items-center gap-1.5 font-semibold text-slate-800">
        <Hash className="h-3.5 w-3.5 text-indigo-600" aria-hidden="true" />
        {stats.nonEmptyLines} {stats.nonEmptyLines === 1 ? 'identifier' : 'identifiers'} detected
      </span>

      {stats.potentialCins > 0 && (
        <span className="inline-flex items-center gap-1 text-slate-600">
          <Building2 className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
          {stats.potentialCins} {stats.potentialCins === 1 ? 'CIN' : 'CINs'}
        </span>
      )}

      {stats.potentialLlpins > 0 && (
        <span className="inline-flex items-center gap-1 text-slate-600">
          <FileText className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
          {stats.potentialLlpins} {stats.potentialLlpins === 1 ? 'LLPIN' : 'LLPINs'}
        </span>
      )}

      {stats.unrecognized > 0 && (
        <span className="inline-flex items-center gap-1 font-medium text-amber-700">
          <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
          {stats.unrecognized} unrecognized {stats.unrecognized === 1 ? 'format' : 'formats'}
        </span>
      )}

      {stats.duplicates > 0 && (
        <span className="inline-flex items-center gap-1 text-amber-700">
          {stats.duplicates} {stats.duplicates === 1 ? 'duplicate' : 'duplicates'}
        </span>
      )}

      {stats.limitExceeded && (
        <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-2.5 py-0.5 font-semibold text-rose-700 ring-1 ring-rose-200">
          Limit exceeded: first {stats.maxIdentifiers} will be validated
        </span>
      )}
    </div>
  );
}
