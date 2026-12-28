import { CheckCircle2, Copy, Eye, XCircle } from 'lucide-react';
import type { ValidationResult } from '../../types/identifier';
import { Badge } from '../ui/Badge';

interface ResultsTableProps {
  results: ValidationResult[];
  onCopyId: (text: string) => void;
  onOpenDetails: (result: ValidationResult) => void;
}

export function ResultsTable({ results, onCopyId, onOpenDetails }: ResultsTableProps) {
  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[820px] border-collapse text-left text-xs">
          <thead className="border-b border-slate-200 bg-slate-50/90 text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
            <tr>
              <th className="py-3 pr-2 pl-4">#</th>
              <th className="px-3 py-3">Identifier</th>
              <th className="px-3 py-3">Status</th>
              <th className="px-3 py-3">Type</th>
              <th className="px-3 py-3">Listing</th>
              <th className="px-3 py-3">State</th>
              <th className="px-3 py-3">Year</th>
              <th className="px-3 py-3">Entity / Error Detail</th>
              <th className="py-3 pr-4 pl-2 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {results.map((r) => (
              <tr
                key={r.id}
                className={`transition hover:bg-slate-50/80 ${
                  !r.isValid ? 'bg-rose-50/20' : ''
                }`}
              >
                <td className="py-3 pr-2 pl-4 text-slate-400 tabular-nums">{r.lineNumber}</td>
                <td className="px-3 py-3">
                  <div className="flex items-center gap-1.5">
                    <code className="font-mono-id max-w-[200px] truncate font-semibold text-slate-900" title={r.originalInput}>
                      {r.originalInput}
                    </code>
                    <button
                      type="button"
                      onClick={() => onCopyId(r.normalizedInput)}
                      className="rounded p-0.5 text-slate-400 transition hover:bg-slate-200/70 hover:text-slate-700"
                      aria-label={`Copy ${r.originalInput}`}
                    >
                      <Copy className="h-3 w-3" />
                    </button>
                  </div>
                  {r.isDuplicate && (
                    <span className="mt-0.5 block text-[10px] font-medium text-amber-700">
                      Duplicate of line {r.duplicateOfLine}
                    </span>
                  )}
                </td>
                <td className="px-3 py-3">
                  {r.isValid ? (
                    <Badge tone="emerald">
                      <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                      Valid
                    </Badge>
                  ) : (
                    <Badge tone="rose">
                      <XCircle className="h-3 w-3" aria-hidden="true" />
                      Invalid
                    </Badge>
                  )}
                </td>
                <td className="px-3 py-3">
                  <span className="font-medium text-slate-800">{r.identifierType}</span>
                  <span className="block text-[10px] text-slate-500">{r.entityCategory}</span>
                </td>
                <td className="px-3 py-3 text-slate-700">
                  {r.decodedCin ? (
                    <Badge tone={r.decodedCin.listingStatus === 'Listed' ? 'indigo' : 'neutral'}>
                      {r.decodedCin.listingStatus}
                    </Badge>
                  ) : (
                    <span className="text-slate-400">&mdash;</span>
                  )}
                </td>
                <td className="px-3 py-3 text-slate-700">
                  {r.decodedCin ? (
                    <span>
                      {r.decodedCin.state}{' '}
                      <span className="text-slate-400">({r.decodedCin.stateCode})</span>
                    </span>
                  ) : r.identifierType === 'LLPIN' ? (
                    <span className="italic text-slate-400">Lookup required</span>
                  ) : (
                    <span className="text-slate-400">&mdash;</span>
                  )}
                </td>
                <td className="px-3 py-3 tabular-nums text-slate-700">
                  {r.decodedCin ? (
                    r.decodedCin.incorporationYear
                  ) : r.identifierType === 'LLPIN' ? (
                    <span className="italic text-slate-400">Lookup</span>
                  ) : (
                    <span className="text-slate-400">&mdash;</span>
                  )}
                </td>
                <td className="max-w-[240px] px-3 py-3">
                  {r.decodedCin ? (
                    <span className="text-slate-800">{r.decodedCin.companyType}</span>
                  ) : r.decodedLlpin ? (
                    <span className="text-slate-700">
                      Series <strong className="font-mono-id">{r.decodedLlpin.series}</strong>, Seq{' '}
                      <strong className="font-mono-id">{r.decodedLlpin.sequenceNumber}</strong>
                    </span>
                  ) : (
                    <span className="line-clamp-2 text-rose-700">
                      {r.errors[0]?.message ?? 'Invalid format'}
                    </span>
                  )}
                </td>
                <td className="py-3 pr-4 pl-2 text-right">
                  <button
                    type="button"
                    onClick={() => onOpenDetails(r)}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 transition hover:bg-slate-50"
                  >
                    <Eye className="h-3 w-3" aria-hidden="true" />
                    View
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
