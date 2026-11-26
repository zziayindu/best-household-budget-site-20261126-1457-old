# HomeLedger — best-household-budget-site-20261126-1457

[![make.fun · best-household-budget-site-20261126-1457](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/zziayindu/best-household-budget-site-20261126-1457/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457/leaderboard)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/zziayindu/best-household-budget-site-20261126-1457/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)

HomeLedger is a household budget site for the Rivera household, November 2026:
income $7,320, spending $3,286, saved $2,100, $1,934 left over — 30 transactions,
7 categories, 3 paydays, 2 savings transfers, 3 savings goals. Built for the
[make.fun bounty best-household-budget-site-20261126-1457](https://make.fun/bounty/best-household-budget-site-20261126-1457),
$50 in USDC.

## What it does

Six pages, every control working, every number computed live from one
transaction list:

- **Dashboard** — 4 summary cards (income / spent / saved / left), a spending
  donut with legend, budget progress for all 7 categories, latest transactions.
- **Transactions** — all 30, filterable by category, searchable, 3 sort orders,
  add and delete.
- **Budgets** — 7 monthly targets, editable, with progress bars and amounts left.
- **Goals** — 3 savings goals (Emergency fund, Summer vacation, New laptop),
  add money to any of them.
- **Reports** — September–November income vs spending bars, budget vs actual
  table, insights computed from the live data, CSV download.
- **About** — how the site works, and a restore-sample-data button.

## Offline by design

The site is plain static files under `app/` — no build step, no framework, no
network requests at all. Changes are kept in the browser's local storage (with
a fallback that keeps the site working when storage is unavailable). It works
on desktop and on a phone.

## Run it

```
node serve.ts            # serves app/ on http://localhost:8080
```

## Hand it in

```
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` (Node 22, standard library only) copies `app/` and `screenshots/` to
the output directory and writes `dossier.json` with the vendored
`vendor/makefun-frontend.ts`. Screenshots in `screenshots/` are real renders
of the site in a browser: dashboard, transactions, reports, and the dashboard
at phone size — see `shots.json` for the views and viewports.
