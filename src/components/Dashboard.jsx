import React from 'react';
import { 
  TrendingUp, 
  TrendingDown, 
  Wallet, 
  PiggyBank, 
  AlertTriangle, 
  ArrowRight, 
  Plus,
  Edit2,
  Trash2,
  Calendar,
  ShoppingBag
} from 'lucide-react';
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip } from 'recharts';
import { formatCurrency, formatDate, CATEGORIES } from '../utils/formatters';

export default function Dashboard({ 
  transactions, 
  budgets,
  onNavigate,
  onOpenTransactionModal,
  onEditTransaction,
  onDeleteTransaction
}) {
  // Current month calculation
  const now = new Date();
  const currentMonthStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;

  const currentMonthTx = transactions.filter(t => t.date && t.date.startsWith(currentMonthStr));

  const monthlyIncome = currentMonthTx
    .filter(t => t.type === 'income')
    .reduce((sum, t) => sum + (Number(t.amount) || 0), 0);

  const monthlyExpense = currentMonthTx
    .filter(t => t.type === 'expense')
    .reduce((sum, t) => sum + (Number(t.amount) || 0), 0);

  const netSavings = monthlyIncome - monthlyExpense;
  const savingsRate = monthlyIncome > 0 ? (netSavings / monthlyIncome) * 100 : 0;

  // All-time total balance calculation
  const totalBalance = transactions.reduce((sum, t) => {
    const amt = Number(t.amount) || 0;
    return t.type === 'income' ? sum + amt : sum - amt;
  }, 0);

  // Category expense breakdown for Recharts
  const expenseByCategory = {};
  currentMonthTx
    .filter(t => t.type === 'expense')
    .forEach(t => {
      const cat = t.category || 'Miscellaneous';
      expenseByCategory[cat] = (expenseByCategory[cat] || 0) + (Number(t.amount) || 0);
    });

  const pieChartData = Object.entries(expenseByCategory).map(([name, value]) => ({
    name,
    value,
    color: CATEGORIES[name]?.color || '#64748B'
  })).sort((a, b) => b.value - a.value);

  // Budget warnings (categories near or over budget)
  const budgetWarnings = [];
  Object.entries(budgets).forEach(([category, limit]) => {
    const spent = expenseByCategory[category] || 0;
    const percentage = limit > 0 ? (spent / limit) * 100 : 0;
    if (percentage >= 80) {
      budgetWarnings.push({
        category,
        spent,
        limit,
        percentage,
        isOver: percentage >= 100
      });
    }
  });

  // Top 5 Recent transactions
  const recentTransactions = [...transactions]
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .slice(0, 5);

  return (
    <div className="dashboard-view">
      {/* Top Banner Greetings & Quick Add */}
      <div className="dashboard-welcome">
        <div>
          <h1 className="welcome-title">Dashboard Overview</h1>
          <p className="section-subtitle">Here is your financial summary for this month</p>
        </div>
        <button className="btn btn-primary" onClick={onOpenTransactionModal}>
          <Plus size={18} />
          <span>New Entry</span>
        </button>
      </div>

      {/* Budget Alerts Banner if any */}
      {budgetWarnings.length > 0 && (
        <div className="budget-alert-banner glass-card">
          <div className="alert-banner-header">
            <AlertTriangle size={20} className="alert-icon" />
            <span className="alert-title">Budget Notifications ({budgetWarnings.length})</span>
          </div>
          <div className="alert-pills-wrapper">
            {budgetWarnings.map(w => (
              <div 
                key={w.category} 
                className={`alert-pill ${w.isOver ? 'over-budget' : 'near-budget'}`}
                onClick={() => onNavigate('budget')}
              >
                <span className="pill-category">{w.category}:</span>
                <span className="pill-val">{formatCurrency(w.spent)} / {formatCurrency(w.limit)}</span>
                <span className="pill-pct">({Math.round(w.percentage)}%)</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* KPI Cards Grid */}
      <div className="kpi-grid">
        {/* Total Balance */}
        <div className="glass-card kpi-card">
          <div className="kpi-icon-wrapper blue">
            <Wallet size={24} color="#3b82f6" />
          </div>
          <div className="kpi-info">
            <span className="kpi-label">Total Net Balance</span>
            <h2 className="kpi-value">{formatCurrency(totalBalance)}</h2>
            <span className="kpi-meta text-muted">All accounts combined</span>
          </div>
        </div>

        {/* Monthly Income */}
        <div className="glass-card kpi-card">
          <div className="kpi-icon-wrapper emerald">
            <TrendingUp size={24} color="#10b981" />
          </div>
          <div className="kpi-info">
            <span className="kpi-label">Monthly Income</span>
            <h2 className="kpi-value income-text">{formatCurrency(monthlyIncome)}</h2>
            <span className="kpi-meta badge badge-income">
              +{currentMonthTx.filter(t=>t.type==='income').length} entries
            </span>
          </div>
        </div>

        {/* Monthly Expenses */}
        <div className="glass-card kpi-card">
          <div className="kpi-icon-wrapper rose">
            <TrendingDown size={24} color="#ef4444" />
          </div>
          <div className="kpi-info">
            <span className="kpi-label">Monthly Expenses</span>
            <h2 className="kpi-value expense-text">{formatCurrency(monthlyExpense)}</h2>
            <span className="kpi-meta badge badge-expense">
              -{currentMonthTx.filter(t=>t.type==='expense').length} entries
            </span>
          </div>
        </div>

        {/* Net Savings */}
        <div className="glass-card kpi-card">
          <div className="kpi-icon-wrapper purple">
            <PiggyBank size={24} color="#8b5cf6" />
          </div>
          <div className="kpi-info">
            <span className="kpi-label">Net Savings</span>
            <h2 className="kpi-value">{formatCurrency(netSavings)}</h2>
            <span className="kpi-meta text-muted">
              Savings Rate: <strong style={{ color: savingsRate >= 0 ? '#10b981' : '#ef4444' }}>{savingsRate.toFixed(1)}%</strong>
            </span>
          </div>
        </div>
      </div>

      {/* Middle Section: Chart + Recent Activity */}
      <div className="dashboard-main-grid">
        {/* Expense Breakdown Pie Chart */}
        <div className="glass-card chart-card">
          <div className="card-header">
            <h3>Expense Breakdown</h3>
            <span className="text-muted text-sm">This Month</span>
          </div>
          {pieChartData.length > 0 ? (
            <div className="pie-chart-container">
              <ResponsiveContainer width="100%" height={240}>
                <PieChart>
                  <Pie
                    data={pieChartData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={90}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {pieChartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} stroke="none" />
                    ))}
                  </Pie>
                  <Tooltip 
                    formatter={(value) => [formatCurrency(value), 'Spent']}
                    contentStyle={{ 
                      backgroundColor: 'var(--bg-secondary)', 
                      borderColor: 'var(--border-color)',
                      borderRadius: '12px',
                      color: 'var(--text-primary)'
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>

              {/* Legend List */}
              <div className="chart-legend">
                {pieChartData.slice(0, 5).map(item => (
                  <div key={item.name} className="legend-item">
                    <div className="legend-dot" style={{ backgroundColor: item.color }} />
                    <span className="legend-name">{item.name}</span>
                    <span className="legend-val">{formatCurrency(item.value)}</span>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="empty-chart-state">
              <ShoppingBag size={40} className="text-muted" />
              <p>No expenses recorded this month yet.</p>
            </div>
          )}
        </div>

        {/* Recent Transactions List */}
        <div className="glass-card transactions-card">
          <div className="card-header">
            <h3>Recent Transactions</h3>
            <button className="btn-link" onClick={() => onNavigate('transactions')}>
              View All <ArrowRight size={16} />
            </button>
          </div>

          <div className="recent-list">
            {recentTransactions.length > 0 ? (
              recentTransactions.map(tx => {
                const catInfo = CATEGORIES[tx.category] || CATEGORIES.Miscellaneous;
                const isExpense = tx.type === 'expense';
                return (
                  <div key={tx.id} className="tx-item">
                    <div className="tx-left">
                      <div className="tx-icon" style={{ backgroundColor: `${catInfo.color}20`, color: catInfo.color }}>
                        <ShoppingBag size={18} />
                      </div>
                      <div className="tx-details">
                        <span className="tx-title">{tx.title}</span>
                        <div className="tx-meta">
                          <span className="tx-cat">{tx.category}</span>
                          <span className="dot">•</span>
                          <span className="tx-date"><Calendar size={12} /> {formatDate(tx.date)}</span>
                        </div>
                      </div>
                    </div>

                    <div className="tx-right">
                      <span className={`tx-amount ${isExpense ? 'expense-text' : 'income-text'}`}>
                        {isExpense ? '-' : '+'}{formatCurrency(tx.amount)}
                      </span>
                      <div className="tx-actions">
                        <button className="btn-action" onClick={() => onEditTransaction(tx)} title="Edit">
                          <Edit2 size={14} />
                        </button>
                        <button className="btn-action danger" onClick={() => onDeleteTransaction(tx.id)} title="Delete">
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="empty-state">
                <p>No transactions available.</p>
              </div>
            )}
          </div>
        </div>
      </div>

      <style>{`
        .dashboard-view {
          display: flex;
          flex-direction: column;
          gap: 1.5rem;
        }

        .dashboard-welcome {
          display: flex;
          align-items: center;
          justify-content: space-between;
          flex-wrap: wrap;
          gap: 1rem;
        }

        .budget-alert-banner {
          padding: 1rem 1.25rem;
          background: rgba(245, 158, 11, 0.08);
          border: 1px solid rgba(245, 158, 11, 0.25);
          display: flex;
          flex-direction: column;
          gap: 0.75rem;
        }

        .alert-banner-header {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          color: var(--accent-warning);
          font-weight: 700;
          font-size: 0.9rem;
        }

        .alert-pills-wrapper {
          display: flex;
          flex-wrap: wrap;
          gap: 0.6rem;
        }

        .alert-pill {
          padding: 0.35rem 0.75rem;
          border-radius: var(--radius-full);
          font-size: 0.8rem;
          font-weight: 600;
          cursor: pointer;
          transition: transform 0.15s ease;
          display: flex;
          gap: 0.35rem;
          align-items: center;
        }

        .alert-pill:hover {
          transform: translateY(-1px);
        }

        .alert-pill.near-budget {
          background: rgba(245, 158, 11, 0.15);
          color: #f59e0b;
          border: 1px solid rgba(245, 158, 11, 0.3);
        }

        .alert-pill.over-budget {
          background: rgba(239, 68, 68, 0.15);
          color: #ef4444;
          border: 1px solid rgba(239, 68, 68, 0.4);
        }

        .kpi-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
          gap: 1.25rem;
        }

        .kpi-card {
          padding: 1.25rem;
          display: flex;
          align-items: center;
          gap: 1.25rem;
        }

        .kpi-icon-wrapper {
          width: 52px;
          height: 52px;
          border-radius: var(--radius-md);
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }

        .kpi-icon-wrapper.blue { background: rgba(59, 130, 246, 0.12); }
        .kpi-icon-wrapper.emerald { background: rgba(16, 185, 129, 0.12); }
        .kpi-icon-wrapper.rose { background: rgba(239, 68, 68, 0.12); }
        .kpi-icon-wrapper.purple { background: rgba(139, 92, 246, 0.12); }

        .kpi-info {
          display: flex;
          flex-direction: column;
        }

        .kpi-label {
          font-size: 0.775rem;
          font-weight: 600;
          color: var(--text-secondary);
          text-transform: uppercase;
          letter-spacing: 0.05em;
        }

        .kpi-value {
          font-size: 1.65rem;
          line-height: 1.2;
          margin: 0.2rem 0;
        }

        .income-text { color: var(--accent-income); }
        .expense-text { color: var(--accent-expense); }

        .kpi-meta {
          font-size: 0.75rem;
        }

        .dashboard-main-grid {
          display: grid;
          grid-template-columns: 1fr;
          gap: 1.5rem;
        }

        @media (min-width: 992px) {
          .dashboard-main-grid {
            grid-template-columns: 420px 1fr;
          }
        }

        .chart-card, .transactions-card {
          padding: 1.5rem;
          display: flex;
          flex-direction: column;
        }

        .card-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 1.25rem;
        }

        .btn-link {
          background: none;
          border: none;
          color: var(--accent-blue);
          font-size: 0.85rem;
          font-weight: 600;
          cursor: pointer;
          display: flex;
          align-items: center;
          gap: 0.35rem;
        }

        .btn-link:hover {
          text-decoration: underline;
        }

        .pie-chart-container {
          display: flex;
          flex-direction: column;
          align-items: center;
        }

        .chart-legend {
          width: 100%;
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
          margin-top: 1rem;
        }

        .legend-item {
          display: flex;
          align-items: center;
          justify-content: space-between;
          font-size: 0.85rem;
        }

        .legend-dot {
          width: 10px;
          height: 10px;
          border-radius: 50%;
          margin-right: 0.5rem;
        }

        .legend-name {
          flex: 1;
          color: var(--text-secondary);
        }

        .legend-val {
          font-weight: 600;
        }

        .empty-chart-state, .empty-state {
          padding: 3rem 1rem;
          text-align: center;
          color: var(--text-muted);
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 0.75rem;
        }

        .recent-list {
          display: flex;
          flex-direction: column;
          gap: 0.75rem;
        }

        .tx-item {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 0.75rem 1rem;
          border-radius: var(--radius-md);
          background-color: var(--bg-glass);
          border: 1px solid var(--border-color);
          transition: background-color var(--transition-fast);
        }

        .tx-item:hover {
          background-color: var(--bg-card-hover);
        }

        .tx-left {
          display: flex;
          align-items: center;
          gap: 0.85rem;
        }

        .tx-icon {
          width: 40px;
          height: 40px;
          border-radius: var(--radius-md);
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .tx-details {
          display: flex;
          flex-direction: column;
        }

        .tx-title {
          font-weight: 600;
          font-size: 0.925rem;
        }

        .tx-meta {
          display: flex;
          align-items: center;
          gap: 0.4rem;
          font-size: 0.775rem;
          color: var(--text-muted);
        }

        .tx-date {
          display: flex;
          align-items: center;
          gap: 0.2rem;
        }

        .tx-right {
          display: flex;
          align-items: center;
          gap: 1rem;
        }

        .tx-amount {
          font-weight: 700;
          font-size: 0.975rem;
        }

        .tx-actions {
          display: flex;
          gap: 0.35rem;
        }

        .btn-action {
          padding: 0.35rem;
          border-radius: var(--radius-sm);
          background: transparent;
          border: none;
          color: var(--text-muted);
          cursor: pointer;
          transition: color 0.15s ease;
        }

        .btn-action:hover {
          color: var(--text-primary);
        }

        .btn-action.danger:hover {
          color: var(--accent-expense);
        }
      `}</style>
    </div>
  );
}
