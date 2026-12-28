import { Building2, CheckCircle2, FileText, Layers, XCircle } from 'lucide-react';
import type { ValidationSummary } from '../../types/identifier';

export type ResultFilter = 'all' | 'valid' | 'invalid' | 'companies' | 'llps';

interface SummaryCardsProps {
  summary: ValidationSummary;
  activeFilter: ResultFilter;
  onSelectFilter: (filter: ResultFilter) => void;
}

export function SummaryCards({ summary, activeFilter, onSelectFilter }: SummaryCardsProps) {
  const cards: Array<{
    key: ResultFilter;
    label: string;
    value: number;
    icon: typeof Layers;
    color: string;
    activeRing: string;
    subtext?: string;
  }> = [
    {
      key: 'all',
      label: 'Total Identifiers',
      value: summary.total,
      icon: Layers,
      color: 'text-slate-700 bg-slate-100',
      activeRing: 'ring-2 ring-slate-900 border-slate-900',
      subtext: summary.duplicates > 0 ? `${summary.duplicates} duplicate${summary.duplicates === 1 ? '' : 's'}` : undefined,
    },
    {
      key: 'valid',
      label: 'Valid Format',
      value: summary.valid,
      icon: CheckCircle2,
      color: 'text-emerald-700 bg-emerald-50',
      activeRing: 'ring-2 ring-emerald-500 border-emerald-500',
    },
    {
      key: 'invalid',
      label: 'Invalid Format',
      value: summary.invalid,
      icon: XCircle,
      color: 'text-rose-700 bg-rose-50',
      activeRing: 'ring-2 ring-rose-500 border-rose-500',
    },
    {
      key: 'companies',
      label: 'Companies (CIN)',
      value: summary.companies,
      icon: Building2,
      color: 'text-indigo-700 bg-indigo-50',
      activeRing: 'ring-2 ring-indigo-500 border-indigo-500',
      subtext:
        summary.listed + summary.unlisted > 0
          ? `${summary.listed} listed · ${summary.unlisted} unlisted`
          : undefined,
    },
    {
      key: 'llps',
      label: 'LLPs (LLPIN)',
      value: summary.llps,
      icon: FileText,
      color: 'text-sky-700 bg-sky-50',
      activeRing: 'ring-2 ring-sky-500 border-sky-500',
    },
  ];

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
      {cards.map((card) => {
        const Icon = card.icon;
        const isActive = activeFilter === card.key;
        return (
          <button
            key={card.key}
            type="button"
            onClick={() => onSelectFilter(card.key)}
            aria-pressed={isActive}
            className={`group flex flex-col justify-between rounded-xl border bg-white p-3.5 text-left transition hover:shadow-sm sm:p-4 ${
              isActive ? card.activeRing : 'border-slate-200 hover:border-slate-300'
            }`}
          >
            <div className="flex w-full items-center justify-between gap-2">
              <span className="text-xs font-medium text-slate-500">{card.label}</span>
              <span className={`flex h-7 w-7 items-center justify-center rounded-lg ${card.color}`}>
                <Icon className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
            </div>
            <div className="mt-2.5 flex items-baseline gap-2">
              <span className="text-2xl font-bold tracking-tight text-slate-900 tabular-nums">
                {card.value}
              </span>
            </div>
            {card.subtext && (
              <span className="mt-1 text-[11px] text-slate-500">{card.subtext}</span>
            )}
          </button>
        );
      })}
    </div>
  );
}
