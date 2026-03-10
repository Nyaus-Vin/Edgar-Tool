# EDGAR XBRL Financial Explorer

A browser-based tool for pulling structured financial data for any US public company directly from the SEC's EDGAR XBRL API.

## Features

- **Income Statement, Balance Sheet, Cash Flow** — collapsible tables going back to 2005
- **Annual & Quarterly toggle** — switches between 10-K and 10-Q data
- **XBRL concept tags** — every line item shows the exact concept it maps to
- **Remainder rows** — flags where sub-items don't sum to the reported total
- **Raw XBRL tab** — all concepts filed by the company, searchable and filterable
- **AI Analysis** — Claude-generated trend summary across the full time series
- **No API keys needed** — direct from `data.sec.gov`

## Stack

- `index.html` — single-file frontend, no build step
- `api/sec-proxy.js` — Vercel serverless function (CORS proxy for SEC EDGAR)
- `api/claude-analysis.js` — Vercel serverless function (Claude API, keeps key server-side)

## Deploy to Vercel

### 1. Install Vercel CLI (optional)

```bash
npm i -g vercel
```

### 2. Clone / download this project

```bash
git init
git add .
git commit -m "init"
```

### 3. Deploy

```bash
vercel
```

Or connect via [vercel.com](https://vercel.com) → Import Git Repository.

### 4. Set environment variable

In Vercel dashboard → Project → Settings → Environment Variables:

```
ANTHROPIC_API_KEY = sk-ant-...
```

The AI Analysis tab requires this. All other tabs work without it.

## Data Sources

- **Ticker lookup**: `https://www.sec.gov/files/company_tickers.json`
- **XBRL facts**: `https://data.sec.gov/api/xbrl/companyfacts/CIK{cik}.json`

Both endpoints are public, free, and require no authentication. The SEC asks that requests include a `User-Agent` header with contact info — handled in `api/sec-proxy.js`.

## Local Development

```bash
npm i -g vercel
vercel dev
```

This runs the serverless functions locally. Visit `http://localhost:3000`.

## XBRL Template Coverage

The template covers ~45 standardized concepts across:
- Income Statement (revenue, gross profit, EBIT, net income, EPS, shares)
- Balance Sheet (current/non-current assets, liabilities, equity)
- Cash Flow (operating, investing, financing, computed FCF)

The Raw XBRL tab exposes every concept the company filed — typically 200–800+ for large-cap companies.

## Remainder Rows

When a "Total" row's sub-items don't sum to the total (e.g., because the company uses non-standard sub-concepts or has items our template doesn't cover), a `⚑ Unallocated Remainder` row appears. This ensures nothing silently disappears and lets you trace discrepancies back to the raw XBRL data.
