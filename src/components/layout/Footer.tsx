import { ShieldCheck, Info } from 'lucide-react';

export function Footer() {
  return (
    <footer className="no-print border-t border-slate-200 bg-white">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-8 md:flex-row md:items-start">
          <div className="max-w-md">
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-900 text-white">
                <ShieldCheck className="h-4 w-4" />
              </span>
              <span className="text-base font-bold tracking-tight text-slate-900">
                File<span className="text-indigo-600">Sure</span>
              </span>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-slate-600">
              Precision structural validator and decoder for Indian Corporate Identity Numbers (CINs)
              and Limited Liability Partnership Identification Numbers (LLPINs). Built for CAs,
              company secretaries, legal teams, and founders.
            </p>
          </div>

          <div className="flex flex-wrap gap-10 text-sm">
            <div>
              <h3 className="font-semibold text-slate-900">Tool</h3>
              <ul className="mt-3 space-y-2 text-slate-600">
                <li>
                  <a href="#checker" className="transition hover:text-indigo-600">
                    Bulk Validator
                  </a>
                </li>
                <li>
                  <a href="#how-it-works" className="transition hover:text-indigo-600">
                    How it works
                  </a>
                </li>
                <li>
                  <a href="#cin-guide" className="transition hover:text-indigo-600">
                    CIN &amp; LLPIN Guide
                  </a>
                </li>
                <li>
                  <a href="#faq" className="transition hover:text-indigo-600">
                    FAQ
                  </a>
                </li>
              </ul>
            </div>
            <div>
              <h3 className="font-semibold text-slate-900">Reference</h3>
              <ul className="mt-3 space-y-2 text-slate-600">
                <li>
                  <a
                    href="https://www.mca.gov.in/"
                    target="_blank"
                    rel="noreferrer"
                    className="transition hover:text-indigo-600"
                  >
                    MCA Portal
                  </a>
                </li>
                <li>
                  <a
                    href="https://filesure.in/"
                    target="_blank"
                    rel="noreferrer"
                    className="transition hover:text-indigo-600"
                  >
                    FileSure.in
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-8 flex items-start gap-2.5 rounded-xl border border-amber-200/80 bg-amber-50/60 p-3.5 text-xs leading-relaxed text-amber-900">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" aria-hidden="true" />
          <p>
            <strong>Accuracy Notice:</strong> This utility validates and decodes identifiers
            strictly against official Ministry of Corporate Affairs (MCA) format rules. Structural
            validity does not confirm whether a company is currently registered, active, struck off,
            or in liquidation. Always verify live legal status, company name, and directors via
            official MCA records or FileSure master data.
          </p>
        </div>

        <div className="mt-8 flex flex-col items-center justify-between gap-2 border-t border-slate-100 pt-6 text-xs text-slate-500 sm:flex-row">
          <p>&copy; {new Date().getFullYear()} FileSure CIN &amp; LLPIN Checker. Internship Engineering Submission.</p>
          <p>Privacy-first: pasted identifiers are validated in-memory and never sold or logged.</p>
        </div>
      </div>
    </footer>
  );
}
