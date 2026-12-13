# MARKETPULSE

India-first Market Entry Strategy & Intelligence Platform built with Next.js, TypeScript, Tailwind CSS, and Recharts. Evaluates geographic expansion opportunities through structured opportunity setup, TAM/SAM/SOM sizing, 8-dimension Indian city scoring, competitor positioning, deterministic unit economics, scenario stress testing, and executive report generation.

## Architecture

- **Frontend & Navigation (`app/page.tsx`, `components/Shell.tsx`)**: 11-module workspace (`Overview`, `Opportunity Setup`, `Market Sizing`, `City Intelligence`, `Competitor Intelligence`, `Financial Feasibility`, `Scenario Analysis`, `Strategy Recommendation`, `Reports`, `Data Sources`, `Settings`) with multi-case persistence.
- **Deterministic Calculation Engines (`lib/engine.ts`)**: Pure TypeScript engines for TAM/SAM/SOM estimation, 8-dimension weighted city scoring with weight-sum validation, order-level contribution and break-even analysis, and multi-strategy stress testing.
- **India Data Adapters & Import (`lib/adapters.ts`, `app/api/sources/live/route.ts`, `components/DataSourcesView.tsx`)**: Connects to World Bank India WDI indicators, supports Open Government Data (`data.gov.in`) API keys, and validates CSV, Excel (`.xlsx`), and PDF uploads with explicit provenance labels (`VERIFIED`, `USER INPUT`, `ASSUMPTION`, `CALCULATED`, `UNVERIFIED`, `STALE`).
- **Database Schema (`supabase/migrations/001_initial_schema.sql`)**: Relational PostgreSQL schema with row-level security for users, cases, city metrics, scores, competitors, scenarios, evidence records, and reports.

## Local Setup & Verification

```bash
npm install
npm test
npm run build
npm run dev

Open `http://localhost:3000` in your browser.