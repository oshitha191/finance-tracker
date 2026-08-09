import React, { useState, useEffect } from 'react';
import { X, IndianRupee, Save } from 'lucide-react';
import { CATEGORIES } from '../utils/formatters';

export default function BudgetModal({
  isOpen,
  onClose,
  budgets,
  onSaveBudgets
}) {
  const [budgetValues, setBudgetValues] = useState({});

  useEffect(() => {
    if (budgets) {
      setBudgetValues({ ...budgets });
    }
  }, [budgets, isOpen]);

  if (!isOpen) return null;

  const handleChange = (category, val) => {
    setBudgetValues(prev => ({
      ...prev,
      [category]: Math.max(0, parseFloat(val) || 0)
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSaveBudgets(budgetValues);
    onClose();
  };

  const expenseCategories = Object.entries(CATEGORIES)
    .filter(([_, info]) => info.type === 'expense')
    .map(([catName]) => catName);

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content glass-card" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h3>Set Monthly Budgets</h3>
          <button className="btn-icon btn-secondary" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            <p className="text-muted text-sm" style={{ marginBottom: '1.25rem' }}>
              Define target spending caps for each expense category.
            </p>

            <div className="budget-inputs-list">
              {expenseCategories.map(cat => (
                <div key={cat} className="budget-input-row">
                  <span className="cat-name">{cat}</span>
                  <div className="input-with-icon" style={{ width: '150px' }}>
                    <IndianRupee size={14} className="input-icon" />
                    <input
                      type="number"
                      step="500"
                      className="form-input icon-padding"
                      value={budgetValues[cat] !== undefined ? budgetValues[cat] : 0}
                      onChange={e => handleChange(cat, e.target.value)}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              <Save size={16} />
              <span>Save Budgets</span>
            </button>
          </div>
        </form>
      </div>

      <style>{`
        .budget-inputs-list {
          display: flex;
          flex-direction: column;
          gap: 0.85rem;
          max-height: 50vh;
          overflow-y: auto;
          padding-right: 0.5rem;
        }

        .budget-input-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 0.5rem 0.75rem;
          border-radius: var(--radius-md);
          background-color: var(--bg-glass);
          border: 1px solid var(--border-color);
        }

        .cat-name {
          font-weight: 600;
          font-size: 0.9rem;
        }
      `}</style>
    </div>
  );
}
