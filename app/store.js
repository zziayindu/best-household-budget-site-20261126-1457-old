// HomeLedger store: the household's live data, kept in memory and, when the
// browser allows it, in localStorage. Nothing here touches the network.
// If storage is unavailable (private mode, quota, disabled cookies) every
// function still works — the data simply does not survive a reload.

import { SAMPLE, SPENDING_CATEGORIES } from './data.js';

const STORAGE_KEY = 'homeledger-v1';

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

function looksLikeState(value) {
  return (
    value &&
    Array.isArray(value.transactions) &&
    value.transactions.length > 0 &&
    Array.isArray(value.budgets) &&
    Array.isArray(value.goals)
  );
}

// Load the saved state, or a fresh copy of the sample when there is none
// (or the saved copy is damaged). Storage errors are swallowed on purpose.
export function loadState() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (looksLikeState(parsed)) return parsed;
    }
  } catch (error) {
    // Storage unreadable: fall through to the sample.
  }
  return clone(SAMPLE);
}

export function saveState(state) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch (error) {
    return false;
  }
}

export function resetState() {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch (error) {
    // Nothing to remove, or removal refused: the fresh copy still works.
  }
  return clone(SAMPLE);
}

// ---- derived numbers: every total is computed from the live state ----

export function totals(state) {
  let income = 0;
  let spending = 0;
  let saved = 0;
  for (const t of state.transactions) {
    if (t.kind === 'income') income += t.amount;
    else if (t.kind === 'expense') spending += t.amount;
    else if (t.kind === 'savings') saved += t.amount;
  }
  return {
    income,
    spending,
    saved,
    left: income - spending - saved,
    count: state.transactions.length,
    paydays: state.transactions.filter((t) => t.kind === 'income').length,
    transfers: state.transactions.filter((t) => t.kind === 'savings').length,
  };
}

// Spending per category, in the display order of data.js.
export function spendingByCategory(state) {
  const sums = {};
  for (const c of SPENDING_CATEGORIES) sums[c] = 0;
  for (const t of state.transactions) {
    if (t.kind === 'expense' && t.category in sums) sums[t.category] += t.amount;
  }
  return SPENDING_CATEGORIES.map((category) => ({ category, spent: sums[category] }));
}

// Budget rows: target, spent, remaining, and share of the target used.
export function budgetRows(state) {
  const spent = spendingByCategory(state);
  const byCategory = {};
  for (const row of spent) byCategory[row.category] = row.spent;
  return state.budgets.map((b) => {
    const used = byCategory[b.category] ?? 0;
    return {
      category: b.category,
      target: b.target,
      spent: used,
      remaining: b.target - used,
      pct: b.target > 0 ? Math.round((used / b.target) * 100) : 0,
    };
  });
}

export function totalBudget(state) {
  return state.budgets.reduce((sum, b) => sum + b.target, 0);
}

export function biggestExpense(state) {
  let best = null;
  for (const t of state.transactions) {
    if (t.kind === 'expense' && (!best || t.amount > best.amount)) best = t;
  }
  return best;
}

// ---- mutations: each one saves, so a reload keeps the change ----

export function addTransaction(state, fields) {
  const amount = Math.round(Number(fields.amount) * 100) / 100;
  if (!fields.desc || !fields.date || !(amount > 0)) return null;
  const txn = {
    id: 'u' + Date.now().toString(36),
    date: fields.date,
    desc: fields.desc.trim().slice(0, 80),
    category: fields.category,
    kind: fields.kind,
    amount,
  };
  state.transactions.push(txn);
  saveState(state);
  return txn;
}

export function deleteTransaction(state, id) {
  const before = state.transactions.length;
  state.transactions = state.transactions.filter((t) => t.id !== id);
  if (state.transactions.length !== before) saveState(state);
  return state.transactions.length !== before;
}

export function setBudgetTarget(state, category, target) {
  const value = Math.max(0, Math.round(Number(target) || 0));
  const row = state.budgets.find((b) => b.category === category);
  if (!row) return false;
  row.target = value;
  saveState(state);
  return true;
}

export function addToGoal(state, name, amount) {
  const value = Math.round(Number(amount) * 100) / 100;
  if (!(value > 0)) return false;
  const goal = state.goals.find((g) => g.name === name);
  if (!goal) return false;
  goal.saved = Math.round((goal.saved + value) * 100) / 100;
  saveState(state);
  return true;
}

// ---- formatting helpers ----

export function money(n) {
  const sign = n < 0 ? '−' : '';
  return sign + '$' + Math.abs(Math.round(n)).toLocaleString('en-US');
}

export function signedMoney(n) {
  if (n > 0) return '+$' + Math.round(n).toLocaleString('en-US');
  if (n < 0) return '−$' + Math.round(-n).toLocaleString('en-US');
  return '$0';
}

export function pct(n) {
  return Math.round(n) + '%';
}

export function shortDate(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  const names = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return names[m - 1] + ' ' + d;
}
