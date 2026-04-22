# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

**DP-İzleme** is a TypeScript/React SPA for Destek Patent A.Ş. to manage trademark ("Marka") monitoring cases with risk assessment, expert review queues, and approval workflows. The UI is entirely in Turkish.

The root-level `docs.json` is an **OpenAPI 3.1.0 specification** for the real "Destekpatent IP Platform API" backend. The app is connected to this real backend via `src/api/`; `src/data/markaData.ts` is legacy mock data that is no longer used.

## Commands

All commands run from `dp-monitoring/`:

```bash
npm run dev        # Start dev server at http://localhost:3000 (HMR enabled)
npm run build      # TypeScript check + Vite production bundle → dist/
npm run typecheck  # Type-check without emitting files
npm run lint       # ESLint (flat config)
npm run preview    # Preview production build locally
```

No test framework is configured.

## Architecture

### Routing (`src/App.tsx`)
React Router v7 with two route guard types:
- `ProtectedRoute` — redirects unauthenticated users to `/giris`
- `GuestRoute` — redirects authenticated users away from `/giris`

| Path | Component | Purpose |
|------|-----------|---------|
| `/giris` | LoginPage | Login form |
| `/anasayfa` | HomePage | Landing with product nav cards |
| `/marka/izleme` | MarkaPage | Trademark table (MantineReactTable, server-side) |
| `/marka/dashboard` | MarkaDashboardPage | Analytics — 11 stat cards + 6 pivot tables |
| `/marka/:id` | MarkaDetayPage | Contract + subscription detail |
| `/marka/uzman-inceleme` | ExpertQueue | Expert review queue, 5 match-type tabs |
| `/marka/onaylananlar` | OnaylananlarPage | Confirmed similarity matches |
| `/marka/bisk-onay` | BiskOnayPage | BISK internal approval queue |
| `/marka/musteriler` | CustomersPage | Customer/firm table |
| `/marka/sozlesmeler` | SozlesmelerPage | Monitoring contracts table |

### Authentication (`src/utils/auth.ts`)
Session-storage-based auth. Hardcoded demo credentials: `admin@admin.com` / `021320`. Remember-me stores credentials to `localStorage` under key `dp_remember`. Session clears on browser close.

### API Layer (`src/api/`)
Fetch-based HTTP client with typed endpoint modules. Base URL is `/api/v1`, proxied by Vite dev server to `https://marka-izleme.destekpatent.local`.

- **`client.ts`** — generic `get`, `post`, `patch`, `del`, `postForm` helpers; `ApiError` class
- **`customers.ts`** — CRUD for customer/firm records
- **`trademarks.ts`** — CRUD for trademarks + conflict listings
- **`bulletins.ts`** — bulletins, applications, annotations, logo URLs
- **`similarity.ts`** — text/logo/semantic/class search; expert & BISK review actions; confirmed matches
- **`monitoring.ts`** — monitoring contracts, subscriptions, gazette alerts, portfolio
- **`reporting.ts`** — overview stats, bulletin analytics, Nice-class/country/gazette pivot data
- **`core.ts`** — branch list
- **`gazette.ts`** — gazette listings

All types live in `src/api/types/`. Paginated responses share the shape `{ items, count, page, page_size, pages, next, previous }`.

### Global State (`src/context/BulletinContext.tsx`)
Only one piece of global state: the selected bulletin. `BulletinContext` stores the list of bulletins fetched from `bulletinsApi.list()` and the currently selected `bulletin_id`. It auto-fetches on first mount and caches to localStorage with a daily 8 AM expiry (see `src/utils/bulletinCache.ts`). Every API call that is bulletin-scoped uses the ID from this context.

### UI Stack
- **Mantine 6** — all components (custom theme: primary `#2A2459` dark navy, font Figtree)
- **Mantine React Table** (TanStack Table wrapper) — trademark and customer tables
- **Tabler Icons** — iconography
- **Day.js** — date handling
- **jsPDF** — PDF report generation (`src/utils/reportPdf.ts`)

Layout constants: Header = 68px fixed top, Footer = 42px fixed bottom, LeftSidebar = 220px fixed left.

### Key Files
| File | Role |
|------|------|
| `src/App.tsx` | Route definitions & auth guards |
| `src/api/client.ts` | HTTP client — all API calls flow through here |
| `src/context/BulletinContext.tsx` | Global bulletin selection state |
| `src/components/LeftSidebar.tsx` | Primary navigation + logout |
| `src/components/Header.tsx` | Top bar with bulletin selector dropdown |
| `src/pages/ExpertQueue.tsx` | Most complex page — expert review with 5 tabs, 3 filters, pagination |
| `src/pages/MarkaDashboardPage.tsx` | Analytics — calls 8 reporting endpoints in parallel |
| `src/data/markaData.ts` | **Unused legacy mock data** — do not add to or rely on |
| `docs.json` | OpenAPI 3.1.0 spec for the real backend API (repo root) |

### Cross-Page Navigation Patterns
Pages pass context via query params rather than global state:
- CustomersPage action buttons append `?customer_id=X` when navigating to MarkaPage, ExpertQueue, OnaylananlarPage
- MarkaPage supports `?customer_id=X` to pre-filter trademarks
- ExpertQueue uses `useSearchParams` for status filter persistence in the URL

## TypeScript Config
- Strict mode enabled, target ES2020, JSX `react-jsx`, moduleResolution `bundler`
- `tsconfig.node.json` covers `vite.config.ts` only (ES2022 target)

## Specialized Agents (`.claude/agents/`)
- **senior-developer** — implements features end-to-end in React 19 / TS strict / Mantine 6; follows project patterns, rejects over-engineering
- **senior-architect** — designs system-level decisions, evaluates trade-offs, plans refactors with parallel-change approach
- **qa-engineer** — builds manual test scenarios, regression maps, and (when requested) Vitest/RTL/Playwright test setup
- **code-reviewer** — reviews diffs for TS, React 19, Mantine 6, performance, a11y, security, readability — with severity flags
- **security-officer** — audits for OWASP Top 10, auth/session hygiene, client-side storage, KVKK/GDPR, npm vulnerabilities
- **ui-ux-designer** — guides UI/UX decisions: user flows, forms, Turkish microcopy, Mantine patterns, WCAG 2.1 AA
