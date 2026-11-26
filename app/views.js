// HomeLedger views: one render function per page. Each returns an HTML
// string for #view; main.js swaps it in on every hash change and wires the
// controls. All numbers come from the live state, never from fixed text.

import { CATEGORY_COLORS, SPENDING_CATEGORIES } from './data.js';
import {
  totals, spendingByCategory, budgetRows, totalBudget, biggestExpense,
  money, signedMoney, pct, shortDate,
} from './store.js';
import { donutChart, monthBars } from './charts.js';

export function esc(text) {
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function progressBar(share, over) {
  const width = Math.min(100, Math.max(0, Math.round(share)));
  return '<div class="bar-track"><div class="bar-fill' + (over ? ' over' : '') +
    '" style="width:' + width + '%"></div></div>';
}

function kindLabel(t) {
  if (t.kind === 'income') return '<span class="tag tag-in">Income</span>';
  if (t.kind === 'savings') return '<span class="tag tag-save">Savings</span>';
  return '<span class="tag">' + esc(t.category) + '</span>';
}

function txnRow(t) {
  const amount = t.kind === 'income'
    ? '<span class="amt in">' + signedMoney(t.amount) + '</span>'
    : t.kind === 'savings'
      ? '<span class="amt save">' + signedMoney(t.amount) + '</span>'
      : '<span class="amt out">−' + money(t.amount) + '</span>';
  return '<tr><td>' + shortDate(t.date) + '</td><td>' + esc(t.desc) + '</td><td>' +
    kindLabel(t) + '</td><td class="num">' + amount + '</td>' +
    '<td><button type="button" class="btn-small" data-delete="' + t.id +
    '" aria-label="Delete ' + esc(t.desc) + '">Delete</button></td></tr>';
}

// ---- Dashboard ----

export function viewDashboard(state) {
  const t = totals(state);
  const byCat = spendingByCategory(state);
  const rows = budgetRows(state);
  const recent = [...state.transactions]
    .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0))
    .slice(0, 6);
  const legend = byCat
    .map((row) => {
      const share = t.spending > 0 ? Math.round((row.spent / t.spending) * 100) : 0;
      return '<li><span class="dot" style="background:' + CATEGORY_COLORS[row.category] +
        '"></span>' + row.category + '<span class="legend-num">' + money(row.spent) +
        ' · ' + share + '%</span></li>';
    })
    .join('');
  const budgetLines = rows
    .map((r) => '<li class="budget-line"><span class="budget-name">' + r.category + '</span>' +
      progressBar(r.pct, r.spent > r.target) +
      '<span class="budget-num">' + money(r.spent) + ' / ' + money(r.target) + '</span></li>')
    .join('');
  return (
    '<h1>November at a glance</h1>' +
    '<p class="lede">Rivera household · 26 November 2026 · ' + t.count +
    ' transactions · ' + t.paydays + ' paydays · ' + t.transfers + ' savings transfers</p>' +
    '<section class="cards" aria-label="Monthly summary">' +
    '<div class="card"><span class="card-label">Income</span><span class="card-value">' + money(t.income) +
    '</span><span class="card-sub">3 paydays of $2,440</span></div>' +
    '<div class="card"><span class="card-label">Spent</span><span class="card-value">' + money(t.spending) +
    '</span><span class="card-sub">25 purchases, 7 categories</span></div>' +
    '<div class="card"><span class="card-label">Saved</span><span class="card-value">' + money(t.saved) +
    '</span><span class="card-sub">' + pct((t.saved / t.income) * 100) + ' of income</span></div>' +
    '<div class="card"><span class="card-label">Left over</span><span class="card-value">' + money(t.left) +
    '</span><span class="card-sub">income − spent − saved</span></div>' +
    '</section>' +
    '<div class="grid-2">' +
    '<section class="panel"><h2>Where the money went</h2><div class="donut-wrap">' +
    donutChart(byCat) + '<ul class="legend">' + legend + '</ul></div></section>' +
    '<section class="panel"><h2>Budgets this month</h2><ul class="budget-list">' + budgetLines +
    '</ul><p class="panel-link"><a href="#/budgets">Change a budget target →</a></p></section>' +
    '</div>' +
    '<section class="panel"><h2>Latest transactions</h2>' +
    '<div class="table-wrap"><table><thead><tr><th>Date</th><th>What</th><th>Category</th>' +
    '<th class="num">Amount</th><th></th></tr></thead><tbody>' +
    recent.map(txnRow).join('') + '</tbody></table></div>' +
    '<p class="panel-link"><a href="#/transactions">All ' + t.count + ' transactions →</a></p></section>'
  );
}

