// HomeLedger views: one function per page. Every page is built from the
// household's own data; every control on it works.

import {
  BUDGETS,
  CATEGORIES,
  GOALS,
  HOUSEHOLD,
  MONTHS,
  categoryById,
  money,
  spentByCategory,
  totalIncome,
  totalSaved,
  totalSpending,
} from "./data.js";
import { barChart, donutChart } from "./charts.js";

function escapeHtml(text) {
  return String(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function progressBar(percent, color) {
  const capped = Math.min(100, Math.max(0, percent));
  return (
    `<div class="progress" role="img" aria-label="${Math.round(percent)} percent">` +
    `<div class="progress-fill" style="width:${capped}%;background:${color || "#0b6e4f"}"></div></div>`
  );
}

function monthSummary(transactions) {
  const income = totalIncome(transactions);
  const spending = totalSpending(transactions);
  const saved = totalSaved(transactions);
  return { income, spending, saved, left: income - spending - saved };
}

export function viewDashboard(state) {
  const { income, spending, saved, left } = monthSummary(state.transactions);
  const spent = spentByCategory(state.transactions);
  const segments = CATEGORIES.map((category) => ({
    label: category.name,
    value: spent[category.id],
    display: money(spent[category.id]),
    color: category.color,
  }));
  const recent = [...state.transactions]
    .sort((a, b) => (a.date < b.date ? 1 : -1))
    .slice(0, 6);
  const recentRows = recent
    .map((entry) => {
      const label = entry.category === "income" ? "Income" : entry.category === "savings" ? "Savings" : categoryById(entry.category).name;
      return `<tr><td>${entry.date}</td><td>${escapeHtml(entry.description)}</td><td>${escapeHtml(label)}</td><td class="num ${entry.amount < 0 ? "spent" : "earned"}">${money(entry.amount)}</td></tr>`;
    })
    .join("");
  const budgetRows = BUDGETS.map((budget) => {
    const category = categoryById(budget.category);
    const target = state.budgets[budget.category] ?? budget.target;
    const used = spent[budget.category];
    const percent = target > 0 ? (used / target) * 100 : 0;
    return (
      `<div class="budget-row"><div class="budget-head"><span>${escapeHtml(category.name)}</span>` +
      `<span>${money(used)} of ${money(target)} · ${Math.round(percent)}%</span></div>` +
      `${progressBar(percent, category.color)}</div>`
    );
  }).join("");
  return (
    `<section class="hero">` +
    `<h1>HomeLedger</h1>` +
    `<p class="hero-sub">${escapeHtml(HOUSEHOLD.name)} · ${escapeHtml(HOUSEHOLD.members)} · ${escapeHtml(HOUSEHOLD.month)}. ` +
    `Every dollar in, every dollar out, and what is left.</p>` +
    `<div class="summary-grid">` +
    `<div class="summary-card"><div class="summary-label">Income</div><div class="summary-value earned">${money(income)}</div><div class="summary-note">3 paydays this month</div></div>` +
    `<div class="summary-card"><div class="summary-label">Spending</div><div class="summary-value spent">${money(spending)}</div><div class="summary-note">7 categories, 25 purchases</div></div>` +
    `<div class="summary-card"><div class="summary-label">Moved to savings</div><div class="summary-value">${money(saved)}</div><div class="summary-note">Emergency fund + holiday</div></div>` +
    `<div class="summary-card"><div class="summary-label">Left over</div><div class="summary-value">${money(left)}</div><div class="summary-note">Unassigned — move it to a goal</div></div>` +
    `</div>` +
    `</section>` +
    `<section class="panel">` +
    `<h2>Where November's spending went</h2>` +
    `${donutChart(segments, { totalLabel: money(spending), totalCaption: "spent in Nov", ariaLabel: "Donut chart of November spending by category" })}` +
    `<p class="source-note">Housing is the biggest slice at ${money(spent.housing)} — rent, paid on the 1st.</p>` +
    `</section>` +
    `<section class="panel">` +
    `<h2>Budgets: November</h2>` +
    `${budgetRows}` +
    `<p><a href="#/budgets">See all budgets and change a target</a></p>` +
    `</section>` +
    `<section class="panel">` +
    `<h2>Latest transactions</h2>` +
    `<table class="data-table"><thead><tr><th>Date</th><th>What</th><th>Category</th><th class="num">Amount</th></tr></thead><tbody>${recentRows}</tbody></table>` +
    `<p><a href="#/transactions">All transactions — add, filter and delete</a></p>` +
    `</section>`
  );
}

export function viewTransactions(state) {
  const filter = state.txFilter || "all";
  const query = (state.txQuery || "").toLowerCase();
  const sort = state.txSort || "newest";
  let listed = state.transactions.filter((entry) => {
    const matchesFilter = filter === "all" || entry.category === filter;
    const matchesQuery = entry.description.toLowerCase().includes(query);
    return matchesFilter && matchesQuery;
  });
  if (sort === "newest") listed = [...listed].sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
  if (sort === "oldest") listed = [...listed].sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
  if (sort === "largest") listed = [...listed].sort((a, b) => Math.abs(b.amount) - Math.abs(a.amount));
  const filterOptions =
    `<option value="all"${filter === "all" ? " selected" : ""}>All categories</option>` +
    `<option value="income"${filter === "income" ? " selected" : ""}>Income</option>` +
    `<option value="savings"${filter === "savings" ? " selected" : ""}>Savings transfers</option>` +
    CATEGORIES.map(
      (category) =>
        `<option value="${category.id}"${filter === category.id ? " selected" : ""}>${escapeHtml(category.name)}</option>`,
    ).join("");
  const categoryOptions =
    CATEGORIES.map((category) => `<option value="${category.id}">${escapeHtml(category.name)}</option>`).join("") +
    `<option value="income">Income</option><option value="savings">Savings transfer</option>`;
  const rows = listed
    .map((entry) => {
      const label = entry.category === "income" ? "Income" : entry.category === "savings" ? "Savings" : categoryById(entry.category).name;
      return (
        `<tr><td>${entry.date}</td><td>${escapeHtml(entry.description)}</td><td>${escapeHtml(label)}</td>` +
        `<td class="num ${entry.amount < 0 ? "spent" : "earned"}">${money(entry.amount)}</td>` +
        `<td><button class="delete-button" data-delete="${entry.id}">Delete</button></td></tr>`
      );
    })
    .join("");
  return (
    `<section class="panel">` +
    `<h1>Transactions</h1>` +
    `<p>${state.transactions.length} transactions in ${escapeHtml(HOUSEHOLD.month)}. ` +
    `Add one below — it counts in the dashboard, budgets and report at once.</p>` +
    `<div class="controls">` +
    `<label>Category <select id="tx-filter">${filterOptions}</select></label>` +
    `<label>Search <input id="tx-search" type="search" placeholder="Type a description" value="${escapeHtml(state.txQuery || "")}"></label>` +
    `<label>Sort <select id="tx-sort">` +
    `<option value="newest"${sort === "newest" ? " selected" : ""}>Newest first</option>` +
    `<option value="oldest"${sort === "oldest" ? " selected" : ""}>Oldest first</option>` +
    `<option value="largest"${sort === "largest" ? " selected" : ""}>Largest amount</option>` +
    `</select></label>` +
    `</div>` +
    `<table class="data-table"><thead><tr><th>Date</th><th>What</th><th>Category</th><th class="num">Amount</th><th></th></tr></thead>` +
    `<tbody>${rows || `<tr><td colspan="5">Nothing matches. Clear the search or pick another category.</td></tr>`}</tbody></table>` +
    `</section>` +
    `<section class="panel">` +
    `<h2>Add a transaction</h2>` +
    `<form id="add-form" class="form-grid">` +
    `<label>Date <input name="date" type="date" value="2026-11-26" required></label>` +
    `<label>What <input name="description" type="text" placeholder="e.g. Groceries — weekly shop" required></label>` +
    `<label>Category <select name="category">${categoryOptions}</select></label>` +
    `<label>Amount ($) <input name="amount" type="number" min="0.01" step="0.01" placeholder="0.00" required></label>` +
    `<p class="form-note">Income is added; anything else is spent. Savings transfers move money to a goal and do not count as spending.</p>` +
    `<button class="button" type="submit">Add transaction</button>` +
    `<p class="form-message" id="add-message" role="status"></p>` +
    `</form>` +
    `</section>`
  );
}

export function viewBudgets(state) {
  const spent = spentByCategory(state.transactions);
  const rows = BUDGETS.map((budget) => {
    const category = categoryById(budget.category);
    const target = state.budgets[budget.category] ?? budget.target;
    const used = spent[budget.category];
    const remaining = target - used;
    const percent = target > 0 ? (used / target) * 100 : 0;
    const status = remaining >= 0 ? `${money(remaining)} left` : `${money(Math.abs(remaining))} over`;
    return (
      `<section class="panel budget-panel">` +
      `<h2>${escapeHtml(category.name)}</h2>` +
      `<p>${money(used)} spent of ${money(target)} target — <b>${status}</b> (${Math.round(percent)}%).</p>` +
      `${progressBar(percent, category.color)}` +
      `<form class="inline-form" data-budget="${budget.category}">` +
      `<label>Monthly target ($) <input type="number" min="0" step="1" value="${target}" required></label>` +
      `<button class="button secondary" type="submit">Save target</button>` +
      `</form>` +
      `</section>`
    );
  }).join("");
  const totalTarget = BUDGETS.reduce((sum, budget) => sum + (state.budgets[budget.category] ?? budget.target), 0);
  const totalSpent = totalSpending(state.transactions);
  return (
    `<section class="panel"><h1>Budgets</h1>` +
    `<p>November targets add up to <b>${money(totalTarget)}</b>; the household has spent <b>${money(totalSpent)}</b> so far. ` +
    `Every category is under its target this month — change a target below and the dashboard updates with it.</p></section>` +
    rows
  );
}

export function viewGoals(state) {
  const cards = GOALS.map((goal) => {
    const saved = state.goals[goal.id] ?? goal.saved;
    const percent = Math.round((saved / goal.target) * 100);
    return (
      `<section class="panel">` +
      `<h2>${escapeHtml(goal.name)}</h2>` +
      `<p>${escapeHtml(goal.note)}</p>` +
      `<p><b>${money(saved)}</b> of ${money(goal.target)} — ${percent}% — ${money(goal.target - saved)} to go.</p>` +
      `${progressBar(percent, "#0b6e4f")}` +
      `<form class="inline-form" data-goal="${goal.id}">` +
      `<label>Add money ($) <input type="number" min="0.01" step="0.01" placeholder="0.00" required></label>` +
      `<button class="button secondary" type="submit">Add to goal</button>` +
      `</form>` +
      `</section>`
    );
  }).join("");
  const totalSavedNow = GOALS.reduce((sum, goal) => sum + (state.goals[goal.id] ?? goal.saved), 0);
  return (
    `<section class="panel"><h1>Savings goals</h1>` +
    `<p><b>${money(totalSavedNow)}</b> saved across ${GOALS.length} goals. Adding money here moves it into the goal — ` +
    `it does not change November's spending, which is already counted.</p></section>` +
    cards
  );
}

export function viewReport(state) {
  const { income, spending, saved, left } = monthSummary(state.transactions);
  const spent = spentByCategory(state.transactions);
  const incomeRows = [
    { label: MONTHS[0].month, value: MONTHS[0].income, display: money(MONTHS[0].income), color: "#0b6e4f" },
    { label: MONTHS[1].month, value: MONTHS[1].income, display: money(MONTHS[1].income), color: "#0b6e4f" },
    { label: "Nov 2026", value: income, display: money(income), color: "#0b6e4f" },
  ];
  const spendingRows = [
    { label: MONTHS[0].month, value: MONTHS[0].spending, display: money(MONTHS[0].spending), color: "#c96a1b" },
    { label: MONTHS[1].month, value: MONTHS[1].spending, display: money(MONTHS[1].spending), color: "#c96a1b" },
    { label: "Nov 2026", value: spending, display: money(spending), color: "#c96a1b" },
  ];
  const biggest = CATEGORIES.map((category) => ({ name: category.name, spent: spent[category.id] })).sort((a, b) => b.spent - a.spent)[0];
  const savingsRate = Math.round(((saved + left) / income) * 100);
  const closest = CATEGORIES.map((category) => {
    const target = state.budgets[category.id] ?? BUDGETS.find((entry) => entry.category === category.id).target;
    return { name: category.name, percent: target > 0 ? Math.round((spent[category.id] / target) * 100) : 0 };
  }).sort((a, b) => b.percent - a.percent)[0];
  const closestLine = closest.percent > 100
    ? `One category is over its target: ${closest.name} at ${closest.percent}% of target.`
    : `Every category finished under its November target — the closest was ${closest.name} at ${closest.percent}% of target.`;
  const categoryRows = CATEGORIES.map((category) => {
    const target = state.budgets[category.id] ?? BUDGETS.find((entry) => entry.category === category.id).target;
    return `<tr><td>${escapeHtml(category.name)}</td><td class="num">${money(spent[category.id])}</td><td class="num">${money(target)}</td><td class="num">${money(target - spent[category.id])}</td></tr>`;
  }).join("");
  return (
    `<section class="panel"><h1>November report</h1>` +
    `<p>Income <b>${money(income)}</b> · spending <b>${money(spending)}</b> · moved to savings <b>${money(saved)}</b> · left over <b>${money(left)}</b>.</p>` +
    `<ul class="insight-list">` +
    `<li><b>${escapeHtml(biggest.name)}</b> is the biggest spending category at ${money(biggest.spent)}.</li>` +
    `<li>${closestLine}</li>` +
    `<li>Savings rate: <b>${savingsRate}%</b> of income was saved or left over (${money(saved + left)} of ${money(income)}).</li>` +
    `<li>Spending fell from ${money(MONTHS[1].spending)} in October to ${money(spending)} in November, while income rose slightly.</li>` +
    `</ul>` +
    `<p><button class="button secondary" id="download-csv">Download transactions as CSV</button></p>` +
    `</section>` +
    `<section class="panel"><h2>Income by month</h2>` +
    `${barChart(incomeRows, { ariaLabel: "Bar chart of household income, September to November 2026" })}</section>` +
    `<section class="panel"><h2>Spending by month</h2>` +
    `${barChart(spendingRows, { ariaLabel: "Bar chart of household spending, September to November 2026" })}</section>` +
    `<section class="panel"><h2>Spending vs budget, by category</h2>` +
    `<table class="data-table"><thead><tr><th>Category</th><th class="num">Spent</th><th class="num">Target</th><th class="num">Left</th></tr></thead><tbody>${categoryRows}</tbody></table>` +
    `<p class="source-note">September and October totals are the household's own records; November is the full transaction list on this site.</p></section>`
  );
}

export function viewAbout() {
  return (
    `<section class="panel"><h1>How HomeLedger works</h1>` +
    `<p>HomeLedger is a household budget site for one family — the Riveras, two adults and two children — ` +
    `and their November 2026 money. It is a sample household with a complete month of figures, so every tool here works on real numbers.</p>` +
    `<h2>What you can do</h2>` +
    `<ul class="feature-list">` +
    `<li><a href="#/">Dashboard</a> — income, spending, savings and what is left, at a glance.</li>` +
    `<li><a href="#/transactions">Transactions</a> — the full list, filterable and searchable; add one and it counts everywhere at once, or delete one.</li>` +
    `<li><a href="#/budgets">Budgets</a> — a monthly target per category, with progress and what is left; change any target.</li>` +
    `<li><a href="#/goals">Savings goals</a> — three goals with progress; add money to any of them.</li>` +
    `<li><a href="#/report">Report</a> — the month in numbers, three months of income and spending, and a CSV download of every transaction.</li>` +
    `</ul>` +
    `<h2>Your changes stay on your device</h2>` +
    `<p>Transactions you add, targets you change and money you add to a goal are saved in your browser (local storage), ` +
    `so they are still there when you come back. Nothing is sent anywhere: this site makes no network requests at all.</p>` +
    `<p><button class="button secondary" id="reset-sample">Reset to the sample month</button> ` +
    `This clears your changes and brings back the original November figures.</p>` +
    `<p><a href="#/">Back to the dashboard</a></p>` +
    `</section>`
  );
}
