import React, { useState, useEffect } from 'react';
import { X, IndianRupee, Tag, Calendar, FileText, Check } from 'lucide-react';
import { CATEGORIES } from '../utils/formatters';

export default function TransactionModal({ 
  isOpen, 
  onClose, 
  onSave, 
  initialData 
}) {
  const [type, setType] = useState('expense');
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('Groceries');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [note, setNote] = useState('');
  const [error, setError] = useState('');

  // Populate data when editing
  useEffect(() => {
    if (initialData) {
      setType(initialData.type || 'expense');
      setTitle(initialData.title || '');
      setAmount(initialData.amount !== undefined ? String(initialData.amount) : '');
      setCategory(initialData.category || 'Groceries');
      setDate(initialData.date || new Date().toISOString().split('T')[0]);
      setNote(initialData.note || '');
    } else {
      // Reset form
      setType('expense');
      setTitle('');
      setAmount('');
      setCategory('Groceries');
      setDate(new Date().toISOString().split('T')[0]);
      setNote('');
    }
    setError('');
  }, [initialData, isOpen]);

  // Adjust category default when type changes
  const handleTypeChange = (newType) => {
    setType(newType);
    if (newType === 'income') {
      setCategory('Salary');
    } else {
      setCategory('Groceries');
    }
  };

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('Please enter a transaction title');
      return;
    }
    const numAmount = parseFloat(amount);
    if (isNaN(numAmount) || numAmount <= 0) {
      setError('Please enter a valid amount greater than 0');
      return;
    }

    const payload = {
      id: initialData ? initialData.id : `tx-${Date.now()}`,
      title: title.trim(),
      amount: numAmount,
      type,
      category,
      date,
      note: note.trim()
    };

    onSave(payload);
    onClose();
  };

  const availableCategories = Object.entries(CATEGORIES)
    .filter(([_, info]) => info.type === type)
    .map(([catName]) => catName);

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content glass-card" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h3 className="modal-title">
            {initialData ? 'Edit Transaction' : 'Add New Transaction'}
          </h3>
          <button className="btn-icon btn-secondary" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            {error && (
              <div className="error-banner">
                {error}
              </div>
            )}

            {/* Type Switcher */}
            <div className="type-toggle-container">
              <button
                type="button"
                className={`type-btn ${type === 'expense' ? 'active-expense' : ''}`}
                onClick={() => handleTypeChange('expense')}
              >
                Expense
              </button>
              <button
                type="button"
                className={`type-btn ${type === 'income' ? 'active-income' : ''}`}
                onClick={() => handleTypeChange('income')}
              >
                Income
              </button>
            </div>

            {/* Title */}
            <div className="form-group">
              <label className="form-label">Title / Merchant</label>
              <input
                type="text"
                className="form-input"
                placeholder="e.g. Whole Foods Market, Salary"
                value={title}
                onChange={e => setTitle(e.target.value)}
                autoFocus
              />
            </div>

            {/* Amount & Date side-by-side */}
            <div className="form-row">
              <div className="form-group" style={{ flex: 1 }}>
                <label className="form-label">Amount (₹)</label>
                <div className="input-with-icon">
                  <IndianRupee size={16} className="input-icon" />
                  <input
                    type="number"
                    step="1"
                    className="form-input icon-padding"
                    placeholder="0"
                    value={amount}
                    onChange={e => setAmount(e.target.value)}
                  />
                </div>
              </div>

              <div className="form-group" style={{ flex: 1 }}>
                <label className="form-label">Date</label>
                <div className="input-with-icon">
                  <Calendar size={16} className="input-icon" />
                  <input
                    type="date"
                    className="form-input icon-padding"
                    value={date}
                    onChange={e => setDate(e.target.value)}
                  />
                </div>
              </div>
            </div>

            {/* Category Select */}
            <div className="form-group">
              <label className="form-label">Category</label>
              <div className="input-with-icon">
                <Tag size={16} className="input-icon" />
                <select
                  className="form-select icon-padding"
                  value={category}
                  onChange={e => setCategory(e.target.value)}
                >
                  {availableCategories.map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                  <option value="Miscellaneous">Miscellaneous</option>
                </select>
              </div>
            </div>

            {/* Notes */}
            <div className="form-group">
              <label className="form-label">Notes (Optional)</label>
              <div className="input-with-icon">
                <FileText size={16} className="input-icon top-icon" />
                <textarea
                  className="form-textarea icon-padding"
                  rows={2}
                  placeholder="Additional details..."
                  value={note}
                  onChange={e => setNote(e.target.value)}
                />
              </div>
            </div>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              <Check size={16} />
              <span>{initialData ? 'Save Changes' : 'Create Entry'}</span>
            </button>
          </div>
        </form>
      </div>

      <style>{`
        .modal-title {
          font-size: 1.15rem;
        }

        .error-banner {
          background: rgba(239, 68, 68, 0.15);
          border: 1px solid var(--accent-expense);
          color: var(--accent-expense);
          padding: 0.65rem 0.85rem;
          border-radius: var(--radius-md);
          font-size: 0.825rem;
          margin-bottom: 1rem;
        }

        .type-toggle-container {
          display: flex;
          background-color: var(--bg-input);
          border-radius: var(--radius-md);
          padding: 0.25rem;
          margin-bottom: 1.2rem;
          border: 1px solid var(--border-color);
        }

        .type-btn {
          flex: 1;
          padding: 0.6rem;
          border: none;
          border-radius: var(--radius-sm);
          background: transparent;
          color: var(--text-secondary);
          font-weight: 600;
          font-size: 0.875rem;
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .type-btn.active-expense {
          background-color: var(--accent-expense);
          color: #ffffff;
          box-shadow: 0 4px 12px rgba(239, 68, 68, 0.3);
        }

        .type-btn.active-income {
          background-color: var(--accent-income);
          color: #ffffff;
          box-shadow: 0 4px 12px rgba(16, 185, 129, 0.3);
        }

        .form-row {
          display: flex;
          gap: 1rem;
        }

        @media (max-width: 500px) {
          .form-row {
            flex-direction: column;
            gap: 0;
          }
        }

        .input-with-icon {
          position: relative;
          width: 100%;
        }

        .input-icon {
          position: absolute;
          left: 0.85rem;
          top: 50%;
          transform: translateY(-50%);
          color: var(--text-muted);
          pointer-events: none;
        }

        .top-icon {
          top: 1rem;
          transform: none;
        }

        .icon-padding {
          padding-left: 2.5rem;
        }
      `}</style>
    </div>
  );
}