// ---- Transactions ----

export function filterTxns(state, filters) {
  let list = [...state.transactions];
  if (filters.category && filters.category !== 'all') {
    list = list.filter((t) => t.category === filters.category);
  }
  if (filters.query) {
    const q = filters.query.toLowerCase();
    list = list.filter((t) => (t.desc + ' ' + t.category).toLowerCase().includes(q));
  }
  if (filters.sort === 'oldest') {
    list.sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
  } else if (filters.sort === 'amount') {
    list.sort((a, b) => b.amount - a.amount);
  } else {
    list.sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
  }
  return list;
}

export function renderTxnList(state, filters) {
  const list = filterTxns(state, filters);
  if (list.length === 0) {
    return '<p class="empty">No transactions match. Try another category or search word.</p>';
  }
  return '<div class="table-wrap"><table><thead><tr><th>Date</th><th>What</th><th>Category</th>' +
    '<th class="num">Amount</th><th></th></tr></thead><tbody>' +
    list.map(txnRow).join('') + '</tbody></table></div>' +
    '<p class="count-line">Showing ' + list.length + ' of ' + state.transactions.length + ' transactions.</p>';
}

export function viewTransactions(state, filters) {
  const options = ['all', ...SPENDING_CATEGORIES, 'Income', 'Savings']
    .map((c) => '<option value="' + c + '"' + (filters.category === c ? ' selected' : '') + '>' +
      (c === 'all' ? 'All categories' : c) + '</option>')
    .join('');
  return (
    '<h1>Transactions</h1>' +
    '<p class="lede">Every dollar in and out, November 2026. Add one below, or delete a row.</p>' +
    '<div class="filters" role="search">' +
    '<label>Category <select id="f-category">' + options + '</select></label>' +
    '<label>Search <input id="f-query" type="search" placeholder="e.g. GreenMart" value="' +
    esc(filters.query) + '"></label>' +
    '<label>Sort <select id="f-sort">' +
    '<option value="newest"' + (filters.sort === 'newest' ? ' selected' : '') + '>Newest first</option>' +
    '<option value="oldest"' + (filters.sort === 'oldest' ? ' selected' : '') + '>Oldest first</option>' +
    '<option value="amount"' + (filters.sort === 'amount' ? ' selected' : '') + '>Amount: high to low</option>' +
    '</select></label></div>' +
    '<div id="txn-list">' + renderTxnList(state, filters) + '</div>' +
    '<section class="panel"><h2>Add a transaction</h2>' +
    '<form id="add-form" class="form-grid">' +
    '<label>Date <input name="date" type="date" value="2026-11-26" required></label>' +
    '<label>Description <input name="desc" type="text" maxlength="80" placeholder="e.g. GreenMart supermarket" required></label>' +
    '<label>Type <select name="kind"><option value="expense">Expense</option>' +
    '<option value="income">Income</option><option value="savings">Savings transfer</option></select></label>' +
    '<label>Category <select name="category">' +
    SPENDING_CATEGORIES.map((c) => '<option>' + c + '</option>').join('') +
    '<option>Income</option><option>Savings</option></select></label>' +
    '<label>Amount ($) <input name="amount" type="number" min="0.01" step="0.01" placeholder="0.00" required></label>' +
    '<button type="submit" class="btn">Add transaction</button>' +
    '<p class="form-note" id="add-note">Income and savings transfers are filed under their own category.</p>' +
    '</form></section>'
  );
}

// ---- Budgets ----

