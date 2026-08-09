import React, { useState, useMemo } from 'react';
import { 
  Search, 
  Filter, 
  ArrowUpDown, 
  Plus, 
  Edit2, 
  Trash2, 
  Download,
  Calendar,
  IndianRupee,
  Tag,
  FileText
} from 'lucide-react';
import { formatCurrency, formatDate, CATEGORIES } from '../utils/formatters';

export default function Transactions({ 
  transactions, 
  onOpenTransactionModal,
  onEditTransaction,
  onDeleteTransaction,
  onExportCSV
}) {
  // State for search, filter & sorting
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('all'); // all, income, expense
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [dateFilter, setDateFilter] = useState('all'); // all, this_month, last_month, ytd
  const [sortBy, setSortBy] = useState('date_desc'); // date_desc, date_asc, amount_desc, amount_asc, title

  // Filtered and Sorted list
  const filteredTransactions = useMemo(() => {
    return transactions.filter(tx => {
      // Search Query Filter
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase();
        const matchTitle = (tx.title || '').toLowerCase().includes(query);
        const matchCat = (tx.category || '').toLowerCase().includes(query);
        const matchNote = (tx.note || '').toLowerCase().includes(query);
        if (!matchTitle && !matchCat && !matchNote) return false;
      }

      // Type Filter
      if (typeFilter !== 'all' && tx.type !== typeFilter) {
        return false;
      }

      // Category Filter
      if (categoryFilter !== 'all' && tx.category !== categoryFilter) {
        return false;
      }

      // Date Range Filter
      if (dateFilter !== 'all' && tx.date) {
        const txDate = new Date(tx.date);
        const now = new Date();
        if (dateFilter === 'this_month') {
          if (txDate.getMonth() !== now.getMonth() || txDate.getFullYear() !== now.getFullYear()) {
            return false;
          }
        } else if (dateFilter === 'last_month') {
          const lastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
          if (txDate.getMonth() !== lastMonth.getMonth() || txDate.getFullYear() !== lastMonth.getFullYear()) {
            return false;
          }
        } else if (dateFilter === 'ytd') {
          if (txDate.getFullYear() !== now.getFullYear()) {
            return false;
          }
        }
      }

      return true;
    }).sort((a, b) => {
      if (sortBy === 'date_desc') return new Date(b.date) - new Date(a.date);
      if (sortBy === 'date_asc') return new Date(a.date) - new Date(b.date);
      if (sortBy === 'amount_desc') return Number(b.amount) - Number(a.amount);
      if (sortBy === 'amount_asc') return Number(a.amount) - Number(b.amount);
      if (sortBy === 'title') return (a.title || '').localeCompare(b.title || '');
      return 0;
    });
  }, [transactions, searchQuery, typeFilter, categoryFilter, dateFilter, sortBy]);

  // Calculations for filtered list summary
  const totalFilteredIncome = filteredTransactions
    .filter(t => t.type === 'income')
    .reduce((sum, t) => sum + (Number(t.amount) || 0), 0);

  const totalFilteredExpense = filteredTransactions
    .filter(t => t.type === 'expense')
    .reduce((sum, t) => sum + (Number(t.amount) || 0), 0);

  const netFilteredBalance = totalFilteredIncome - totalFilteredExpense;

  const categoriesList = Object.keys(CATEGORIES);

  return (
    <div className="transactions-view">
      {/* Header & Controls Bar */}
      <div className="view-header">
        <div>
          <h1 className="section-title">Transactions</h1>
          <p className="section-subtitle">Search, filter, edit, and organize all your entries</p>
        </div>
        <div className="header-actions">
          <button className="btn btn-secondary" onClick={() => onExportCSV(filteredTransactions)}>
            <Download size={16} />
            <span>Export CSV</span>
          </button>
          <button className="btn btn-primary" onClick={onOpenTransactionModal}>
            <Plus size={18} />
            <span>Add Transaction</span>
          </button>
        </div>
      </div>

      {/* Summary Pills Bar */}
      <div className="summary-pills-bar glass-card">
        <div className="summary-pill">
          <span className="pill-label">Showing Entries</span>
          <span className="pill-value">{filteredTransactions.length}</span>
        </div>
        <div className="summary-pill">
          <span className="pill-label">Income</span>
          <span className="pill-value income-text">{formatCurrency(totalFilteredIncome)}</span>
        </div>
        <div className="summary-pill">
          <span className="pill-label">Expense</span>
          <span className="pill-value expense-text">{formatCurrency(totalFilteredExpense)}</span>
        </div>
        <div className="summary-pill">
          <span className="pill-label">Net Balance</span>
          <span className="pill-value">{formatCurrency(netFilteredBalance)}</span>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="filter-controls-card glass-card">
        <div className="search-box">
          <Search size={18} className="search-icon" />
          <input
            type="text"
            className="search-input"
            placeholder="Search by title, category or note..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
          />
        </div>

        <div className="filter-options">
          {/* Type Filter */}
          <div className="filter-group">
            <Filter size={15} className="text-muted" />
            <select className="form-select select-sm" value={typeFilter} onChange={e => setTypeFilter(e.target.value)}>
              <option value="all">All Types</option>
              <option value="income">Income Only</option>
              <option value="expense">Expenses Only</option>
            </select>
          </div>

          {/* Category Filter */}
          <div className="filter-group">
            <Tag size={15} className="text-muted" />
            <select className="form-select select-sm" value={categoryFilter} onChange={e => setCategoryFilter(e.target.value)}>
              <option value="all">All Categories</option>
              {categoriesList.map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>

          {/* Date Filter */}
          <div className="filter-group">
            <Calendar size={15} className="text-muted" />
            <select className="form-select select-sm" value={dateFilter} onChange={e => setDateFilter(e.target.value)}>
              <option value="all">All Time</option>
              <option value="this_month">This Month</option>
              <option value="last_month">Last Month</option>
              <option value="ytd">Year to Date</option>
            </select>
          </div>

          {/* Sorting */}
          <div className="filter-group">
            <ArrowUpDown size={15} className="text-muted" />
            <select className="form-select select-sm" value={sortBy} onChange={e => setSortBy(e.target.value)}>
              <option value="date_desc">Date (Newest First)</option>
              <option value="date_asc">Date (Oldest First)</option>
              <option value="amount_desc">Amount (Highest First)</option>
              <option value="amount_asc">Amount (Lowest First)</option>
              <option value="title">Title (A - Z)</option>
            </select>
          </div>
        </div>
      </div>

      {/* Transactions List / Table */}
      <div className="glass-card table-container">
        {filteredTransactions.length > 0 ? (
          <>
            {/* Desktop Table View */}
            <table className="desktop-table">
              <thead>
                <tr>
                  <th>Transaction</th>
                  <th>Category</th>
                  <th>Date</th>
                  <th>Note</th>
                  <th style={{ textAlign: 'right' }}>Amount</th>
                  <th style={{ textAlign: 'center' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredTransactions.map(tx => {
                  const catInfo = CATEGORIES[tx.category] || CATEGORIES.Miscellaneous;
                  const isExpense = tx.type === 'expense';
                  return (
                    <tr key={tx.id}>
                      <td>
                        <div className="table-tx-title">
                          <span className={`badge ${isExpense ? 'badge-expense' : 'badge-income'}`}>
                            {tx.type}
                          </span>
                          <span className="font-semibold">{tx.title}</span>
                        </div>
                      </td>
                      <td>
                        <span className="category-pill" style={{ backgroundColor: `${catInfo.color}18`, color: catInfo.color }}>
                          {tx.category}
                        </span>
                      </td>
                      <td className="text-muted">{formatDate(tx.date)}</td>
                      <td className="text-muted text-sm">{tx.note || '—'}</td>
                      <td style={{ textAlign: 'right' }}>
                        <span className={`font-bold ${isExpense ? 'expense-text' : 'income-text'}`}>
                          {isExpense ? '-' : '+'}{formatCurrency(tx.amount)}
                        </span>
                      </td>
                      <td>
                        <div className="table-actions">
                          <button className="btn-action" onClick={() => onEditTransaction(tx)} title="Edit">
                            <Edit2 size={15} />
                          </button>
                          <button className="btn-action danger" onClick={() => onDeleteTransaction(tx.id)} title="Delete">
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>

            {/* Mobile Card List View */}
            <div className="mobile-cards-list">
              {filteredTransactions.map(tx => {
                const catInfo = CATEGORIES[tx.category] || CATEGORIES.Miscellaneous;
                const isExpense = tx.type === 'expense';
                return (
                  <div key={tx.id} className="mobile-tx-card">
                    <div className="mobile-card-top">
                      <div className="mobile-card-title">
                        <span className={`badge ${isExpense ? 'badge-expense' : 'badge-income'}`}>
                          {tx.type}
                        </span>
                        <span className="font-semibold">{tx.title}</span>
                      </div>
                      <span className={`font-bold ${isExpense ? 'expense-text' : 'income-text'}`}>
                        {isExpense ? '-' : '+'}{formatCurrency(tx.amount)}
                      </span>
                    </div>

                    <div className="mobile-card-details">
                      <span className="category-pill" style={{ backgroundColor: `${catInfo.color}18`, color: catInfo.color }}>
                        {tx.category}
                      </span>
                      <span className="text-muted text-xs">
                        <Calendar size={12} inline /> {formatDate(tx.date)}
                      </span>
                    </div>

                    {tx.note && (
                      <div className="mobile-card-note text-muted text-xs">
                        <FileText size={12} inline /> {tx.note}
                      </div>
                    )}

                    <div className="mobile-card-actions">
                      <button className="btn btn-secondary btn-sm" onClick={() => onEditTransaction(tx)}>
                        <Edit2 size={14} /> Edit
                      </button>
                      <button className="btn btn-danger btn-sm" onClick={() => onDeleteTransaction(tx.id)}>
                        <Trash2 size={14} /> Delete
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        ) : (
          <div className="empty-state">
            <IndianRupee size={48} className="text-muted" />
            <h3>No transactions found</h3>
            <p>Try adjusting your search criteria or add a new transaction.</p>
          </div>
        )}
      </div>

      <style>{`
        .transactions-view {
          display: flex;
          flex-direction: column;
          gap: 1.5rem;
        }

        .view-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          flex-wrap: wrap;
          gap: 1rem;
        }

        .header-actions {
          display: flex;
          gap: 0.75rem;
        }

        .summary-pills-bar {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
          gap: 1rem;
          padding: 1rem 1.25rem;
        }

        .summary-pill {
          display: flex;
          flex-direction: column;
          align-items: flex-start;
        }

        .pill-label {
          font-size: 0.75rem;
          font-weight: 600;
          color: var(--text-muted);
          text-transform: uppercase;
        }

        .pill-value {
          font-size: 1.25rem;
          font-weight: 700;
          margin-top: 0.1rem;
        }

        .filter-controls-card {
          padding: 1.25rem;
          display: flex;
          flex-direction: column;
          gap: 1rem;
        }

        .search-box {
          position: relative;
          width: 100%;
        }

        .search-icon {
          position: absolute;
          left: 1rem;
          top: 50%;
          transform: translateY(-50%);
          color: var(--text-muted);
        }

        .search-input {
          width: 100%;
          padding: 0.75rem 1rem 0.75rem 2.75rem;
          border-radius: var(--radius-md);
          background-color: var(--bg-input);
          border: 1px solid var(--border-color);
          color: var(--text-primary);
          font-size: 0.925rem;
        }

        .search-input:focus {
          outline: none;
          border-color: var(--border-focus);
        }

        .filter-options {
          display: flex;
          flex-wrap: wrap;
          gap: 0.85rem;
        }

        .filter-group {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          background: var(--bg-input);
          padding: 0.25rem 0.75rem;
          border-radius: var(--radius-md);
          border: 1px solid var(--border-color);
          flex: 1;
          min-width: 160px;
        }

        .select-sm {
          border: none;
          background: transparent;
          padding: 0.4rem 0;
          font-size: 0.85rem;
          color: var(--text-primary);
          width: 100%;
        }

        .select-sm:focus {
          box-shadow: none;
        }

        .table-container {
          overflow-x: auto;
        }

        .desktop-table {
          width: 100%;
          border-collapse: collapse;
          text-align: left;
        }

        .desktop-table th {
          padding: 1rem 1.25rem;
          font-size: 0.775rem;
          font-weight: 700;
          color: var(--text-muted);
          text-transform: uppercase;
          border-bottom: 1px solid var(--border-color);
        }

        .desktop-table td {
          padding: 1rem 1.25rem;
          border-bottom: 1px solid var(--border-color);
          font-size: 0.9rem;
        }

        .desktop-table tr:last-child td {
          border-bottom: none;
        }

        .desktop-table tr:hover td {
          background-color: var(--bg-card-hover);
        }

        .table-tx-title {
          display: flex;
          align-items: center;
          gap: 0.75rem;
        }

        .category-pill {
          display: inline-block;
          padding: 0.25rem 0.6rem;
          border-radius: var(--radius-full);
          font-size: 0.775rem;
          font-weight: 600;
        }

        .table-actions {
          display: flex;
          justify-content: center;
          gap: 0.5rem;
        }

        .mobile-cards-list {
          display: none;
          flex-direction: column;
          gap: 0.85rem;
          padding: 1rem;
        }

        @media (max-width: 768px) {
          .desktop-table {
            display: none;
          }
          .mobile-cards-list {
            display: flex;
          }
        }

        .mobile-tx-card {
          padding: 1rem;
          border-radius: var(--radius-md);
          background-color: var(--bg-glass);
          border: 1px solid var(--border-color);
          display: flex;
          flex-direction: column;
          gap: 0.6rem;
        }

        .mobile-card-top {
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .mobile-card-title {
          display: flex;
          align-items: center;
          gap: 0.5rem;
        }

        .mobile-card-details {
          display: flex;
          align-items: center;
          justify-content: space-between;
        }

        .mobile-card-actions {
          display: flex;
          gap: 0.5rem;
          margin-top: 0.4rem;
          padding-top: 0.6rem;
          border-top: 1px solid var(--border-color);
        }

        .btn-sm {
          padding: 0.4rem 0.75rem;
          font-size: 0.8rem;
          flex: 1;
        }
      `}</style>
    </div>
  );
}
