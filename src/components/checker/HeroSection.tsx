import { motion } from 'framer-motion';
import { CheckCircle2, Layers, ShieldCheck, FileSpreadsheet } from 'lucide-react';

const SAMPLE_SEGMENTS = [
  { chars: 'L', cls: 'bg-indigo-50 text-indigo-700 ring-1 ring-indigo-200/70' },
  { chars: '17110', cls: 'bg-slate-100 text-slate-700' },
  { chars: 'MH', cls: 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200/70' },
  { chars: '1973', cls: 'bg-sky-50 text-sky-700 ring-1 ring-sky-200/70' },
  { chars: 'PLC', cls: 'bg-violet-50 text-violet-700 ring-1 ring-violet-200/70' },
  { chars: '019786', cls: 'bg-slate-100 text-slate-700' },
];

export function HeroSection() {
  return (
    <section
      id="top"
      className="relative overflow-hidden border-b border-slate-200/70 bg-white bg-subtle-grid"
    >
      {/* Subtle drifting ambient glows */}
      <motion.div
        className="pointer-events-none absolute -top-24 left-1/2 h-72 w-[42rem] -translate-x-1/2 rounded-full bg-indigo-100/60 blur-3xl"
        animate={{
          scale: [1, 1.06, 1],
          opacity: [0.55, 0.8, 0.55],
          x: ['-50%', '-48%', '-52%', '-50%'],
        }}
        transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }}
        aria-hidden="true"
      />
      <motion.div
        className="pointer-events-none absolute -bottom-20 right-1/4 h-56 w-80 rounded-full bg-sky-100/50 blur-3xl"
        animate={{
          scale: [1, 1.08, 1],
          opacity: [0.35, 0.6, 0.35],
          y: [0, -10, 0],
        }}
        transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut' }}
        aria-hidden="true"
      />

      <div className="relative mx-auto max-w-7xl px-4 pt-12 pb-10 sm:px-6 sm:pt-16 sm:pb-12 lg:px-8">
        <div className="mx-auto max-w-3xl text-center">
          <motion.div
            initial={{ opacity: 0, y: 12, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            className="inline-flex items-center gap-2 rounded-full border border-indigo-200/80 bg-indigo-50/80 px-3.5 py-1 text-xs font-semibold text-indigo-700"
          >
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            MCA Format Specification · Bulk Validation
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 18, filter: 'blur(4px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            transition={{ duration: 0.5, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
            className="mt-5 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-5xl sm:leading-[1.1]"
          >
            Verify Indian Companies &amp; LLPs in{' '}
            <span className="bg-gradient-to-r from-indigo-600 to-sky-600 bg-clip-text text-transparent">
              Seconds
            </span>
            .
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.16, ease: [0.22, 1, 0.36, 1] }}
            className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg"
          >
            Validate CINs and LLPINs, decode registration details, pinpoint exact formatting errors,
            and export clean compliance reports with one simple tool.
          </motion.p>

          {/* Compact capability indicators */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="mt-7 flex flex-wrap items-center justify-center gap-x-6 gap-y-2.5 text-xs font-medium text-slate-600 sm:text-sm"
          >
            <span className="inline-flex items-center gap-1.5">
              <Layers className="h-4 w-4 text-indigo-600" aria-hidden="true" />
              Up to 500 identifiers per batch
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 text-emerald-600" aria-hidden="true" />
              Segment-level CIN &amp; LLPIN checks
            </span>
            <span className="inline-flex items-center gap-1.5">
              <FileSpreadsheet className="h-4 w-4 text-slate-500" aria-hidden="true" />
              CSV, JSON &amp; print-ready reports
            </span>
          </motion.div>
        </div>

        {/* Sequential animated CIN segment preview bar */}
        <motion.div
          initial={{ opacity: 0, y: 16, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.45, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
          className="mx-auto mt-8 hidden max-w-3xl items-center justify-center gap-1.5 rounded-2xl border border-slate-200/90 bg-white/90 px-4 py-3 shadow-sm sm:flex"
          aria-hidden="true"
        >
          <span className="mr-2 text-xs font-medium text-slate-400">Sample decode</span>
          {SAMPLE_SEGMENTS.map((seg, i) => (
            <motion.span
              key={seg.chars}
              initial={{ opacity: 0, y: 8, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{
                type: 'spring',
                stiffness: 380,
                damping: 24,
                delay: 0.42 + i * 0.06,
              }}
              className={`font-mono-id rounded-md px-2 py-1 text-xs font-semibold ${seg.cls}`}
            >
              {seg.chars}
            </motion.span>
          ))}
          <motion.span
            initial={{ opacity: 0, x: -6 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.35, delay: 0.82 }}
            className="ml-2 text-xs text-slate-500"
          >
            &rarr; Listed &middot; Maharashtra &middot; 1973 &middot; Public Limited
          </motion.span>
        </motion.div>
      </div>
    </section>
  );
}
