import React, { useState } from 'react';
import { 
  PieChart as PieIcon, 
  Edit3, 
  AlertTriangle, 
  CheckCircle2, 
  TrendingUp,
  IndianRupee,
  AlertCircle
} from 'lucide-react';
import { formatCurrency, CATEGORIES } from '../utils/formatters';
import BudgetModal from './BudgetModal';

export default function Budget({ 
  transactions, 
  budgets, 
  onSaveBudgets 
}) {
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Current month calculation
  const now = new Date();
  const currentMonthStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  const currentMonthExpenses = transactions.filter(t => 
    t.type === 'expense' && t.date && t.date.startsWith(currentMonthStr)
  );

  // Calculate total spent per category
  const categorySpent = {};
  currentMonthExpenses.forEach(t => {
    const cat = t.category || 'Miscellaneous';
    categorySpent[cat] = (categorySpent[cat] || 0) + (Number(t.amount) || 0);
  });

  // Calculate totals
  const totalBudget = Object.values(budgets).reduce((sum, val) => sum + (Number(val) || 0), 0);
  const totalSpent = Object.values(categorySpent).reduce((sum, val) => sum + val, 0);
  const overallRemaining = totalBudget - totalSpent;
  const overallPct = totalBudget > 0 ? (totalSpent / totalBudget) * 100 : 0;

  // Filter category list (expenses only)
  const expenseCategories = Object.entries(CATEGORIES)
    .filter(([_, info]) => info.type === 'expense')
    .map(([catName]) => catName);

  let overBudgetCount = 0;
  let nearBudgetCount = 0;

  const categoryBudgetCards = expenseCategories.map(cat => {
    const limit = budgets[cat] || 0;
    const spent = categorySpent[cat] || 0;
    const remaining = limit - spent;
    const pct = limit > 0 ? (spent / limit) * 100 : 0;

    let status = 'safe';
    if (pct >= 100) {
      status = 'exceeded';
      overBudgetCount++;
    } else if (pct >= 80) {
      status = 'warning';
      nearBudgetCount++;
    }

    return {
      category: cat,
      limit,
      spent,
      remaining,
      pct,
      status,
      color: CATEGORIES[cat]?.color || '#64748B'
    };
  });

  return (
    <div className="budget-view">
      {/* View Header */}
      <div className="view-header">
        <div>
          <h1 className="section-title">Monthly Budgets</h1>
          <p className="section-subtitle">Set, monitor, and control your monthly spending goals</p>
        </div>
        <button className="btn btn-primary" onClick={() => setIsModalOpen(true)}>
          <Edit3 size={16} />
          <span>Edit Budgets</span>
        </button>
      </div>

      {/* Top Overview Cards Grid */}
      <div className="budget-overview-grid">
        {/* Total Budget Card */}
        <div className="glass-card overview-card">
          <div className="overview-icon blue">
            <PieIcon size={24} color="#3b82f6" />
          </div>
          <div className="overview-info">
            <span className="overview-label">Total Monthly Budget</span>
            <h2 className="overview-val">{formatCurrency(totalBudget)}</h2>
            <span className="text-muted text-xs">Allocated across {expenseCategories.length} categories</span>
          </div>
        </div>

        {/* Total Spent Card */}
        <div className="glass-card overview-card">
          <div className="overview-icon rose">
            <IndianRupee size={24} color="#ef4444" />
          </div>
          <div className="overview-info">
            <span className="overview-label">Total Spent This Month</span>
            <h2 className="overview-val expense-text">{formatCurrency(totalSpent)}</h2>
            <span className="text-muted text-xs">{overallPct.toFixed(1)}% of total budget used</span>
          </div>
        </div>

        {/* Remaining Budget Card */}
        <div className="glass-card overview-card">
          <div className={`overview-icon ${overallRemaining >= 0 ? 'emerald' : 'rose'}`}>
            <TrendingUp size={24} color={overallRemaining >= 0 ? '#10b981' : '#ef4444'} />
          </div>
          <div className="overview-info">
            <span className="overview-label">Remaining Budget</span>
            <h2 className={`overview-val ${overallRemaining >= 0 ? 'income-text' : 'expense-text'}`}>
              {formatCurrency(overallRemaining)}
            </h2>
            <span className="text-muted text-xs">
              {overBudgetCount > 0 ? `${overBudgetCount} category over limit` : 'All budgets under control'}
            </span>
          </div>
        </div>
      </div>

      {/* Main Budget Progress Bar */}
      <div className="glass-card main-progress-card">
        <div className="main-progress-header">
          <div>
            <h3>Overall Budget Consumption</h3>
            <span className="text-muted text-sm">{formatCurrency(totalSpent)} of {formatCurrency(totalBudget)}</span>
          </div>
          <span className={`badge ${overallPct >= 100 ? 'badge-exceeded' : overallPct >= 80 ? 'badge-warning' : 'badge-income'}`}>
            {overallPct.toFixed(1)}% Used
          </span>
        </div>
        <div className="progress-container" style={{ height: '12px', marginTop: '1rem' }}>
          <div 
            className={`progress-bar ${overallPct >= 100 ? 'progress-exceeded' : overallPct >= 80 ? 'progress-warning' : 'progress-safe'}`}
            style={{ width: `${Math.min(100, overallPct)}%` }}
          />
        </div>
      </div>

      {/* Category Budgets Grid */}
      <div className="categories-budget-grid">
        {categoryBudgetCards.map(item => (
          <div key={item.category} className="glass-card category-budget-card">
            <div className="cat-card-header">
              <div className="cat-card-title">
                <div className="cat-dot" style={{ backgroundColor: item.color }} />
                <h4>{item.category}</h4>
              </div>
              
              {item.status === 'exceeded' && (
                <span className="badge badge-exceeded">
                  <AlertCircle size={12} /> Over Budget
                </span>
              )}
              {item.status === 'warning' && (
                <span className="badge badge-warning">
                  <AlertTriangle size={12} /> Near Limit
                </span>
              )}
              {item.status === 'safe' && (
                <span className="badge badge-income">
                  <CheckCircle2 size={12} /> On Track
                </span>
              )}
            </div>

            <div className="cat-amounts">
              <div className="amt-block">
                <span className="amt-label">Spent</span>
                <span className={`amt-val ${item.spent > item.limit ? 'expense-text' : ''}`}>
                  {formatCurrency(item.spent)}
                </span>
              </div>
              <div className="amt-block align-right">
                <span className="amt-label">Limit</span>
                <span className="amt-val text-muted">{formatCurrency(item.limit)}</span>
              </div>
            </div>

            {/* Category Progress Bar */}
            <div className="progress-container">
              <div 
                className={`progress-bar ${item.status === 'exceeded' ? 'progress-exceeded' : item.status === 'warning' ? 'progress-warning' : 'progress-safe'}`}
                style={{ width: `${Math.min(100, item.pct)}%` }}
              />
            </div>

            <div className="cat-card-footer">
              <span className="text-xs text-muted">{item.pct.toFixed(0)}% used</span>
              <span className={`text-xs font-semibold ${item.remaining < 0 ? 'expense-text' : 'income-text'}`}>
                {item.remaining >= 0 ? `${formatCurrency(item.remaining)} left` : `${formatCurrency(Math.abs(item.remaining))} over`}
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Edit Budget Modal */}
      <BudgetModal 
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        budgets={budgets}
        onSaveBudgets={onSaveBudgets}
      />

      <style>{`
        .budget-view {
          display: flex;
          flex-direction: column;
          gap: 1.5rem;
        }

        .budget-overview-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
          gap: 1.25rem;
        }

        .overview-card {
          padding: 1.25rem;
          display: flex;
          align-items: center;
          gap: 1.25rem;
        }

        .overview-icon {
          width: 52px;
          height: 52px;
          border-radius: var(--radius-md);
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }

        .overview-icon.blue { background: rgba(59, 130, 246, 0.12); }
        .overview-icon.rose { background: rgba(239, 68, 68, 0.12); }
        .overview-icon.emerald { background: rgba(16, 185, 129, 0.12); }

        .overview-info {
          display: flex;
          flex-direction: column;
        }

        .overview-label {
          font-size: 0.775rem;
          font-weight: 600;
          color: var(--text-secondary);
          text-transform: uppercase;
        }

        .overview-val {
          font-size: 1.6rem;
          margin: 0.15rem 0;
        }

        .main-progress-card {
          padding: 1.5rem;
        }

        .main-progress-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .categories-budget-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
          gap: 1.25rem;
        }

        .category-budget-card {
          padding: 1.25rem;
          display: flex;
          flex-direction: column;
          gap: 0.85rem;
        }

        .cat-card-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
        }

        .cat-card-title {
          display: flex;
          align-items: center;
          gap: 0.5rem;
        }

        .cat-dot {
          width: 12px;
          height: 12px;
          border-radius: 50%;
        }

        .cat-amounts {
          display: flex;
          justify-content: space-between;
        }

        .amt-block {
          display: flex;
          flex-direction: column;
        }

        .amt-label {
          font-size: 0.75rem;
          color: var(--text-muted);
          text-transform: uppercase;
        }

        .amt-val {
          font-weight: 700;
          font-size: 1.1rem;
        }

        .align-right {
          text-align: right;
        }

        .cat-card-footer {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-top: 0.2rem;
        }
      `}</style>
    </div>
  );
}
