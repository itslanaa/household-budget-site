# RumahKu — Household Budget Planner

[![Make.fun bounty](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/c/best-household-budget-site-20261126-1457)
[![Rank](https://make.fun/badge/best-household-budget-site-20261126-1457/itslanaa/household-budget-site/rank.svg)](https://make.fun/c/best-household-budget-site-20261126-1457)
[![Reward](https://make.fun/badge/best-household-budget-site-20261126-1457/itslanaa/household-budget-site/reward.svg)](https://make.fun/c/best-household-budget-site-20261126-1457)

RumahKu helps an Indonesian household keep its money tidy: income, spending,
monthly budgets per category, savings goals, and reports — all computed live
in the browser from the household's own transactions. No account, no network
requests, no framework. Data lives in the browser's localStorage.

## The example household

A family of four in Bekasi, November 2026: Andi earns Rp9.500.000, Sari earns
Rp3.000.000, and together they spend Rp10.649.000 across 28 dated
transactions, save Rp1.500.000, and keep Rp351.000 unallocated. Category
shares follow BPS Susenas March 2026 (food 49.8% of per-capita spending;
housing and household facilities Rp424.251, 25.6%) — the example family's food
and shopping share is 49% of its spending, in line with that data.

## Pages

- **Dashboard** — income vs spending, savings this month, leftover after
  saving, spending per category, and the latest transactions.
- **Transaksi** — the full November ledger. Add, edit, or delete a
  transaction, or filter by category; every total and chart updates.
- **Anggaran** — a monthly budget for each of 8 categories with a progress
  bar. Change a budget and press Simpan; the progress updates at once.
- **Tabungan** — three savings goals (emergency fund, family holiday, motor
  down payment) with progress, plus a form to add money or a new goal.
- **Laporan** — a June–November trend chart, category shares, the 50/30/20
  split against its targets, and the five biggest expenses.
- **Panduan** — the 50/30/20 rule applied to this family's real numbers,
  the emergency-fund target, and five monthly habits, with the BPS source
  and year named.

## Run it

```sh
node serve.ts
```

Then open <http://localhost:8080> in a browser, desktop or phone size.
`serve.ts` serves `app/` only; the site itself is static files under `app/`
and works with any static server.

## Layout

- `main.ts` — the entry program: copies `app/` and `screenshots/` to the
  output directory and writes `dossier.json` with the kit's dossier library.
- `app/index.html` — the shell: header, navigation, and the page container.
- `app/style.css` — the whole design: cream paper, deep teal, warm amber.
- `app/data.js` — the example household: categories, budgets, transactions,
  savings goals, monthly trend, and the BPS note.
- `app/budget.js` — state, totals, and edits: load, save, add, edit,
  delete, budgets, and goals.
- `app/charts.js` — the SVG charts: category bars, donut, trend, and
  50/30/20 split bars, all drawn from the computed numbers.
- `app/router.js` — the hash router and the six pages.
- `vendor/makefun-frontend.ts` — the kit's dossier library, unchanged.
- `screenshots/` — four real renders of the running site.
- `shots.json` — which route and viewport each screenshot shows.
