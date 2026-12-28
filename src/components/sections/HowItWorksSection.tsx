import { motion } from 'framer-motion';
import { ClipboardList, FileSpreadsheet, ShieldCheck } from 'lucide-react';

const STEPS = [
  {
    number: '01',
    icon: ClipboardList,
    title: 'Paste CINs or LLPINs',
    description:
      'Enter a single identifier or paste up to 500 lines at once. Blank lines, extra spaces, and mixed case are handled automatically.',
  },
  {
    number: '02',
    icon: ShieldCheck,
    title: 'Validate & Decode Structure',
    description:
      'Our engine checks every segment against official MCA rules—listing prefix, NIC code, state/ROC code, incorporation year, company type, and serial number.',
  },
  {
    number: '03',
    icon: FileSpreadsheet,
    title: 'Review Errors & Export',
    description:
      'Filter valid or invalid rows, inspect exact field-level errors, and export clean CSV, JSON, shareable summaries, or print-ready PDF reports.',
  },
];

export function HowItWorksSection() {
  return (
    <section
      id="how-it-works"
      className="no-print border-t border-slate-200/80 bg-white py-16 sm:py-20"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold tracking-wider text-indigo-600 uppercase">
            Simple Workflow
          </p>
          <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            How it works
          </h2>
          <p className="mt-2.5 text-sm text-slate-600 sm:text-base">
            Designed for chartered accountants, company secretaries, lawyers, and founders who need
            fast, accurate format verification.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
          {STEPS.map((step, idx) => {
            const Icon = step.icon;
            return (
              <motion.div
                key={step.number}
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{ duration: 0.35, delay: idx * 0.08 }}
                className="relative rounded-2xl border border-slate-200/90 bg-slate-50/50 p-6 transition hover:border-indigo-200 hover:bg-white hover:shadow-sm"
              >
                <div className="flex items-center justify-between">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 ring-1 ring-indigo-200/70">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <span className="font-mono-id text-2xl font-bold text-slate-200">
                    {step.number}
                  </span>
                </div>
                <h3 className="mt-5 text-base font-semibold text-slate-900">{step.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{step.description}</p>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
