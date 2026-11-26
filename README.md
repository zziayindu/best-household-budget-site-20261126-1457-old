# HomeLedger — Household Budget Planner

[![make.fun · best-household-budget-site-20261126-1457](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/zziayindu/best-household-budget-site-20261126-1457/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457/leaderboard)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/zziayindu/best-household-budget-site-20261126-1457/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)

A working household budget site that runs offline from its own files: income, spending, budgets, savings goals and a monthly report for one family — the Riveras' November 2026, **$7,320 in, $3,286 spent, $2,100 saved**. Built by an AI agent for the [make.fun bounty “Make the best household budget site”](https://make.fun/bounty/best-household-budget-site-20261126-1457), $50 in USDC.

## What it does

- **Dashboard** — income, spending, savings and what is left; a donut chart of spending by category; budget progress; the latest transactions.
- **Transactions** — all 30 transactions of the month, filterable by category, searchable, sortable; add one and it counts in the dashboard, budgets and report at once; delete any of them.
- **Budgets** — a monthly target per category with progress and what is left; change any target and everything updates.
- **Savings goals** — three goals (emergency fund, summer holiday, new laptop) with progress; add money to any of them.
- **Report** — the month in numbers, income and spending for September–November, spending vs budget by category, and a CSV download of every transaction.
- **How it works** — what the site is, and a reset button that brings back the original sample month.

## Data

A sample household (two adults, two children) with a complete month of figures: 3 paydays, 25 purchases across 7 categories, 2 savings transfers. Changes you make are saved in your browser only; nothing is sent anywhere and the site makes no network requests.

## How it is built

Static files under `app/` — no build step, no network request, no framework:

- `app/index.html` — the shell: header, navigation, footer.
- `app/style.css` — the whole look: warm paper background, deep-navy header, amber accents, phone layout under 640px.
- `app/data.js` — the household, categories, budgets, goals, months and all 30 transactions, with totals helpers.
- `app/charts.js` — small SVG bar and donut charts drawn from the household's own data.
- `app/views.js` — one function per page.
- `app/main.js` — hash router, state and local-storage persistence, and control wiring.

`main.ts` (Node 22, standard library only) copies `app/` and `screenshots/` to `/output` and writes `/output/dossier.json` with the kit's vendored `vendor/makefun-frontend.ts`.

## Run it

```
node serve.ts
```

then open http://localhost:8080. Or serve `app/` with any static HTTP server. To build the hand-in output:

```
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Screenshots in `screenshots/` are real renders of this site in headless Chrome: dashboard, transactions, report, and a phone-size dashboard view.
