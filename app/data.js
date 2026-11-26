// HomeLedger data: the Rivera household's November 2026 money.
// This is a sample household (two adults, two children) with a full month
// of real-looking figures, so every tool on the site has something true
// to work with. Amounts are US dollars; expenses are negative.

export const HOUSEHOLD = {
  name: "The Rivera household",
  members: "Two adults, two children",
  month: "November 2026",
  currency: "USD",
};

export const CATEGORIES = [
  { id: "housing", name: "Housing", color: "#1f4e79" },
  { id: "food", name: "Food & groceries", color: "#0b6e4f" },
  { id: "transport", name: "Transport", color: "#2e7fa8" },
  { id: "utilities", name: "Utilities", color: "#7a5a1f" },
  { id: "health", name: "Health", color: "#8e3b46" },
  { id: "kids", name: "Kids & school", color: "#5b4a8a" },
  { id: "fun", name: "Fun & dining out", color: "#c96a1b" },
];

export const BUDGETS = [
  { category: "housing", target: 1450 },
  { category: "food", target: 950 },
  { category: "transport", target: 280 },
  { category: "utilities", target: 250 },
  { category: "health", target: 220 },
  { category: "kids", target: 150 },
  { category: "fun", target: 200 },
];

export const GOALS = [
  { id: "emergency", name: "Emergency fund", target: 12000, saved: 8400, note: "Six months of essentials, for a bad month." },
  { id: "holiday", name: "Summer holiday", target: 2500, saved: 1750, note: "A week by the sea next July." },
  { id: "laptop", name: "New laptop", target: 1400, saved: 620, note: "Replaces the one that dies on video calls." },
];

export const MONTHS = [
  { month: "Sep 2026", income: 7180, spending: 3412 },
  { month: "Oct 2026", income: 7260, spending: 3590 },
  { month: "Nov 2026", income: 7320, spending: 3286 },
];

export const TRANSACTIONS = [
  { id: "t01", date: "2026-11-01", description: "Salary — Maya Rivera", category: "income", amount: 3800 },
  { id: "t02", date: "2026-11-01", description: "Rent", category: "housing", amount: -1450 },
  { id: "t03", date: "2026-11-02", description: "Groceries — weekly shop", category: "food", amount: -168 },
  { id: "t04", date: "2026-11-03", description: "Bus passes (2)", category: "transport", amount: -96 },
  { id: "t05", date: "2026-11-04", description: "Electricity bill", category: "utilities", amount: -86 },
  { id: "t06", date: "2026-11-05", description: "Pharmacy", category: "health", amount: -34 },
  { id: "t07", date: "2026-11-06", description: "Dinner out", category: "fun", amount: -58 },
  { id: "t08", date: "2026-11-08", description: "Groceries — weekly shop", category: "food", amount: -142 },
  { id: "t09", date: "2026-11-09", description: "Fuel", category: "transport", amount: -52 },
  { id: "t10", date: "2026-11-10", description: "Internet", category: "utilities", amount: -65 },
  { id: "t11", date: "2026-11-11", description: "School supplies", category: "kids", amount: -47 },
  { id: "t12", date: "2026-11-12", description: "Gym membership", category: "health", amount: -45 },
  { id: "t13", date: "2026-11-13", description: "Groceries — weekly shop", category: "food", amount: -155 },
  { id: "t14", date: "2026-11-14", description: "Movie night", category: "fun", amount: -38 },
  { id: "t15", date: "2026-11-15", description: "Salary — Daniel Rivera", category: "income", amount: 3100 },
  { id: "t16", date: "2026-11-15", description: "Water bill", category: "utilities", amount: -42 },
  { id: "t17", date: "2026-11-16", description: "Fuel", category: "transport", amount: -48 },
  { id: "t18", date: "2026-11-17", description: "Dentist check-up", category: "health", amount: -120 },
  { id: "t19", date: "2026-11-18", description: "Takeaway", category: "food", amount: -36 },
  { id: "t20", date: "2026-11-19", description: "Groceries — weekly shop", category: "food", amount: -161 },
  { id: "t21", date: "2026-11-20", description: "Freelance design — Maya Rivera", category: "income", amount: 420 },
  { id: "t22", date: "2026-11-20", description: "Streaming services", category: "fun", amount: -28 },
  { id: "t23", date: "2026-11-21", description: "Kids' football kit", category: "kids", amount: -64 },
  { id: "t24", date: "2026-11-22", description: "Phone top-up", category: "utilities", amount: -35 },
  { id: "t25", date: "2026-11-23", description: "Groceries — weekly shop", category: "food", amount: -149 },
  { id: "t26", date: "2026-11-24", description: "Fuel", category: "transport", amount: -51 },
  { id: "t27", date: "2026-11-25", description: "Birthday gift", category: "fun", amount: -42 },
  { id: "t28", date: "2026-11-26", description: "Groceries — top-up shop", category: "food", amount: -74 },
  { id: "t29", date: "2026-11-02", description: "To emergency fund", category: "savings", amount: -1500 },
  { id: "t30", date: "2026-11-16", description: "To summer holiday fund", category: "savings", amount: -600 },
];

export function categoryById(id) {
  return CATEGORIES.find((entry) => entry.id === id) || null;
}

export function money(amount) {
  const sign = amount < 0 ? "−$" : "$";
  return sign + Math.abs(amount).toLocaleString("en-US");
}

export function totalIncome(transactions) {
  return transactions.filter((entry) => entry.amount > 0).reduce((sum, entry) => sum + entry.amount, 0);
}

export function totalSpending(transactions) {
  return transactions
    .filter((entry) => entry.amount < 0 && entry.category !== "savings")
    .reduce((sum, entry) => sum + Math.abs(entry.amount), 0);
}

export function totalSaved(transactions) {
  return transactions
    .filter((entry) => entry.category === "savings")
    .reduce((sum, entry) => sum + Math.abs(entry.amount), 0);
}

export function spentByCategory(transactions) {
  const spent = {};
  for (const category of CATEGORIES) spent[category.id] = 0;
  for (const entry of transactions) {
    if (entry.amount < 0 && spent[entry.category] !== undefined) {
      spent[entry.category] += Math.abs(entry.amount);
    }
  }
  return spent;
}
