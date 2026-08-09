import React from 'react';
import { Plus, Sun, Moon, Menu, Wallet, Download, RefreshCw } from 'lucide-react';

export default function Header({ 
  activeTab, 
  theme, 
  onToggleTheme, 
  onOpenTransactionModal, 
  onToggleMobileSidebar,
  onResetData,
  onExportCSV
}) {
  const getTabTitle = () => {
    switch (activeTab) {
      case 'dashboard': return 'Financial Overview';
      case 'transactions': return 'Transaction History';
      case 'budget': return 'Category Budgets';
      case 'analytics': return 'Reports & Analytics';
      default: return 'Dashboard';
    }
  };

  return (
    <header className="header-bar">
      <div className="header-container">
        {/* Left Section: Mobile Menu & Page Title */}
        <div className="header-left">
          <button 
            className="mobile-menu-btn btn-icon btn-secondary" 
            onClick={onToggleMobileSidebar}
            aria-label="Toggle Navigation"
          >
            <Menu size={20} />
          </button>

          <div className="header-brand">
            <div className="brand-icon">
              <Wallet size={22} color="#3b82f6" />
            </div>
            <div className="brand-text">
              <span className="brand-title">FinPulse</span>
              <span className="brand-subtitle">{getTabTitle()}</span>
            </div>
          </div>
        </div>

        {/* Right Section: Global Actions & Theme Switcher */}
        <div className="header-right">
          <button 
            className="btn btn-secondary btn-icon" 
            onClick={onResetData}
            title="Reset to Sample Data"
          >
            <RefreshCw size={18} />
          </button>

          <button 
            className="btn btn-secondary" 
            onClick={onExportCSV}
            title="Export to CSV"
          >
            <Download size={16} />
            <span className="btn-text">Export CSV</span>
          </button>

          <button 
            className="btn btn-secondary btn-icon" 
            onClick={onToggleTheme}
            title={theme === 'dark' ? 'Switch to Light Theme' : 'Switch to Dark Theme'}
          >
            {theme === 'dark' ? <Sun size={18} color="#f59e0b" /> : <Moon size={18} color="#6366f1" />}
          </button>

          <button 
            className="btn btn-primary" 
            onClick={onOpenTransactionModal}
          >
            <Plus size={18} />
            <span>Add Transaction</span>
          </button>
        </div>
      </div>

      <style>{`
        .header-bar {
          background-color: var(--bg-card);
          backdrop-filter: blur(16px);
          border-bottom: 1px solid var(--border-color);
          position: sticky;
          top: 0;
          z-index: 90;
          padding: 0.85rem 1.5rem;
        }

        .header-container {
          display: flex;
          align-items: center;
          justify-content: space-between;
          max-width: 1400px;
          margin: 0 auto;
        }

        .header-left, .header-right {
          display: flex;
          align-items: center;
          gap: 0.75rem;
        }

        .mobile-menu-btn {
          display: flex;
        }

        @media (min-width: 992px) {
          .mobile-menu-btn {
            display: none;
          }
        }

        .header-brand {
          display: flex;
          align-items: center;
          gap: 0.75rem;
        }

        .brand-icon {
          width: 40px;
          height: 40px;
          border-radius: var(--radius-md);
          background: rgba(59, 130, 246, 0.12);
          display: flex;
          align-items: center;
          justify-content: center;
          border: 1px solid rgba(59, 130, 246, 0.25);
        }

        .brand-text {
          display: flex;
          flex-direction: column;
        }

        .brand-title {
          font-family: 'Outfit', sans-serif;
          font-weight: 800;
          font-size: 1.15rem;
          background: linear-gradient(135deg, #60a5fa, #3b82f6);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          line-height: 1.1;
        }

        .brand-subtitle {
          font-size: 0.75rem;
          color: var(--text-secondary);
          font-weight: 500;
        }

        @media (max-width: 640px) {
          .btn-text {
            display: none;
          }
          .header-bar {
            padding: 0.75rem 1rem;
          }
        }
      `}</style>
    </header>
  );
}
