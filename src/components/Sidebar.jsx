import React from 'react';
import { 
  LayoutDashboard, 
  Receipt, 
  PieChart as PieChartIcon, 
  TrendingUp, 
  X,
  ShieldCheck,
  Zap
} from 'lucide-react';
import { formatCurrency } from '../utils/formatters';

export default function Sidebar({ 
  activeTab, 
  setActiveTab, 
  isOpen, 
  onClose,
  totalBalance,
  monthlyIncome,
  monthlyExpense
}) {
  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'transactions', label: 'Transactions', icon: Receipt },
    { id: 'budget', label: 'Monthly Budget', icon: PieChartIcon },
    { id: 'analytics', label: 'Analytics & Trends', icon: TrendingUp },
  ];

  const savingsRate = monthlyIncome > 0 
    ? Math.max(0, Math.round(((monthlyIncome - monthlyExpense) / monthlyIncome) * 100)) 
    : 0;

  const handleNavClick = (tabId) => {
    setActiveTab(tabId);
    if (onClose) onClose();
  };

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div className="sidebar-backdrop" onClick={onClose} />
      )}

      <aside className={`sidebar ${isOpen ? 'open' : ''}`}>
        {/* Mobile Sidebar Header */}
        <div className="sidebar-mobile-header">
          <div className="sidebar-logo">
            <Zap size={20} color="#3b82f6" />
            <span>FinPulse</span>
          </div>
          <button className="btn-icon btn-secondary" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        {/* Navigation Menu */}
        <nav className="sidebar-nav">
          <div className="nav-group-title">Main Menu</div>
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                className={`nav-item ${isActive ? 'active' : ''}`}
                onClick={() => handleNavClick(item.id)}
              >
                <Icon size={20} className="nav-icon" />
                <span className="nav-label">{item.label}</span>
                {isActive && <div className="active-indicator" />}
              </button>
            );
          })}
        </nav>

        {/* Financial Summary Card at bottom of sidebar */}
        <div className="sidebar-footer">
          <div className="health-card glass-card">
            <div className="health-header">
              <ShieldCheck size={18} color="#10b981" />
              <span>Financial Health</span>
            </div>
            <div className="health-score">
              <span className="score-val">{savingsRate}%</span>
              <span className="score-label">Savings Rate</span>
            </div>
            <div className="progress-container" style={{ marginTop: '0.4rem', height: '6px' }}>
              <div 
                className="progress-bar progress-safe" 
                style={{ width: `${Math.min(100, savingsRate)}%` }} 
              />
            </div>
            <div className="health-balance">
              <span>Net Balance:</span>
              <span className="balance-val">{formatCurrency(totalBalance)}</span>
            </div>
          </div>
        </div>
      </aside>

      <style>{`
        .sidebar-backdrop {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(0, 0, 0, 0.6);
          backdrop-filter: blur(4px);
          z-index: 99;
        }

        .sidebar {
          width: 260px;
          background-color: var(--bg-secondary);
          border-right: 1px solid var(--border-color);
          display: flex;
          flex-direction: column;
          padding: 1.5rem 1rem;
          transition: transform 0.3s cubic-bezier(0.16, 1, 0.3, 1);
          z-index: 100;
        }

        @media (max-width: 991px) {
          .sidebar {
            position: fixed;
            top: 0;
            left: 0;
            bottom: 0;
            transform: translateX(-100%);
          }
          .sidebar.open {
            transform: translateX(0);
          }
        }

        .sidebar-mobile-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 1.5rem;
          padding-bottom: 0.75rem;
          border-bottom: 1px solid var(--border-color);
        }

        @media (min-width: 992px) {
          .sidebar-mobile-header {
            display: none;
          }
        }

        .sidebar-logo {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          font-family: 'Outfit', sans-serif;
          font-weight: 800;
          font-size: 1.2rem;
        }

        .sidebar-nav {
          display: flex;
          flex-direction: column;
          gap: 0.35rem;
          flex: 1;
        }

        .nav-group-title {
          font-size: 0.725rem;
          font-weight: 700;
          color: var(--text-muted);
          text-transform: uppercase;
          letter-spacing: 0.08em;
          padding: 0.5rem 0.75rem;
          margin-top: 0.5rem;
        }

        .nav-item {
          display: flex;
          align-items: center;
          gap: 0.85rem;
          padding: 0.75rem 1rem;
          border-radius: var(--radius-md);
          background: transparent;
          border: none;
          color: var(--text-secondary);
          font-family: inherit;
          font-size: 0.925rem;
          font-weight: 600;
          cursor: pointer;
          position: relative;
          transition: all var(--transition-fast);
          text-align: left;
        }

        .nav-item:hover {
          background-color: var(--bg-card-hover);
          color: var(--text-primary);
        }

        .nav-item.active {
          background: rgba(59, 130, 246, 0.12);
          color: var(--accent-blue);
        }

        .nav-item.active .nav-icon {
          color: var(--accent-blue);
        }

        .active-indicator {
          position: absolute;
          right: 0;
          top: 50%;
          transform: translateY(-50%);
          width: 4px;
          height: 60%;
          background-color: var(--accent-blue);
          border-radius: var(--radius-full);
        }

        .sidebar-footer {
          margin-top: auto;
          padding-top: 1rem;
        }

        .health-card {
          padding: 1rem;
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
          background: var(--bg-glass);
        }

        .health-header {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          font-size: 0.775rem;
          font-weight: 700;
          color: var(--text-secondary);
          text-transform: uppercase;
        }

        .health-score {
          display: flex;
          align-items: baseline;
          justify-content: space-between;
        }

        .score-val {
          font-size: 1.5rem;
          font-weight: 800;
          color: var(--accent-income);
        }

        .score-label {
          font-size: 0.75rem;
          color: var(--text-muted);
        }

        .health-balance {
          display: flex;
          justify-content: space-between;
          font-size: 0.8rem;
          margin-top: 0.25rem;
          padding-top: 0.5rem;
          border-top: 1px solid var(--border-color);
        }

        .balance-val {
          font-weight: 700;
          color: var(--text-primary);
        }
      `}</style>
    </>
  );
}
