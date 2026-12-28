# FileSure — Indian CIN & LLPIN Checker

A production-quality web application for validating Indian **Corporate Identity Numbers (CINs)** and **Limited Liability Partnership Identification Numbers (LLPINs)** in bulk, decoding official MCA structure, diagnosing exact segment-level errors, and exporting compliance-ready reports.

Built for the **FileSure** engineering internship take-home assignment.

---

## Key Features

- **Bulk validation (up to 500 identifiers/batch):** Paste one CIN or LLPIN per line with automatic blank-line removal, whitespace trimming, case normalization, and duplicate detection.
- **Exact segment-level CIN diagnostics:** Validates all **6 official MCA segments** (`1+5+2+4+3+6 = 21` characters) rather than checking length alone.
- **Flexible LLPIN validation:** Supports standard `AAA-1234` format and gracefully normalizes omitted hyphens or whitespace (`aaa1234`, `AAB 5678`) while preserving the original input.
- **Honest accuracy distinction:** Clearly separates *structural format decoding* from *official MCA master-data lookup*. Never fabricates company names, active legal statuses, or directors.
- **Interactive results explorer:** Clickable KPI summary cards, filter tabs (All / Valid / Invalid / Companies / LLPs), debounced search, sorting, desktop Table / Card view switcher, expandable cards, and keyboard-accessible detail modal (`Escape` to close).
- **Exports & sharing:** Copy individual/all decoded results, copy shareable summary, download **CSV**, download **JSON**, or print/save a clean **PDF** report.
- **Interactive CIN Guide & FAQ:** Click any segment of `L17110MH1973PLC019786` to inspect its rules and learn how LLPIN differs.
- **Dual-mode architecture:** Calls the Express + TypeScript + Zod backend API when available (`VITE_API_BASE_URL` or local Vite proxy) and seamlessly falls back to the identical client-side validation engine on static hosts.

---

## Verified MCA Identifier Formats

### 1. CIN (21 characters — 6 segments)

Example: `L17110MH1973PLC019786`

| Segment | Position | Length | Meaning |
| :--- | :--- | :--- | :--- |
| Listing Status | 1 | 1 letter | `L` (Listed) or `U` (Unlisted) |
| Industry Code (NIC) | 2–6 | 5 digits | Primary economic activity classification |
| State / RoC Code | 7–8 | 2 letters | State, UT, or sub-RoC code (e.g., `MH`, `DL`, `KA`, plus legacy `OR`, `TG`, `UR`) |
| Year of Incorporation | 9–12 | 4 digits | Validated from 1857 to the current year |
| Company Type Code | 13–15 | 3 letters | `PTC`, `PLC`, `OPC`, `NPL`, `GOI`, `SGC`, `FTC`, `ULT`, `ULL`, `GAP`, `GAT`, `FLC` |
| Registration Number | 16–21 | 6 digits | Unique RoC sequential serial number (`000001`–`999999`) |

> **Technical note:** Many informal guides mistakenly describe a separate 2-character ROC code segment in addition to the 6 segments above, which would total 23 characters. This implementation adheres to the official 21-character MCA specification (`1 + 5 + 2 + 4 + 3 + 6 = 21`).

### 2. LLPIN (7 characters — `AAA-1234`)

- First 3 characters: Alphabetic chronological series (`A–Z`).
- Separator: Standard hyphen (`-`), optional during input normalization.
- Last 4 characters: Sequential numeric digits (`0001`–`9999`).
- Unlike a CIN, an LLPIN **does not** encode state, year of incorporation, or industry.

---

## Project Structure

```text
CIN-Checker/
├── src/
│   ├── components/
│   │   ├── checker/     # HeroSection, CheckerPanel, LiveFeedbackBar
│   │   ├── layout/      # Navbar, Footer
│   │   ├── results/     # SummaryCards, ResultsToolbar, ResultCard, ResultsTable, DetailModal
│   │   ├── sections/    # HowItWorksSection, CinGuideSection, FaqSection
│   │   └── ui/          # Badge, ToastContainer
│   ├── hooks/           # useLocalHistory, useToast
│   ├── services/        # validationService (API + static fallback)
│   ├── types/           # TypeScript interfaces
│   └── utils/           # cinValidator, llpinValidator, stateCodes, companyTypes, nicCodes, exportHelpers
│       └── __tests__/   # Vitest suite
├── server/
│   └── src/
│       ├── controllers/ # validateController
│       ├── middleware/  # rateLimiter, errorHandler
│       ├── routes/      # /api/health, /api/validate
│       ├── services/    # validationService, mcaEnrichmentService
│       └── validators/  # Zod request schemas
└── vercel.json
```

---

## Local Development

### Frontend
```bash
npm install
npm run dev
```
Runs at `http://localhost:5173`.

### Backend API (optional)
```bash
cd server
npm install
cp .env.example .env
npm run dev
```
Runs at `http://localhost:3001`. The Vite dev server automatically proxies `/api/*` to the backend.

### Run Tests
```bash
npm test
```

### Production Build
```bash
npm run build
npm run server:build
```

---

## API Reference

- `GET /api/health` — Returns service health and whether external MCA enrichment is configured.
- `POST /api/validate` — Body: `{ "input": "L17110MH1973PLC019786\nAAA-1234" }` (validated via Zod, rate-limited to 60 req/min/IP).

### Official Master-Data Enrichment (Optional)
No free, unauthenticated real-time MCA master-data API is publicly available. The backend includes an extensible `mcaEnrichmentService.ts` that activates only when `MCA_API_URL` and `MCA_API_KEY` are configured in `server/.env` (with timeout, in-memory TTL caching, and graceful fallback).

---

## Deployment

- **Frontend (Vercel):** Connect this GitHub repo to Vercel. `vercel.json` is preconfigured (`npm run build` → `dist`). Optionally set `VITE_API_BASE_URL` if deploying the backend separately.
- **Backend (Render):** Create a Node Web Service with Root Directory `server`, Build Command `npm install && npm run build`, Start Command `npm start`, and set `CORS_ORIGIN` to your Vercel URL.
