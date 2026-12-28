import { type KeyboardEvent } from 'react';
import { motion } from 'framer-motion';
import {
  ClipboardPaste,
  History,
  Loader2,
  Play,
  Sparkles,
  Trash2,
} from 'lucide-react';
import type { HistoryEntry, LiveInputStats } from '../../types/identifier';
import { LiveFeedbackBar } from './LiveFeedbackBar';

export const SAMPLE_IDENTIFIERS = [
  'L17110MH1973PLC019786',
  'U72200KA2021PTC145678',
  'U74999DL2020OPC361234',
  'U85100TN2019NPL129876',
  'U40100DL1975GOI007966',
  'AAA-1234',
  'aab5678',
  'L17110MH1973PLC019',
  'U72200ZZ2020PTC123456',
  'X17110MH1973XYZ209901',
].join('\n');

interface CheckerPanelProps {
  value: string;
  onChange: (value: string) => void;
  onValidate: () => void;
  onLoadSample: () => void;
  onPasteClipboard: () => void;
  onClear: () => void;
  stats: LiveInputStats;
  isLoading: boolean;
  history: HistoryEntry[];
  onLoadHistory: (rawInput: string) => void;
  onClearHistory: () => void;
}

export function CheckerPanel({
  value,
  onChange,
  onValidate,
  onLoadSample,
  onPasteClipboard,
  onClear,
  stats,
  isLoading,
  history,
  onLoadHistory,
  onClearHistory,
}: CheckerPanelProps) {
  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
      e.preventDefault();
      if (stats.nonEmptyLines > 0 && !isLoading) {
        onValidate();
      }
    }
  };

  return (
    <section id="checker" className="mx-auto max-w-5xl px-4 pt-8 pb-6 sm:px-6 lg:px-8">
      <motion.div
        initial={{ opacity: 0, y: 20, scale: 0.985 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.5, delay: 0.34, ease: [0.22, 1, 0.36, 1] }}
        className="rounded-2xl border border-slate-200/90 bg-white shadow-sm shadow-slate-900/5"
      >
        {/* Panel top toolbar */}
        <div className="flex flex-col justify-between gap-3 border-b border-slate-100 px-4 py-3.5 sm:flex-row sm:items-center sm:px-6">
          <div>
            <h2 className="text-sm font-semibold text-slate-900">
              Bulk CIN &amp; LLPIN Validator
            </h2>
            <p className="text-xs text-slate-500">
              Enter one identifier per line &middot; Press{' '}
              <kbd className="rounded border border-slate-200 bg-slate-50 px-1.5 py-0.5 font-sans text-[11px] font-medium text-slate-600">
                Ctrl
              </kbd>{' '}
              +{' '}
              <kbd className="rounded border border-slate-200 bg-slate-50 px-1.5 py-0.5 font-sans text-[11px] font-medium text-slate-600">
                Enter
              </kbd>{' '}
              to validate
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onLoadSample}
              className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700 transition hover:bg-indigo-100 active:scale-[0.98]"
            >
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              Try samples
            </button>
            <button
              type="button"
              onClick={onPasteClipboard}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50 active:scale-[0.98]"
            >
              <ClipboardPaste className="h-3.5 w-3.5" aria-hidden="true" />
              Paste
            </button>
            {value.length > 0 && (
              <button
                type="button"
                onClick={onClear}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700 active:scale-[0.98]"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                Clear
              </button>
            )}
          </div>
        </div>

        {/* Textarea body */}
        <div className="p-4 sm:p-6">
          <label htmlFor="identifier-input" className="sr-only">
            CINs and LLPINs to validate (one per line)
          </label>
          <textarea
            id="identifier-input"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            onKeyDown={handleKeyDown}
            rows={7}
            spellCheck={false}
            autoComplete="off"
            placeholder="Paste CINs or LLPINs here, one identifier per line..."
            className="font-mono-id w-full resize-y rounded-xl border border-slate-200 bg-slate-50/60 px-4 py-3.5 text-sm leading-relaxed text-slate-900 placeholder:font-sans placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:ring-4 focus:ring-indigo-500/10 focus:outline-none"
          />

          {/* Examples & counts row */}
          <div className="mt-3 flex flex-col justify-between gap-2 text-xs text-slate-500 sm:flex-row sm:items-center">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-medium text-slate-600">Examples:</span>
              <code className="font-mono-id rounded bg-slate-100 px-1.5 py-0.5 text-[11px] text-slate-700">
                L17110MH1973PLC019786
              </code>
              <code className="font-mono-id rounded bg-slate-100 px-1.5 py-0.5 text-[11px] text-slate-700">
                AAA-1234
              </code>
            </div>
            <div className="tabular-nums text-slate-400">
              {stats.totalLines} {stats.totalLines === 1 ? 'line' : 'lines'} &middot;{' '}
              {stats.characterCount.toLocaleString()} chars
            </div>
          </div>

          {/* Live feedback + primary button */}
          <div className="mt-5 flex flex-col justify-between gap-4 border-t border-slate-100 pt-4 sm:flex-row sm:items-center">
            <LiveFeedbackBar stats={stats} />

            <button
              type="button"
              onClick={onValidate}
              disabled={isLoading || stats.nonEmptyLines === 0}
              className="inline-flex w-full shrink-0 items-center justify-center gap-2 rounded-xl bg-indigo-600 px-6 py-2.5 text-sm font-semibold text-white shadow-sm shadow-indigo-600/20 transition hover:bg-indigo-700 active:scale-[0.98] disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500 disabled:shadow-none sm:w-auto"
            >
              {isLoading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  Validating...
                </>
              ) : (
                <>
                  <Play className="h-4 w-4 fill-current" aria-hidden="true" />
                  Validate Identifiers
                </>
              )}
            </button>
          </div>
        </div>

        {/* Recent local history chips */}
        {history.length > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-b-2xl border-t border-slate-100 bg-slate-50/70 px-4 py-2.5 sm:px-6">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold tracking-wide text-slate-500 uppercase">
                <History className="h-3 w-3" aria-hidden="true" />
                Recent
              </span>
              {history.slice(0, 3).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onLoadHistory(item.rawInput)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-2.5 py-0.5 text-xs text-slate-600 transition hover:border-indigo-200 hover:text-indigo-700"
                >
                  <span className="font-mono-id max-w-[140px] truncate text-[11px]">
                    {item.preview}
                  </span>
                  <span className="text-[10px] text-slate-400">
                    ({item.valid}/{item.total})
                  </span>
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={onClearHistory}
              className="text-[11px] font-medium text-slate-400 transition hover:text-slate-600"
            >
              Clear history
            </button>
          </div>
        )}
      </motion.div>
    </section>
  );
}
