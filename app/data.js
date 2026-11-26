// HomeLedger sample data: the Rivera household, November 2026.
//
// Every figure below is the sample the site ships with. The numbers tie out:
//   income   3 paydays x $2,440            = $7,320
//   spending 25 purchases in 7 categories  = $3,286
//   saved    2 transfers x $1,050          = $2,100
//   left     7,320 - 3,286 - 2,100         = $1,934
// 30 transactions in all. The site recomputes every total from this list, so
// editing, adding or deleting a transaction moves every number on every page.

export const SAMPLE = {
  household: 'Rivera household',
  month: 'November 2026',
  monthDays: 26,

  // Monthly budget targets, one per spending category.
  budgets: [
    { category: 'Housing', target: 1450 },
    { category: 'Groceries', target: 650 },
    { category: 'Transport', target: 220 },
    { category: 'Utilities', target: 280 },
    { category: 'Dining', target: 300 },
    { category: 'Health', target: 150 },
    { category: 'Shopping', target: 400 },
  ],

  // Savings goals. `saved` is the balance on 26 November; the two November
  // transfers below are already inside these balances.
  goals: [
    { name: 'Emergency fund', goal: 6000, saved: 3850, note: 'Six months of essentials, kept in a separate account.' },
    { name: 'Summer vacation', goal: 2400, saved: 1650, note: 'Two weeks by the coast in July 2027.' },
    { name: 'New laptop', goal: 1200, saved: 420, note: 'Replacing the 2019 machine before school starts.' },
  ],

  // Earlier months, for the Reports page. November is computed live.
  pastMonths: [
    { month: 'Sep 2026', income: 7120, spending: 3410 },
    { month: 'Oct 2026', income: 7320, spending: 3052 },
  ],

  // kind: 'income' | 'expense' | 'savings'. Amounts are always positive;
  // the kind decides the sign.
  transactions: [
    { id: 't01', date: '2026-11-01', desc: 'Monthly rent', category: 'Housing', kind: 'expense', amount: 1450 },
    { id: 't02', date: '2026-11-02', desc: 'Transfer to Emergency fund', category: 'Savings', kind: 'savings', amount: 1050 },
    { id: 't03', date: '2026-11-02', desc: 'Winter jackets', category: 'Shopping', kind: 'expense', amount: 89 },
    { id: 't04', date: '2026-11-03', desc: 'GreenMart supermarket', category: 'Groceries', kind: 'expense', amount: 148 },
    { id: 't05', date: '2026-11-04', desc: 'Fuel — Shell', category: 'Transport', kind: 'expense', amount: 52 },
    { id: 't06', date: '2026-11-05', desc: 'Electricity bill', category: 'Utilities', kind: 'expense', amount: 128 },
    { id: 't07', date: '2026-11-06', desc: 'Payday — Rivera Household', category: 'Income', kind: 'income', amount: 2440 },
    { id: 't08', date: '2026-11-06', desc: 'Dinner — Trattoria Luna', category: 'Dining', kind: 'expense', amount: 42 },
    { id: 't09', date: '2026-11-07', desc: 'GreenMart supermarket', category: 'Groceries', kind: 'expense', amount: 96 },
    { id: 't10', date: '2026-11-08', desc: 'Internet bill', category: 'Utilities', kind: 'expense', amount: 86 },
    { id: 't11', date: '2026-11-09', desc: 'Cinema + snacks', category: 'Dining', kind: 'expense', amount: 68 },
    { id: 't12', date: '2026-11-10', desc: 'Pharmacy', category: 'Health', kind: 'expense', amount: 85 },
    { id: 't13', date: '2026-11-11', desc: 'Corner Market', category: 'Groceries', kind: 'expense', amount: 124 },
    { id: 't14', date: '2026-11-12', desc: 'Fuel — Shell', category: 'Transport', kind: 'expense', amount: 64 },
    { id: 't15', date: '2026-11-13', desc: 'Payday — Rivera Household', category: 'Income', kind: 'income', amount: 2440 },
    { id: 't16', date: '2026-11-13', desc: 'Home goods', category: 'Shopping', kind: 'expense', amount: 120 },
    { id: 't17', date: '2026-11-14', desc: 'Water bill', category: 'Utilities', kind: 'expense', amount: 50 },
    { id: 't18', date: '2026-11-14', desc: 'Lunch — Bistro Verde', category: 'Dining', kind: 'expense', amount: 35 },
    { id: 't19', date: '2026-11-15', desc: 'GreenMart supermarket', category: 'Groceries', kind: 'expense', amount: 58 },
    { id: 't20', date: '2026-11-16', desc: 'Transfer to Summer vacation', category: 'Savings', kind: 'savings', amount: 1050 },
    { id: 't21', date: '2026-11-17', desc: 'Books', category: 'Shopping', kind: 'expense', amount: 45 },
    { id: 't22', date: '2026-11-18', desc: 'Gym membership', category: 'Health', kind: 'expense', amount: 47 },
    { id: 't23', date: '2026-11-19', desc: 'Farmers market', category: 'Groceries', kind: 'expense', amount: 112 },
    { id: 't24', date: '2026-11-20', desc: 'Payday — Rivera Household', category: 'Income', kind: 'income', amount: 2440 },
    { id: 't25', date: '2026-11-20', desc: 'Bus & metro passes', category: 'Transport', kind: 'expense', amount: 70 },
    { id: 't26', date: '2026-11-21', desc: 'Dinner — Sushi House', category: 'Dining', kind: 'expense', amount: 58 },
    { id: 't27', date: '2026-11-22', desc: 'Sneakers', category: 'Shopping', kind: 'expense', amount: 76 },
    { id: 't28', date: '2026-11-24', desc: 'GreenMart supermarket', category: 'Groceries', kind: 'expense', amount: 74 },
    { id: 't29', date: '2026-11-25', desc: 'Concert tickets', category: 'Dining', kind: 'expense', amount: 65 },
    { id: 't30', date: '2026-11-26', desc: 'Birthday gifts', category: 'Shopping', kind: 'expense', amount: 44 },
  ],
};

// The seven spending categories, in display order, with a colour each.
// Colours are reused by the donut chart and the budget bars.
export const CATEGORY_COLORS = {
  Housing: '#17603f',
  Groceries: '#2f8f5b',
  Transport: '#3b82a0',
  Utilities: '#7a6bb5',
  Dining: '#d97706',
  Health: '#c2415d',
  Shopping: '#8a6d3b',
};

export const SPENDING_CATEGORIES = Object.keys(CATEGORY_COLORS);
