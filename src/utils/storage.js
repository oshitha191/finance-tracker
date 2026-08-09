import { DEFAULT_BUDGETS } from './formatters';

const TRANSACTIONS_KEY = 'finance_tracker_transactions_v1';
const BUDGETS_KEY = 'finance_tracker_budgets_v1';
const THEME_KEY = 'finance_tracker_theme_v1';

// Sample transactions generator for rich initial state
export const generateSampleTransactions = () => {
  const now = new Date();
  const getPastDate = (daysAgo) => {
    const d = new Date(now);
    d.setDate(d.getDate() - daysAgo);
    return d.toISOString().split('T')[0];
  };

  return [
    // Current Month Income
    { id: 'tx-1', title: 'Monthly Salary - Tech Corp', amount: 95000, type: 'income', category: 'Salary', date: getPastDate(1), note: 'Direct salary transfer' },
    { id: 'tx-2', title: 'UI/UX Freelance Project', amount: 25000, type: 'income', category: 'Freelance', date: getPastDate(5), note: 'Client project payment' },
    { id: 'tx-3', title: 'Mutual Fund Dividend', amount: 4500, type: 'income', category: 'Investments', date: getPastDate(12), note: 'Quarterly payout' },

    // Current Month Expenses
    { id: 'tx-4', title: 'Apartment Rent', amount: 22000, type: 'expense', category: 'Housing', date: getPastDate(2), note: 'Monthly rent transfer' },
    { id: 'tx-5', title: 'Supermarket Groceries', amount: 4850, type: 'expense', category: 'Groceries', date: getPastDate(3), note: 'Monthly groceries' },
    { id: 'tx-6', title: 'Electricity & Water Bill', amount: 2850, type: 'expense', category: 'Utilities', date: getPastDate(4), note: 'State discom bill' },
    { id: 'tx-7', title: 'Vegetables & Fruits Market', amount: 1450, type: 'expense', category: 'Groceries', date: getPastDate(7), note: 'Weekly fresh items' },
    { id: 'tx-8', title: 'Family Restaurant Dinner', amount: 3200, type: 'expense', category: 'Dining', date: getPastDate(8), note: 'Weekend dinner' },
    { id: 'tx-9', title: 'Petrol Refill', amount: 2500, type: 'expense', category: 'Transportation', date: getPastDate(9), note: 'Full tank' },
    { id: 'tx-10', title: 'Netflix & Hotstar Subscriptions', amount: 999, type: 'expense', category: 'Subscriptions', date: getPastDate(10), note: 'Entertainment auto-pay' },
    { id: 'tx-11', title: 'Shopping - Apparel', amount: 4500, type: 'expense', category: 'Shopping', date: getPastDate(11), note: 'Clothing' },
    { id: 'tx-12', title: 'Coffee & Snacks', amount: 650, type: 'expense', category: 'Dining', date: getPastDate(13), note: 'Cafe meeting' },
    { id: 'tx-13', title: 'Pharmacy & Medicine', amount: 1200, type: 'expense', category: 'Healthcare', date: getPastDate(14), note: 'Supplements' },
    { id: 'tx-14', title: 'Movie Tickets', amount: 800, type: 'expense', category: 'Entertainment', date: getPastDate(16), note: 'Weekend movie' },
    { id: 'tx-15', title: 'Cab / Ride Hailing', amount: 1250, type: 'expense', category: 'Transportation', date: getPastDate(18), note: 'City travel' },

    // Previous Month Data for trends
    { id: 'tx-16', title: 'Previous Month Salary', amount: 95000, type: 'income', category: 'Salary', date: getPastDate(32), note: 'Regular salary' },
    { id: 'tx-17', title: 'Freelance Design Audit', amount: 18000, type: 'income', category: 'Freelance', date: getPastDate(35), note: 'Design consulting' },
    { id: 'tx-18', title: 'Previous Month Rent', amount: 22000, type: 'expense', category: 'Housing', date: getPastDate(33), note: 'Monthly rent' },
    { id: 'tx-19', title: 'Bulk Grocery Store', amount: 6200, type: 'expense', category: 'Groceries', date: getPastDate(36), note: 'Bulk items' },
    { id: 'tx-20', title: 'Old Appliance Sale', amount: 3500, type: 'income', category: 'Gifts', date: getPastDate(22), note: 'Used electronics' }
  ];
};

// Storage CRUD Operations
export const getStoredTransactions = () => {
  try {
    const data = localStorage.getItem(TRANSACTIONS_KEY);
    if (data) {
      return JSON.parse(data);
    }
    const initial = generateSampleTransactions();
    localStorage.setItem(TRANSACTIONS_KEY, JSON.stringify(initial));
    return initial;
  } catch (e) {
    console.error('Error reading transactions from localStorage:', e);
    return generateSampleTransactions();
  }
};

export const saveTransactionsToStorage = (transactions) => {
  try {
    localStorage.setItem(TRANSACTIONS_KEY, JSON.stringify(transactions));
  } catch (e) {
    console.error('Error saving transactions to localStorage:', e);
  }
};

export const getStoredBudgets = () => {
  try {
    const data = localStorage.getItem(BUDGETS_KEY);
    if (data) {
      return JSON.parse(data);
    }
    localStorage.setItem(BUDGETS_KEY, JSON.stringify(DEFAULT_BUDGETS));
    return DEFAULT_BUDGETS;
  } catch (e) {
    console.error('Error reading budgets from localStorage:', e);
    return DEFAULT_BUDGETS;
  }
};

export const saveBudgetsToStorage = (budgets) => {
  try {
    localStorage.setItem(BUDGETS_KEY, JSON.stringify(budgets));
  } catch (e) {
    console.error('Error saving budgets to localStorage:', e);
  }
};

export const getStoredTheme = () => {
  try {
    return localStorage.getItem(THEME_KEY) || 'dark';
  } catch {
    return 'dark';
  }
};

export const saveThemeToStorage = (theme) => {
  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch (e) {
    console.error('Error saving theme:', e);
  }
};

export const resetAllData = () => {
  const sampleTx = generateSampleTransactions();
  localStorage.setItem(TRANSACTIONS_KEY, JSON.stringify(sampleTx));
  localStorage.setItem(BUDGETS_KEY, JSON.stringify(DEFAULT_BUDGETS));
  return { transactions: sampleTx, budgets: DEFAULT_BUDGETS };
};

// Export to CSV helper
export const exportTransactionsToCSV = (transactions) => {
  if (!transactions || !transactions.length) return;

  const headers = ['ID', 'Date', 'Title', 'Type', 'Category', 'Amount', 'Note'];
  const rows = transactions.map(t => [
    t.id,
    t.date,
    `"${(t.title || '').replace(/"/g, '""')}"`,
    t.type,
    t.category,
    t.amount,
    `"${(t.note || '').replace(/"/g, '""')}"`
  ]);

  const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
  const encodedUri = encodeURI(csvContent);
  const link = document.createElement('a');
  link.setAttribute('href', encodedUri);
  link.setAttribute('download', `finance_transactions_${new Date().toISOString().split('T')[0]}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};