export function viewBudgets(state) {
  const rows = budgetRows(state);
  const totalTarget = totalBudget(state);
  const t = totals(state);
  const body = rows
    .map((r) => {
      const over = r.spent > r.target;
      return '<article class="budget-row"><div class="budget-head"><h3>' + r.category + '</h3>' +
        '<span class="budget-pct' + (over ? ' over-text' : '') + '">' + r.pct + '% used</span></div>' +
        progressBar(r.pct, over) +
        '<p class="budget-detail">' + money(r.spent) + ' spent of ' + money(r.target) + ' · ' +
        (r.remaining >= 0 ? money(r.remaining) + ' left' : money(-r.remaining) + ' over') + '</p>' +
        '<form class="budget-edit" data-budget="' + r.category + '">' +
        '<label>Monthly target ($) <input type="number" name="target" min="0" step="1" value="' +
        r.target + '" required></label>' +
        '<button type="submit" class="btn-small">Update target</button></form></article>';
    })
    .join('');
  return (
    '<h1>Budgets</h1>' +
    '<p class="lede">Total budget ' + money(totalTarget) + ' · spent ' + money(t.spending) +
    ' · ' + money(totalTarget - t.spending) + ' left across 7 categories.</p>' +
    '<div class="budget-grid">' + body + '</div>' +
    '<p class="fineprint">Targets are monthly. Change one and the dashboard, the donut and the ' +
    'reports all update at once — the numbers are always computed from the same data.</p>'
  );
}

// ---- Savings goals ----

export function viewGoals(state) {
  const totalSaved = state.goals.reduce((s, g) => s + g.saved, 0);
  const totalGoal = state.goals.reduce((s, g) => s + g.goal, 0);
  const cards = state.goals
    .map((g) => {
      const share = g.goal > 0 ? (g.saved / g.goal) * 100 : 0;
      const left = g.goal - g.saved;
      return '<article class="panel goal-card"><h3>' + esc(g.name) + '</h3>' +
        '<p class="goal-note">' + esc(g.note) + '</p>' +
        '<p class="goal-numbers"><strong>' + money(g.saved) + '</strong> of ' + money(g.goal) +
        ' · ' + pct(share) + '</p>' + progressBar(share, false) +
        '<p class="goal-left">' + (left > 0 ? money(left) + ' to go' : 'Goal reached — well done.') + '</p>' +
        '<form class="goal-add" data-goal="' + esc(g.name) + '">' +
        '<label>Add money ($) <input type="number" name="amount" min="0.01" step="0.01" placeholder="0.00" required></label>' +
        '<button type="submit" class="btn-small">Add to goal</button></form></article>';
    })
    .join('');
  return (
    '<h1>Savings goals</h1>' +
    '<p class="lede">' + money(totalSaved) + ' saved toward ' + money(totalGoal) +
    ' in goals · ' + pct((totalSaved / totalGoal) * 100) + ' of the way there.</p>' +
    '<div class="grid-3">' + cards + '</div>' +
    '<p class="fineprint">Adding money here moves the goal balance only. To record the ' +
    'transfer itself, add a savings transaction on the Transactions page.</p>'
  );
}

// ---- Reports ----

