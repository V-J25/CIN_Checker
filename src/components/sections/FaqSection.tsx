import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown } from 'lucide-react';

const FAQS = [
  {
    q: 'What is a CIN?',
    a: 'A Corporate Identity Number (CIN) is a unique 21-character alphanumeric identifier assigned by the Registrar of Companies (RoC) under the Ministry of Corporate Affairs (MCA) to every company incorporated in India.',
  },
  {
    q: 'What is an LLPIN?',
    a: 'A Limited Liability Partnership Identification Number (LLPIN) is a unique 7-character code formatted as AAA-1234 assigned to every LLP registered in India. It is sequential and does not encode state, year, or industry.',
  },
  {
    q: 'Does a valid CIN guarantee that a company is active?',
    a: 'No. Structural format validation checks whether an identifier conforms to official MCA rules (length, state code, year range, company type code, and digit positions). Confirming whether a company actually exists, is active, or has been struck off requires an official MCA master-data lookup.',
  },
  {
    q: 'Where can I find my company’s CIN?',
    a: 'Your CIN is printed on the Certificate of Incorporation, MCA portal company master data, invoices, official letterheads, annual filings, and statutory audit reports.',
  },
  {
    q: 'How many identifiers can I validate at once?',
    a: 'You can paste and validate up to 500 CINs or LLPINs in a single batch. Empty lines are ignored and duplicates are flagged automatically without rejecting the batch.',
  },
  {
    q: 'What does an invalid CIN error mean?',
    a: 'It means at least one segment violates MCA formatting rules—for example, wrong character length (not 21), invalid listing prefix (not L or U), unrecognized state/RoC code, future incorporation year, unknown company type code, or non-numeric registration digits.',
  },
  {
    q: 'What is the difference between Listed (L) and Unlisted (U) companies?',
    a: 'Listed companies (prefix L) have securities listed on a recognized Indian stock exchange. Unlisted companies (prefix U) do not trade publicly on a stock exchange. Note that a company’s listing status can change after incorporation.',
  },
  {
    q: 'Can I validate LLPINs without hyphens or with lowercase letters?',
    a: 'Yes. Inputs like "aaa1234" or "AAB 5678" are normalized to the standard "AAA-1234" format for validation, while your original input is preserved alongside a helpful normalization note.',
  },
  {
    q: 'What happens to my pasted identifiers?',
    a: 'Nothing is sold, logged permanently, or sent to third-party trackers. Recent history is stored only in your browser’s local storage and can be cleared anytime with one click.',
  },
  {
    q: 'Where does the decoded information come from?',
    a: 'All decoded fields are derived strictly from the official MCA CIN and LLPIN format specifications. We never invent or fabricate company names, directors, or active legal statuses.',
  },
];

export function FaqSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section
      id="faq"
      className="no-print border-t border-slate-200/80 bg-white py-16 sm:py-20"
    >
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <p className="text-xs font-semibold tracking-wider text-indigo-600 uppercase">
            Common Questions
          </p>
          <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Frequently asked questions
          </h2>
        </div>

        <div className="mt-10 divide-y divide-slate-200 rounded-2xl border border-slate-200 bg-white">
          {FAQS.map((item, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div key={item.q}>
                <button
                  type="button"
                  onClick={() => setOpenIndex(isOpen ? null : idx)}
                  aria-expanded={isOpen}
                  className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left transition hover:bg-slate-50/70 sm:px-6"
                >
                  <span className="text-sm font-semibold text-slate-900">{item.q}</span>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-slate-400 transition-transform duration-200 ${
                      isOpen ? 'rotate-180 text-indigo-600' : ''
                    }`}
                    aria-hidden="true"
                  />
                </button>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.18 }}
                      className="overflow-hidden"
                    >
                      <p className="px-5 pb-4 text-sm leading-relaxed text-slate-600 sm:px-6">
                        {item.a}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
