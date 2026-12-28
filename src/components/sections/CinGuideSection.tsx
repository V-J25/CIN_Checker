import { useState } from 'react';
import { motion } from 'framer-motion';

interface Segment {
  id: string;
  chars: string;
  position: string;
  length: string;
  label: string;
  summary: string;
  details: string;
  chipClass: string;
  activeClass: string;
}

const CIN_SEGMENTS: Segment[] = [
  {
    id: 'listing',
    chars: 'L',
    position: 'Position 1',
    length: '1 letter',
    label: 'Listing Status',
    summary: 'Indicates whether the company is listed or unlisted on a recognized stock exchange.',
    details: 'Allowed values: "L" for Listed, "U" for Unlisted. Reflects status assigned by MCA; always confirm live exchange listing via official records.',
    chipClass: 'bg-indigo-50 text-indigo-800 border-indigo-200',
    activeClass: 'ring-2 ring-indigo-500 bg-indigo-600 text-white border-indigo-600',
  },
  {
    id: 'industry',
    chars: '17110',
    position: 'Positions 2–6',
    length: '5 digits',
    label: 'Industry Code (NIC)',
    summary: '5-digit National Industrial Classification (NIC) code representing the primary business activity.',
    details: 'Example: 17110 relates to textile manufacturing under NIC-2004. MCA records span both NIC-2004 and NIC-2008 depending on incorporation era.',
    chipClass: 'bg-slate-100 text-slate-800 border-slate-200',
    activeClass: 'ring-2 ring-slate-800 bg-slate-900 text-white border-slate-900',
  },
  {
    id: 'state',
    chars: 'MH',
    position: 'Positions 7–8',
    length: '2 letters',
    label: 'State / RoC Code',
    summary: 'Two-letter code for the Indian state, UT, or sub-ROC jurisdiction where the company was registered.',
    details: 'Examples: MH (Maharashtra), DL (Delhi), KA (Karnataka), GJ (Gujarat), TN (Tamil Nadu). Also recognizes legacy codes like OR → OD, TG → TS, UR → UT.',
    chipClass: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    activeClass: 'ring-2 ring-emerald-500 bg-emerald-600 text-white border-emerald-600',
  },
  {
    id: 'year',
    chars: '1973',
    position: 'Positions 9–12',
    length: '4 digits',
    label: 'Incorporation Year',
    summary: 'Four-digit calendar year in which the company was officially incorporated.',
    details: 'Validated between 1857 (early Indian Companies Act) and the current calendar year. Future years are flagged as invalid.',
    chipClass: 'bg-sky-50 text-sky-800 border-sky-200',
    activeClass: 'ring-2 ring-sky-500 bg-sky-600 text-white border-sky-600',
  },
  {
    id: 'type',
    chars: 'PLC',
    position: 'Positions 13–15',
    length: '3 letters',
    label: 'Company Type / Ownership',
    summary: 'Three-letter classification defining the company’s legal structure or ownership category.',
    details: 'Common codes: PTC (Private Ltd), PLC (Public Ltd), OPC (One Person Co.), NPL (Section 8 Non-Profit), GOI (Central Govt.), SGC (State Govt.), FTC (Foreign Subsidiary).',
    chipClass: 'bg-violet-50 text-violet-800 border-violet-200',
    activeClass: 'ring-2 ring-violet-500 bg-violet-600 text-white border-violet-600',
  },
  {
    id: 'regno',
    chars: '019786',
    position: 'Positions 16–21',
    length: '6 digits',
    label: 'RoC Registration Number',
    summary: 'Unique 6-digit sequential serial number assigned by the Registrar of Companies.',
    details: 'Zero-padded to 6 digits (e.g., 019786). Must be numeric and cannot be 000000. Together with the earlier segments, this gives 1+5+2+4+3+6 = 21 characters.',
    chipClass: 'bg-amber-50 text-amber-900 border-amber-200',
    activeClass: 'ring-2 ring-amber-500 bg-amber-600 text-white border-amber-600',
  },
];