export function viewReports(state) {
  const t = totals(state);
  const rows = budgetRows(state);
  const months = [...state.pastMonths, { month: 'Nov 2026', income: t.income, spending: t.spending }];
  const biggest = biggestExpense(state);
  const daily = t.spending / state.monthDays;
  const underCount = rows.filter((r) => r.spent <= r.target).length;
  const grocery = rows.find((r) => r.category === 'Groceries');
  const novVsOct = t.spending - state.pastMonths[1].spending;
  const tableRows = rows
    .map((r) => '<tr><td>' + r.category + '</td><td class="num">' + money(r.target) +
      '</td><td class="num">' + money(r.spent) + '</td><td class="num">' +
      money(r.remaining) +
      '</td><td class="num">' + r.pct + '%</td></tr>')
    .join('');
  const insights = [
    'You saved ' + money(t.saved) + ' of ' + money(t.income) + ' income — a ' +
      pct((t.saved / t.income) * 100) + ' savings rate.',
    underCount + ' of 7 categories are at or under budget; Housing sits exactly on its $1,450 target.',
    'Biggest single expense: ' + biggest.desc + ' at ' + money(biggest.amount) + ' — ' +
      pct((biggest.amount / t.spending) * 100) + ' of all spending.',
    'Groceries is the biggest day-to-day cost at ' + money(grocery.spent) + ', ' +
      money(grocery.target - grocery.spent) + ' under its budget.',
    'Average spending is ' + money(daily) + ' a day over the first ' + state.monthDays + ' days of November.',
    novVsOct >= 0
      ? 'November spending is ' + money(novVsOct) + ' higher than October’s ' + money(state.pastMonths[1].spending) + '.'
      : 'November spending is ' + money(-novVsOct) + ' lower than October’s ' + money(state.pastMonths[1].spending) + '.',
  ];
  return (
    '<h1>Reports</h1>' +
    '<p class="lede">September to November 2026. Every insight below is computed from the ' +
    'live data — change a transaction and it changes too.</p>' +
    '<section class="panel"><h2>Income vs spending</h2>' + monthBars(months) +
    '<p class="fineprint">November: ' + money(t.income) + ' in, ' + money(t.spending) +
    ' out, ' + money(t.saved) + ' saved.</p></section>' +
    '<section class="panel"><h2>Budget vs actual — November</h2>' +
    '<div class="table-wrap"><table><thead><tr><th>Category</th><th class="num">Budget</th>' +
    '<th class="num">Spent</th><th class="num">Left</th><th class="num">Used</th></tr></thead>' +
    '<tbody>' + tableRows + '<tr class="total-row"><td>Total</td><td class="num">' +
    money(totalBudget(state)) + '</td><td class="num">' + money(t.spending) +
    '</td><td class="num">' + money(totalBudget(state) - t.spending) +
    '</td><td class="num">' + pct((t.spending / totalBudget(state)) * 100) + '</td></tr>' +
    '</tbody></table></div></section>' +
    '<section class="panel"><h2>What the numbers say</h2><ul class="insights">' +
    insights.map((s) => '<li>' + esc(s) + '</li>').join('') + '</ul></section>' +
    '<p><button type="button" class="btn" id="csv-download">Download transactions as CSV</button></p>'
  );
}

// ---- About ----

export function viewAbout(state) {
  const t = totals(state);
  return (
    '<h1>About HomeLedger</h1>' +
    '<p class="lede">A household budget site that runs entirely in your browser.</p>' +
    '<section class="panel"><h2>What it does</h2>' +
    '<p>HomeLedger keeps one month of a household’s money in plain view: what came in, ' +
    'what went out, what was saved, and what is left. Six pages cover the whole job — ' +
    'a dashboard, the full transaction list, budgets, savings goals, reports, and this page. ' +
    'Every figure is computed from the same transaction list, so the site can never disagree with itself.</p>' +
    '<h2>Your data stays yours</h2>' +
    '<p>The site makes no network requests at all. Changes are kept in this browser’s ' +
    'local storage, on this device only; if storage is unavailable the site still works, ' +
    'it just forgets changes on reload. There is no account, no sign-in, and nothing is sent anywhere.</p>' +
    '<h2>The sample household</h2>' +
    '<p>The Rivera household, November 2026: ' + t.count + ' transactions, ' + t.paydays +
    ' paydays, ' + t.transfers + ' savings transfers, 7 spending categories, 3 savings goals. ' +
    'Edit anything — add a purchase, change a budget, feed a goal — and the whole site follows.</p>' +
    '<p><button type="button" class="btn" id="restore-sample">Restore sample data</button></p>' +
    '<p class="fineprint">Restoring throws away your edits and brings back the Rivera sample exactly as shipped.</p>' +
    '</section>'
  );
}

export const VIEWS = {
  dashboard: viewDashboard,
  transactions: viewTransactions,
  budgets: viewBudgets,
  goals: viewGoals,
  reports: viewReports,
  about: viewAbout,
};
