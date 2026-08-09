import React, { useState } from 'react';
import { 
  AreaChart, 
  Area, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  Legend 
} from 'recharts';
import { 
  TrendingUp, 
  Award, 
  Calendar, 
  IndianRupee, 
  CreditCard 
} from 'lucide-react';
import { formatCurrency, CATEGORIES } from '../utils/formatters';

export default function Analytics({ transactions }) {
  const [timeframe, setTimeframe] = useState('6_months'); // 3_months, 6_months, year

  // Calculate monthly timeline data for Recharts AreaChart
  const getTimelineData = () => {
    const monthsMap = {};
    const now = new Date();
    const monthsCount = timeframe === '3_months' ? 3 : timeframe === '6_months' ? 6 : 12;

    for (let i = monthsCount - 1; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      const label = d.toLocaleString('en-US', { month: 'short' });
      monthsMap[key] = { month: label, Income: 0, Expense: 0, Net: 0 };
    }

    transactions.forEach(t => {
      if (!t.date) return;
      const key = t.date.substring(0, 7);
      if (monthsMap[key]) {
        const amt = Number(t.amount) || 0;
        if (t.type === 'income') {
          monthsMap[key].Income += amt;
        } else {
          monthsMap[key].Expense += amt;
        }
        monthsMap[key].Net = monthsMap[key].Income - monthsMap[key].Expense;
      }
    });

    return Object.values(monthsMap);
  };

  const timelineData = getTimelineData();

  // Category Expense Breakdown Data for BarChart
  const now = new Date();
  const currentMonthStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  const currentMonthTx = transactions.filter(t => t.date && t.date.startsWith(currentMonthStr));

  const categoryTotals = {};
  currentMonthTx.filter(t => t.type === 'expense').forEach(t => {
    const cat = t.category || 'Miscellaneous';
    categoryTotals[cat] = (categoryTotals[cat] || 0) + (Number(t.amount) || 0);
  });

  const categoryChartData = Object.entries(categoryTotals)
    .map(([category, amount]) => ({
      category,
      amount,
      color: CATEGORIES[category]?.color || '#64748B'
    }))
    .sort((a, b) => b.amount - a.amount);

  // Financial Insights calculations
  const highestCategory = categoryChartData.length > 0 ? categoryChartData[0] : null;

  const currentMonthExpenses = currentMonthTx.filter(t => t.type === 'expense');
  const topSingleExpense = currentMonthExpenses.length > 0 
    ? [...currentMonthExpenses].sort((a, b) => Number(b.amount) - Number(a.amount))[0]
    : null;

  const currentDayOfMonth = now.getDate();
  const totalMonthExpense = currentMonthExpenses.reduce((sum, t) => sum + Number(t.amount), 0);
  const dailyAverageSpent = currentDayOfMonth > 0 ? totalMonthExpense / currentDayOfMonth : 0;

  const totalMonthIncome = currentMonthTx
    .filter(t => t.type === 'income')
    .reduce((sum, t) => sum + Number(t.amount), 0);
  
  const netSavings = totalMonthIncome - totalMonthExpense;
  const savingsRatePct = totalMonthIncome > 0 ? (netSavings / totalMonthIncome) * 100 : 0;

  return (
    <div className="analytics-view">
      {/* View Header */}
      <div className="view-header">
        <div>
          <h1 className="section-title">Analytics & Trends</h1>
          <p className="section-subtitle">Deep dive into financial patterns, income vs expenses, and spending habits</p>
        </div>
        <div className="timeframe-selector">
          <button 
            className={`btn-timeframe ${timeframe === '3_months' ? 'active' : ''}`}
            onClick={() => setTimeframe('3_months')}
          >
            3 Months
          </button>
          <button 
            className={`btn-timeframe ${timeframe === '6_months' ? 'active' : ''}`}
            onClick={() => setTimeframe('6_months')}
          >
            6 Months
          </button>
          <button 
            className={`btn-timeframe ${timeframe === 'year' ? 'active' : ''}`}
            onClick={() => setTimeframe('year')}
          >
            1 Year
          </button>
        </div>
      </div>

      {/* Insights Stat Cards Grid */}
      <div className="insights-grid">
        <div className="glass-card insight-card">
          <div className="insight-icon purple">
            <Award size={22} color="#8b5cf6" />
          </div>
          <div className="insight-content">
            <span className="insight-label">Top Expense Category</span>
            <h3 className="insight-val">{highestCategory ? highestCategory.category : 'N/A'}</h3>
            <span className="text-muted text-xs">
              {highestCategory ? `${formatCurrency(highestCategory.amount)} spent` : 'No data'}
            </span>
          </div>
        </div>

        <div className="glass-card insight-card">
          <div className="insight-icon blue">
            <Calendar size={22} color="#3b82f6" />
          </div>
          <div className="insight-content">
            <span className="insight-label">Daily Avg Expense</span>
            <h3 className="insight-val">{formatCurrency(dailyAverageSpent)}</h3>
            <span className="text-muted text-xs">Over past {currentDayOfMonth} days</span>
          </div>
        </div>

        <div className="glass-card insight-card">
          <div className="insight-icon rose">
            <CreditCard size={22} color="#ef4444" />
          </div>
          <div className="insight-content">
            <span className="insight-label">Single Highest Expense</span>
            <h3 className="insight-val truncate">{topSingleExpense ? topSingleExpense.title : 'N/A'}</h3>
            <span className="text-muted text-xs">
              {topSingleExpense ? formatCurrency(topSingleExpense.amount) : 'No entries'}
            </span>
          </div>
        </div>

        <div className="glass-card insight-card">
          <div className="insight-icon emerald">
            <TrendingUp size={22} color="#10b981" />
          </div>
          <div className="insight-content">
            <span className="insight-label">Savings Margin</span>
            <h3 className="insight-val income-text">{savingsRatePct.toFixed(1)}%</h3>
            <span className="text-muted text-xs">{formatCurrency(netSavings)} saved this month</span>
          </div>
        </div>
      </div>

      {/* Income vs Expenses Trend Area Chart */}
      <div className="glass-card chart-block">
        <div className="chart-header">
          <h3>Income vs Expense Trend</h3>
          <span className="text-muted text-sm">Monthly Comparison</span>
        </div>
        <div style={{ width: '100%', height: 320, marginTop: '1rem' }}>
          <ResponsiveContainer>
            <AreaChart data={timelineData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="incomeGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.4}/>
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                </linearGradient>
                <linearGradient id="expenseGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#ef4444" stopOpacity={0.4}/>
                  <stop offset="95%" stopColor="#ef4444" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" />
              <XAxis dataKey="month" stroke="var(--text-muted)" fontSize={12} />
              <YAxis stroke="var(--text-muted)" fontSize={12} tickFormatter={val => `₹${val}`} />
              <Tooltip 
                formatter={(val) => [formatCurrency(val)]}
                contentStyle={{ 
                  backgroundColor: 'var(--bg-secondary)', 
                  borderColor: 'var(--border-color)',
                  borderRadius: '12px' 
                }}
              />
              <Legend verticalAlign="top" height={36} />
              <Area 
                type="monotone" 
                dataKey="Income" 
                stroke="#10b981" 
                strokeWidth={3}
                fillOpacity={1} 
                fill="url(#incomeGradient)" 
              />
              <Area 
                type="monotone" 
                dataKey="Expense" 
                stroke="#ef4444" 
                strokeWidth={3}
                fillOpacity={1} 
                fill="url(#expenseGradient)" 
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Category Spending Bar Chart */}
      <div className="glass-card chart-block">
        <div className="chart-header">
          <h3>Category Spending Breakdown</h3>
          <span className="text-muted text-sm">Expenses by Category</span>
        </div>
        {categoryChartData.length > 0 ? (
          <div style={{ width: '100%', height: 300, marginTop: '1rem' }}>
            <ResponsiveContainer>
              <BarChart data={categoryChartData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" />
                <XAxis dataKey="category" stroke="var(--text-muted)" fontSize={12} />
                <YAxis stroke="var(--text-muted)" fontSize={12} tickFormatter={val => `₹${val}`} />
                <Tooltip 
                  formatter={(val) => [formatCurrency(val), 'Spent']}
                  contentStyle={{ 
                    backgroundColor: 'var(--bg-secondary)', 
                    borderColor: 'var(--border-color)',
                    borderRadius: '12px' 
                  }}
                />
                <Bar dataKey="amount" fill="#3b82f6" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <div className="empty-state">
            <IndianRupee size={40} className="text-muted" />
            <p>No category spending data for this month.</p>
          </div>
        )}
      </div>

      <style>{`
        .analytics-view {
          display: flex;
          flex-direction: column;
          gap: 1.5rem;
        }

        .timeframe-selector {
          display: flex;
          background-color: var(--bg-input);
          padding: 0.2rem;
          border-radius: var(--radius-md);
          border: 1px solid var(--border-color);
        }

        .btn-timeframe {
          padding: 0.45rem 0.85rem;
          border: none;
          background: transparent;
          color: var(--text-secondary);
          font-weight: 600;
          font-size: 0.8rem;
          border-radius: var(--radius-sm);
          cursor: pointer;
          transition: all 0.15s ease;
        }

        .btn-timeframe.active {
          background-color: var(--bg-card);
          color: var(--text-primary);
          box-shadow: var(--shadow-sm);
        }

        .insights-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
          gap: 1.25rem;
        }

        .insight-card {
          padding: 1.25rem;
          display: flex;
          align-items: center;
          gap: 1rem;
        }

        .insight-icon {
          width: 48px;
          height: 48px;
          border-radius: var(--radius-md);
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }

        .insight-icon.purple { background: rgba(139, 92, 246, 0.12); }
        .insight-icon.blue { background: rgba(59, 130, 246, 0.12); }
        .insight-icon.rose { background: rgba(239, 68, 68, 0.12); }
        .insight-icon.emerald { background: rgba(16, 185, 129, 0.12); }

        .insight-content {
          display: flex;
          flex-direction: column;
          min-width: 0;
        }

        .insight-label {
          font-size: 0.75rem;
          font-weight: 600;
          color: var(--text-muted);
          text-transform: uppercase;
        }

        .insight-val {
          font-size: 1.35rem;
          margin: 0.1rem 0;
        }

        .truncate {
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .chart-block {
          padding: 1.5rem;
        }

        .chart-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
        }
      `}</style>
    </div>
  );
}
