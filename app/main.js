// HomeLedger boot: hash router, page rendering, state and control wiring.
// The household's money lives here in memory and is saved to local storage
// (with an in-memory fallback), so changes survive a reload but nothing is
// ever sent anywhere. The hash only names the page.

import {
  BUDGETS,
  GOALS,
  TRANSACTIONS,
  money,
} from "./data.js";
import {
  viewAbout,
  viewBudgets,
  viewDashboard,
  viewGoals,
  viewReport,
  viewTransactions,
} from "./views.js";

const app = document.getElementById("app");
const STORE_KEY = "homeledger-v1";

function defaultState() {
  const budgets = {};
  for (const entry of BUDGETS) budgets[entry.category] = entry.target;
  const goals = {};
  for (const entry of GOALS) goals[entry.id] = entry.saved;
  return {
    transactions: TRANSACTIONS.map((entry) => ({ ...entry })),
    budgets,
    goals,
    txFilter: "all",
    txQuery: "",
    txSort: "newest",
  };
}

function loadState() {
  const fresh = defaultState();
  try {
    const raw = window.localStorage.getItem(STORE_KEY);
    if (!raw) return fresh;
    const saved = JSON.parse(raw);
    if (Array.isArray(saved.transactions) && saved.transactions.length > 0) {
      fresh.transactions = saved.transactions;
    }
    if (saved.budgets) fresh.budgets = { ...fresh.budgets, ...saved.budgets };
    if (saved.goals) fresh.goals = { ...fresh.goals, ...saved.goals };
  } catch {
    // Storage unavailable or corrupt: keep the sample month in memory.
  }
  return fresh;
}

function saveState() {
  try {
    window.localStorage.setItem(
      STORE_KEY,
      JSON.stringify({
        transactions: state.transactions,
        budgets: state.budgets,
        goals: state.goals,
      }),
    );
  } catch {
    // No storage: the site still works for this visit.
  }
}

const state = loadState();

function route() {
  const hash = window.location.hash || "#/";
  const parts = hash.slice(1).split("/").filter((part) => part.length > 0);
  if (parts.length === 0) return "home";
  if (parts[0] === "transactions") return "transactions";
  if (parts[0] === "budgets") return "budgets";
  if (parts[0] === "goals") return "goals";
  if (parts[0] === "report") return "report";
  if (parts[0] === "about") return "about";
  return "home";
}

function titleFor(page) {
  if (page === "transactions") return "Transactions · HomeLedger";
  if (page === "budgets") return "Budgets · HomeLedger";
  if (page === "goals") return "Savings goals · HomeLedger";
  if (page === "report") return "November report · HomeLedger";
  if (page === "about") return "How HomeLedger works · HomeLedger";
  return "HomeLedger — Household Budget Planner";
}

function render() {
  const page = route();
  let html = "";
  if (page === "home") html = viewDashboard(state);
  else if (page === "transactions") html = viewTransactions(state);
  else if (page === "budgets") html = viewBudgets(state);
  else if (page === "goals") html = viewGoals(state);
  else if (page === "report") html = viewReport(state);
  else if (page === "about") html = viewAbout();
  app.innerHTML = html;
  document.title = titleFor(page);
  wireControls(page);
  window.scrollTo(0, 0);
}

function downloadCsv() {
  const header = "date,description,category,amount_usd";
  const lines = state.transactions.map((entry) => {
    const description = `"${entry.description.replace(/"/g, '""')}"`;
    return `${entry.date},${description},${entry.category},${entry.amount}`;
  });
  const blob = new Blob([[header, ...lines].join("\n")], { type: "text/csv" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "homeledger-november-2026.csv";
  link.click();
  URL.revokeObjectURL(url);
}

function wireControls(page) {
  if (page === "transactions") {
    const filter = document.getElementById("tx-filter");
    const search = document.getElementById("tx-search");
    const sort = document.getElementById("tx-sort");
    if (filter) filter.addEventListener("change", () => { state.txFilter = filter.value; render(); });
    if (sort) sort.addEventListener("change", () => { state.txSort = sort.value; render(); });
    if (search) {
      search.addEventListener("input", () => {
        state.txQuery = search.value;
        render();
        const again = document.getElementById("tx-search");
        if (again) { again.focus(); again.setSelectionRange(again.value.length, again.value.length); }
      });
    }
    document.querySelectorAll("[data-delete]").forEach((button) => {
      button.addEventListener("click", () => {
        state.transactions = state.transactions.filter((entry) => entry.id !== button.dataset.delete);
        saveState();
        render();
      });
    });
    const form = document.getElementById("add-form");
    if (form) {
      form.addEventListener("submit", (event) => {
        event.preventDefault();
        const data = new FormData(form);
        const amount = Number(data.get("amount"));
        const message = document.getElementById("add-message");
        if (!amount || amount <= 0) {
          message.textContent = "Enter an amount above $0.";
          return;
        }
        const category = String(data.get("category"));
        const signed = category === "income" ? amount : -amount;
        state.transactions.push({
          id: "u" + Date.now().toString(36),
          date: String(data.get("date")),
          description: String(data.get("description")).trim(),
          category,
          amount: signed,
        });
        saveState();
        message.textContent = `Added ${String(data.get("description")).trim()} (${money(signed)}).`;
        render();
      });
    }
  }
  if (page === "budgets") {
    document.querySelectorAll("[data-budget]").forEach((form) => {
      form.addEventListener("submit", (event) => {
        event.preventDefault();
        const input = form.querySelector("input");
        const value = Number(input.value);
        if (Number.isFinite(value) && value >= 0) {
          state.budgets[form.dataset.budget] = value;
          saveState();
          render();
        }
      });
    });
  }
  if (page === "goals") {
    document.querySelectorAll("[data-goal]").forEach((form) => {
      form.addEventListener("submit", (event) => {
        event.preventDefault();
        const input = form.querySelector("input");
        const value = Number(input.value);
        if (value > 0) {
          state.goals[form.dataset.goal] = (state.goals[form.dataset.goal] || 0) + value;
          saveState();
          render();
        }
      });
    });
  }
  if (page === "report") {
    const button = document.getElementById("download-csv");
    if (button) button.addEventListener("click", downloadCsv);
  }
  if (page === "about") {
    const button = document.getElementById("reset-sample");
    if (button) {
      button.addEventListener("click", () => {
        try { window.localStorage.removeItem(STORE_KEY); } catch { /* no storage */ }
        const fresh = defaultState();
        state.transactions = fresh.transactions;
        state.budgets = fresh.budgets;
        state.goals = fresh.goals;
        window.location.hash = "#/";
        render();
      });
    }
  }
}

window.addEventListener("hashchange", render);
render();
