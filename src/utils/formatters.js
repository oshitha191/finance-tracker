// Formatters for Currency, Dates, Percentages

export const formatCurrency = (amount, currency = 'INR') => {
  const numericAmount = Number(amount) || 0;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: currency,
    maximumFractionDigits: 0,
  }).format(numericAmount);
};

export const formatDate = (dateString) => {
  if (!dateString) return '';
  const date = new Date(dateString);
  if (isNaN(date.getTime())) return dateString;

  return new Intl.DateTimeFormat('en-IN', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(date);
};

export const formatDateShort = (dateString) => {
  if (!dateString) return '';
  const date = new Date(dateString);
  if (isNaN(date.getTime())) return dateString;

  return new Intl.DateTimeFormat('en-IN', {
    month: 'short',
    day: 'numeric',
  }).format(date);
};

export const formatPercent = (value) => {
  const numericValue = Number(value) || 0;
  return `${numericValue >= 0 ? '+' : ''}${numericValue.toFixed(1)}%`;
};

// Default Categories with Icons and Colors
export const CATEGORIES = {
  // Expense categories
  Housing: { icon: 'Home', color: '#8B5CF6', type: 'expense' },
  Groceries: { icon: 'ShoppingBag', color: '#10B981', type: 'expense' },
  Dining: { icon: 'Utensils', color: '#F59E0B', type: 'expense' },
  Transportation: { icon: 'Car', color: '#3B82F6', type: 'expense' },
  Utilities: { icon: 'Zap', color: '#EC4899', type: 'expense' },
  Entertainment: { icon: 'Film', color: '#6366F1', type: 'expense' },
  Healthcare: { icon: 'HeartPulse', color: '#EF4444', type: 'expense' },
  Shopping: { icon: 'Tag', color: '#14B8A6', type: 'expense' },
  Subscriptions: { icon: 'Tv', color: '#A855F7', type: 'expense' },
  Miscellaneous: { icon: 'MoreHorizontal', color: '#64748B', type: 'expense' },

  // Income categories
  Salary: { icon: 'Briefcase', color: '#10B981', type: 'income' },
  Freelance: { icon: 'Laptop', color: '#3B82F6', type: 'income' },
  Investments: { icon: 'TrendingUp', color: '#8B5CF6', type: 'income' },
  Gifts: { icon: 'Gift', color: '#F59E0B', type: 'income' },
  OtherIncome: { icon: 'DollarSign', color: '#06B6D4', type: 'income' },
};

export const DEFAULT_BUDGETS = {
  Housing: 25000,
  Groceries: 12000,
  Dining: 8000,
  Transportation: 5000,
  Utilities: 4000,
  Entertainment: 4000,
  Healthcare: 3000,
  Shopping: 6000,
  Subscriptions: 1500,
  Miscellaneous: 3000,
};
