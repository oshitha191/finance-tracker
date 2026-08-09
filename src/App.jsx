import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import Transactions from './components/Transactions';
import Budget from './components/Budget';
import Analytics from './components/Analytics';
import TransactionModal from './components/TransactionModal';

import { 
  getStoredTransactions, 
  saveTransactionsToStorage, 
  getStoredBudgets, 
  saveBudgetsToStorage, 
  getStoredTheme, 
  saveThemeToStorage, 
  resetAllData,
  exportTransactionsToCSV
} from './utils/storage';

export default function App() {
  const [theme, setTheme] = useState(getStoredTheme);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [transactions, setTransactions] = useState(getStoredTransactions);
  const [budgets, setBudgets] = useState(getStoredBudgets);

  // Modal & Sidebar state
  const [isTransactionModalOpen, setIsTransactionModalOpen] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState(null);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  // Toast notifications
  const [toastMessage, setToastMessage] = useState(null);

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  // Sync theme attribute to body
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    saveThemeToStorage(theme);
  }, [theme]);

  // Sync transactions to LocalStorage
  useEffect(() => {
    saveTransactionsToStorage(transactions);
  }, [transactions]);

  // Sync budgets to LocalStorage
  useEffect(() => {
    saveBudgetsToStorage(budgets);
  }, [budgets]);

  // Calculations for total net balance & current month summary
  const now = new Date();
  const currentMonthStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  const currentMonthTx = transactions.filter(t => t.date && t.date.startsWith(currentMonthStr));

  const monthlyIncome = currentMonthTx
    .filter(t => t.type === 'income')
    .reduce((sum, t) => sum + (Number(t.amount) || 0), 0);

  const monthlyExpense = currentMonthTx
    .filter(t => t.type === 'expense')
    .reduce((sum, t) => sum + (Number(t.amount) || 0), 0);

  const totalBalance = transactions.reduce((sum, t) => {
    const amt = Number(t.amount) || 0;
    return t.type === 'income' ? sum + amt : sum - amt;
  }, 0);

  // Handlers
  const handleToggleTheme = () => {
    setTheme(prev => prev === 'dark' ? 'light' : 'dark');
  };

  const handleOpenAddModal = () => {
    setEditingTransaction(null);
    setIsTransactionModalOpen(true);
  };

  const handleOpenEditModal = (tx) => {
    setEditingTransaction(tx);
    setIsTransactionModalOpen(true);
  };

  const handleSaveTransaction = (newOrUpdatedTx) => {
    if (editingTransaction) {
      setTransactions(prev => prev.map(t => t.id === newOrUpdatedTx.id ? newOrUpdatedTx : t));
      showToast('Transaction updated successfully!');
    } else {
      setTransactions(prev => [newOrUpdatedTx, ...prev]);
      showToast('New transaction added!');
    }
  };

  const handleDeleteTransaction = (id) => {
    if (window.confirm('Are you sure you want to delete this transaction?')) {
      setTransactions(prev => prev.filter(t => t.id !== id));
      showToast('Transaction deleted');
    }
  };

  const handleSaveBudgets = (newBudgets) => {
    setBudgets(newBudgets);
    showToast('Category budgets updated');
  };

  const handleResetData = () => {
    if (window.confirm('Reset all transactions and budgets to default sample data?')) {
      const reset = resetAllData();
      setTransactions(reset.transactions);
      setBudgets(reset.budgets);
      showToast('Reset to sample data completed');
    }
  };

  const handleExportCSV = (customList) => {
    exportTransactionsToCSV(customList || transactions);
    showToast('Exported CSV file');
  };

  return (
    <div className="app-container">
      {/* Sidebar Navigation */}
      <Sidebar 
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        isOpen={isMobileSidebarOpen}
        onClose={() => setIsMobileSidebarOpen(false)}
        totalBalance={totalBalance}
        monthlyIncome={monthlyIncome}
        monthlyExpense={monthlyExpense}
      />

      {/* Main Content Area */}
      <div className="main-content">
        <Header 
          activeTab={activeTab}
          theme={theme}
          onToggleTheme={handleToggleTheme}
          onOpenTransactionModal={handleOpenAddModal}
          onToggleMobileSidebar={() => setIsMobileSidebarOpen(!isMobileSidebarOpen)}
          onResetData={handleResetData}
          onExportCSV={() => handleExportCSV()}
        />

        <main className="page-wrapper">
          {activeTab === 'dashboard' && (
            <Dashboard 
              transactions={transactions}
              budgets={budgets}
              onNavigate={setActiveTab}
              onOpenTransactionModal={handleOpenAddModal}
              onEditTransaction={handleOpenEditModal}
              onDeleteTransaction={handleDeleteTransaction}
            />
          )}

          {activeTab === 'transactions' && (
            <Transactions 
              transactions={transactions}
              onOpenTransactionModal={handleOpenAddModal}
              onEditTransaction={handleOpenEditModal}
              onDeleteTransaction={handleDeleteTransaction}
              onExportCSV={handleExportCSV}
            />
          )}

          {activeTab === 'budget' && (
            <Budget 
              transactions={transactions}
              budgets={budgets}
              onSaveBudgets={handleSaveBudgets}
            />
          )}

          {activeTab === 'analytics' && (
            <Analytics 
              transactions={transactions}
            />
          )}
        </main>
      </div>

      {/* Add / Edit Transaction Dialog */}
      <TransactionModal 
        isOpen={isTransactionModalOpen}
        onClose={() => setIsTransactionModalOpen(false)}
        onSave={handleSaveTransaction}
        initialData={editingTransaction}
      />

      {/* Toast Banner */}
      {toastMessage && (
        <div className="toast-notification">
          <span>{toastMessage}</span>
        </div>
      )}

      <style>{`
        .toast-notification {
          position: fixed;
          bottom: 2rem;
          right: 2rem;
          background-color: var(--bg-secondary);
          border: 1px solid var(--border-color);
          box-shadow: var(--shadow-md);
          padding: 0.75rem 1.25rem;
          border-radius: var(--radius-md);
          font-weight: 600;
          font-size: 0.875rem;
          z-index: 2000;
          animation: slideUp 0.25s ease;
        }
      `}</style>
    </div>
  );
}
