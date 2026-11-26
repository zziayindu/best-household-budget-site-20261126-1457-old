// HomeLedger boot and routing: one page, six hash routes, no framework.
//
// Routes: #/dashboard #/transactions #/budgets #/goals #/reports #/about.
// Every route re-renders from the live state, then wires its own controls.
// All clicks and submits are handled here, in one place, by delegation.

import { loadState, saveState, resetState, addTransaction, deleteTransaction, setBudgetTarget, addToGoal, money } from './store.js';
import { VIEWS, renderTxnList } from './views.js';

const ROUTES = ['dashboard', 'transactions', 'budgets', 'goals', 'reports', 'about'];

let state = loadState();
let filters = { category: 'all', query: '', sort: 'newest' };

const viewEl = document.getElementById('view');
const navEl = document.getElementById('nav');

function routeFromHash() {
  const name = (window.location.hash || '#/dashboard').replace(/^#\/?/, '');
  return ROUTES.includes(name) ? name : 'dashboard';
}

function render() {
  const route = routeFromHash();
  const renderFn = VIEWS[route];
  viewEl.innerHTML = route === 'transactions'
    ? renderFn(state, filters)
    : renderFn(state);
  for (const link of navEl.querySelectorAll('a')) {
    link.classList.toggle('active', link.getAttribute('href') === '#/' + route);
  }
  window.scrollTo(0, 0);
}

// The transaction list refreshes without touching the filter controls,
// so typing in Search never loses focus or the cursor.
function refreshTxnList() {
  const list = document.getElementById('txn-list');
  if (list) list.innerHTML = renderTxnList(state, filters);
}

function readFilters() {
  const category = document.getElementById('f-category');
  const query = document.getElementById('f-query');
  const sort = document.getElementById('f-sort');
  if (category) filters.category = category.value;
  if (query) filters.query = query.value;
  if (sort) filters.sort = sort.value;
}

function csvText() {
  const lines = ['Date,Description,Category,Type,Amount'];
  const rows = [...state.transactions].sort((a, b) => (a.date < b.date ? -1 : 1));
  for (const t of rows) {
    const desc = '"' + t.desc.replace(/"/g, '""') + '"';
    lines.push([t.date, desc, t.category, t.kind, t.amount.toFixed(2)].join(','));
  }
  return lines.join('\n') + '\n';
}

function downloadCsv() {
  const blob = new Blob([csvText()], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'homeledger-november-2026.csv';
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

viewEl.addEventListener('input', (event) => {
  const target = event.target;
  if (target.id === 'f-category' || target.id === 'f-query' || target.id === 'f-sort') {
    readFilters();
    refreshTxnList();
  }
});

viewEl.addEventListener('click', (event) => {
  const target = event.target;
  if (target.id === 'csv-download') {
    downloadCsv();
    return;
  }
  if (target.id === 'restore-sample') {
    state = resetState();
    render();
    return;
  }
  const deleteButton = target.closest('[data-delete]');
  if (deleteButton) {
    if (deleteTransaction(state, deleteButton.getAttribute('data-delete'))) render();
  }
});

viewEl.addEventListener('submit', (event) => {
  event.preventDefault();
  const form = event.target;
  if (form.id === 'add-form') {
    const data = new FormData(form);
    const kind = data.get('kind');
    let category = data.get('category');
    if (kind === 'income') category = 'Income';
    if (kind === 'savings') category = 'Savings';
    const note = document.getElementById('add-note');
    if (kind === 'expense' && (category === 'Income' || category === 'Savings')) {
      if (note) note.textContent = 'Pick one of the 7 spending categories for an expense.';
      return;
    }
    const added = addTransaction(state, {
      date: data.get('date'),
      desc: data.get('desc'),
      kind,
      category,
      amount: data.get('amount'),
    });
    if (added) {
      form.reset();
      const dateInput = form.querySelector('[name="date"]');
      if (dateInput) dateInput.value = '2026-11-26';
      if (note) note.textContent = 'Added ' + added.desc + ' — ' + money(added.amount) + '.';
      render();
    } else if (note) {
      note.textContent = 'Fill in every field with an amount above $0.';
    }
    return;
  }
  const budgetForm = form.closest('[data-budget]');
  if (budgetForm) {
    const category = budgetForm.getAttribute('data-budget');
    if (setBudgetTarget(state, category, new FormData(form).get('target'))) render();
    return;
  }
  const goalForm = form.closest('[data-goal]');
  if (goalForm) {
    const name = goalForm.getAttribute('data-goal');
    if (addToGoal(state, name, new FormData(form).get('amount'))) render();
  }
});

window.addEventListener('hashchange', render);
saveState(state);
render();