export function CinGuideSection() {
  const [selectedId, setSelectedId] = useState<string>('listing');
  const active = CIN_SEGMENTS.find((s) => s.id === selectedId) ?? CIN_SEGMENTS[0];

  return (
    <section
      id="cin-guide"
      className="no-print border-t border-slate-200/80 bg-[#f8fafc] py-16 sm:py-20"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold tracking-wider text-indigo-600 uppercase">
            Reference Guide
          </p>
          <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            How to read a 21-character CIN
          </h2>
          <p className="mt-2.5 text-sm text-slate-600 sm:text-base">
            Click any segment below to understand what each part of an Indian Corporate Identity
            Number encodes.
          </p>
        </div>

        {/* Interactive segment visualizer */}
        <div className="mt-10 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8">
          <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-2.5">
            {CIN_SEGMENTS.map((seg) => {
              const isSelected = seg.id === active.id;
              return (
                <button
                  key={seg.id}
                  type="button"
                  onClick={() => setSelectedId(seg.id)}
                  className={`flex flex-col items-center rounded-xl border px-3 py-2.5 transition sm:px-4 sm:py-3 ${
                    isSelected ? seg.activeClass : `${seg.chipClass} hover:opacity-90`
                  }`}
                  aria-pressed={isSelected}
                >
                  <span className="font-mono-id text-lg font-bold tracking-wider sm:text-2xl">
                    {seg.chars}
                  </span>
                  <span
                    className={`mt-1 text-[10px] font-semibold uppercase tracking-wide ${
                      isSelected ? 'text-white/90' : 'opacity-75'
                    }`}
                  >
                    {seg.label}
                  </span>
                </button>
              );
            })}
          </div>

          <p className="mt-4 text-center text-xs text-slate-400">
            Total length: 1 + 5 + 2 + 4 + 3 + 6 = <strong className="text-slate-600">21 characters</strong>{' '}
            (6 official MCA segments)
          </p>

          {/* Active segment explanation card */}
          <motion.div
            key={active.id}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.18 }}
            className="mt-6 rounded-xl border border-slate-200 bg-slate-50/70 p-5"
          >
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono-id rounded-md bg-white px-2 py-0.5 text-sm font-bold text-slate-900 ring-1 ring-slate-200">
                {active.chars}
              </span>
              <h3 className="text-base font-semibold text-slate-900">{active.label}</h3>
              <span className="rounded-full bg-white px-2.5 py-0.5 text-xs font-medium text-slate-600 ring-1 ring-slate-200">
                {active.position} &middot; {active.length}
              </span>
            </div>
            <p className="mt-2.5 text-sm font-medium text-slate-800">{active.summary}</p>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{active.details}</p>
          </motion.div>
        </div>

        {/* LLPIN comparison card */}
        <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-7">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
            <div className="max-w-xl">
              <h3 className="text-base font-bold text-slate-900">
                How is an LLPIN different from a CIN?
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                A Limited Liability Partnership Identification Number (LLPIN) is a{' '}
                <strong className="text-slate-900">7-character alphanumeric code</strong> formatted
                as <code className="font-mono-id rounded bg-slate-100 px-1.5 py-0.5 text-xs font-semibold text-slate-800">AAA-1234</code>{' '}
                (3 uppercase letters + hyphen + 4 digits). Unlike a CIN, an LLPIN is purely
                sequential and does <strong>not</strong> encode state, year of incorporation, or
                industry.
              </p>
            </div>
            <div className="flex shrink-0 items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-5 py-3">
              <div className="text-center">
                <div className="font-mono-id text-xl font-bold text-indigo-700">AAA</div>
                <div className="text-[10px] font-medium text-slate-500">3-letter series</div>
              </div>
              <span className="font-mono-id text-xl font-bold text-slate-400">-</span>
              <div className="text-center">
                <div className="font-mono-id text-xl font-bold text-slate-800">1234</div>
                <div className="text-[10px] font-medium text-slate-500">4-digit sequence</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
