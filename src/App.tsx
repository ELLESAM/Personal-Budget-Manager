/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  Wallet, 
  Settings, 
  Loader2, 
  Sparkles, 
  AlertCircle, 
  Presentation, 
  ShieldAlert, 
  Target, 
  BookOpen, 
  Maximize2 
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Transaction, BudgetLimit, SavingsGoal, UserProfile, DatabaseState } from './types';

// Import child components
import BudgetSummary from './components/BudgetSummary';
import TransactionForm from './components/TransactionForm';
import TransactionList from './components/TransactionList';
import BudgetLimits from './components/BudgetLimits';
import SavingsGoals from './components/SavingsGoals';
import SmartAdvisor from './components/SmartAdvisor';
import ArchitectureGuide from './components/ArchitectureGuide';

export default function App() {
  const [state, setState] = useState<DatabaseState | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Tab state
  const [activeTab, setActiveTab] = useState<'dashboard' | 'budgets' | 'goals' | 'ai' | 'blueprint'>('dashboard');

  // Settings Modal State
  const [showSettings, setShowSettings] = useState(false);
  const [editName, setEditName] = useState('');
  const [editCurrency, setEditCurrency] = useState('USD');
  const [editIncomeTarget, setEditIncomeTarget] = useState('');

  // Fetch full state from server
  const loadState = async () => {
    try {
      setLoading(true);
      setErrorMsg(null);
      const response = await fetch('/api/state');
      if (!response.ok) {
        throw new Error("Could not connect to the budgeting SQLite server. Verify that your Express server is running on port 3000.");
      }
      const data: DatabaseState = await response.json();
      setState(data);

      // Pre-populate settings form
      if (data.profile) {
        setEditName(data.profile.name);
        setEditCurrency(data.profile.currency);
        setEditIncomeTarget(data.profile.monthlyIncomeTarget.toString());
      }
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err?.message || "Failed to establish full-stack connection");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadState();
  }, []);

  // API Callbacks

  // Add transaction
  const handleAddTransaction = async (tx: Omit<Transaction, 'id'>) => {
    try {
      const response = await fetch('/api/transactions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(tx)
      });
      if (!response.ok) throw new Error("Could not post transaction");
      
      // Reload full state to keep charts current
      await loadState();
    } catch (err: any) {
      alert("Error adding transaction record: " + err.message);
    }
  };

  // Delete transaction
  const handleDeleteTransaction = async (id: string) => {
    try {
      const response = await fetch(`/api/transactions/${id}`, {
        method: 'DELETE'
      });
      if (!response.ok) throw new Error("Could not delete record");
      
      await loadState();
    } catch (err: any) {
      alert("Error deleting record: " + err.message);
    }
  };

  // Set budget limit callback
  const handleSetBudgetLimit = async (category: string, limit: number) => {
    try {
      const response = await fetch('/api/budgets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ category, limit })
      });
      if (!response.ok) throw new Error("Could not save category cap");

      await loadState();
    } catch (err: any) {
      alert("Error modifying category limit: " + err.message);
    }
  };

  // Create Savings Goal
  const handleAddGoal = async (goal: Omit<SavingsGoal, 'id'>) => {
    try {
      const response = await fetch('/api/goals', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(goal)
      });
      if (!response.ok) throw new Error("Could not create savings goal");

      await loadState();
    } catch (err: any) {
      alert("Error saving goal: " + err.message);
    }
  };

  // Update Goal Funding progress
  const handleUpdateGoal = async (id: string, fields: Partial<SavingsGoal>) => {
    try {
      const response = await fetch(`/api/goals/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(fields)
      });
      if (!response.ok) throw new Error("Could not update savings target");

      await loadState();
    } catch (err: any) {
      alert("Error adjusting fund state: " + err.message);
    }
  };

  // Delete Savings Goal
  const handleDeleteGoal = async (id: string) => {
    try {
      const response = await fetch(`/api/goals/${id}`, {
        method: 'DELETE'
      });
      if (!response.ok) throw new Error("Could not remove goal path");

      await loadState();
    } catch (err: any) {
      alert("Error removing goal: " + err.message);
    }
  };

  // Save profile settings
  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const val = parseFloat(editIncomeTarget);
      if (isNaN(val) || val < 0) {
        alert("Please specify a valid earnings target");
        return;
      }

      const response = await fetch('/api/profile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: editName.trim() || 'User',
          currency: editCurrency,
          monthlyIncomeTarget: val
        })
      });
      if (!response.ok) throw new Error("Could not save settings profile");

      await loadState();
      setShowSettings(false);
    } catch (err: any) {
      alert("Error saving profile settings: " + err.message);
    }
  };

  // Get unique category tags present to pass down to form select inputs
  const staticCategories = ["Housing", "Food & Dining", "Transportation", "Utilities", "Entertainment", "Healthcare", "Shopping", "Other"];

  if (loading && !state) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center space-y-4">
        <Loader2 className="w-8 h-8 text-indigo-600 animate-spin" />
        <p className="text-xs font-semibold text-slate-500">Establishing backend handshakes...</p>
      </div>
    );
  }

  if (errorMsg) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4">
        <div className="max-w-md w-full bg-white p-6 rounded-2xl border border-rose-150 shadow-xl text-center space-y-4">
          <AlertCircle className="w-12 h-12 text-rose-500 mx-auto" />
          <h2 className="text-base font-extrabold text-slate-800">Connection Interrupted</h2>
          <p className="text-xs text-slate-505 leading-relaxed">
            I could not establish a connection to your Express backend. Please ensure your development server has booted correctly.
          </p>
          <div className="bg-slate-50 p-3 rounded-lg text-[10px] text-left font-mono text-slate-500">
            {errorMsg}
          </div>
          <button
            onClick={loadState}
            className="w-full py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition-all cursor-pointer"
          >
            Attempt Reconnection
          </button>
        </div>
      </div>
    );
  }

  if (!state) return null;

  return (
    <div className="min-h-screen bg-slate-50/50 flex flex-col font-sans selection:bg-indigo-100 antialiased text-slate-700">
      
      {/* Top Banner Header */}
      <header className="bg-white border-b border-slate-100 py-3.5 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between">
          {/* Logo & title */}
          <div className="flex items-center space-x-2.5">
            <div className="p-2.5 bg-indigo-600 text-white rounded-xl shadow-md cursor-pointer flex-shrink-0">
              <Wallet className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-sm font-black text-slate-900 tracking-tight leading-none uppercase">Apex Budget</h1>
              <p className="text-[10px] text-indigo-600 font-bold mt-1 tracking-wider uppercase">Full-Stack AI Asset Companion</p>
            </div>
          </div>

          {/* User badge and settings trigger */}
          <div className="flex items-center space-x-3">
            <div className="hidden sm:block text-right">
              <p className="text-xs font-bold text-slate-800">{state.profile.name}</p>
              <p className="text-[10px] text-slate-400">Currency configured: <span className="font-semibold text-slate-500">{state.profile.currency}</span></p>
            </div>
            
            <button
              onClick={() => setShowSettings(true)}
              className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 border border-slate-100 bg-white rounded-xl transition-all cursor-pointer shadow-2xs"
              title="Profile Settings"
            >
              <Settings className="w-4.5 h-4.5" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Container Layout */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        
        {/* Navigation Tabs Bar */}
        <div className="flex bg-white p-1 rounded-2xl border border-slate-100 shadow-3xs overflow-x-auto gap-1">
          <button
            onClick={() => setActiveTab('dashboard')}
            className={`flex items-center space-x-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex-shrink-0 select-none ${
              activeTab === 'dashboard' 
                ? 'bg-indigo-600 text-white shadow-md' 
                : 'text-slate-500 hover:text-slate-800 hover:bg-slate-50'
            }`}
          >
            <Presentation className="w-4.5 h-4.5" />
            <span>Dashboard</span>
          </button>

          <button
            onClick={() => setActiveTab('budgets')}
            className={`flex items-center space-x-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex-shrink-0 select-none ${
              activeTab === 'budgets' 
                ? 'bg-indigo-600 text-white shadow-md' 
                : 'text-slate-500 hover:text-slate-800 hover:bg-slate-50'
            }`}
          >
            <ShieldAlert className="w-4.5 h-4.5" />
            <span>Budget Caps</span>
          </button>

          <button
            onClick={() => setActiveTab('goals')}
            className={`flex items-center space-x-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex-shrink-0 select-none ${
              activeTab === 'goals' 
                ? 'bg-indigo-600 text-white shadow-md' 
                : 'text-slate-500 hover:text-slate-800 hover:bg-slate-50'
            }`}
          >
            <Target className="w-4.5 h-4.5" />
            <span>Wealth Goals</span>
          </button>

          <button
            onClick={() => setActiveTab('ai')}
            className={`flex items-center space-x-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex-shrink-0 select-none ${
              activeTab === 'ai' 
                ? 'bg-indigo-600 text-white shadow-md' 
                : 'text-slate-500 hover:text-indigo-600 hover:bg-indigo-50/50'
            }`}
          >
            <Sparkles className="w-4.5 h-4.5" />
            <span>AI Advisor</span>
          </button>

          <button
            onClick={() => setActiveTab('blueprint')}
            className={`flex items-center space-x-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex-shrink-0 select-none ${
              activeTab === 'blueprint' 
                ? 'bg-indigo-600 text-white shadow-md' 
                : 'text-slate-500 hover:text-slate-800 hover:bg-slate-50'
            }`}
          >
            <BookOpen className="w-4.5 h-4.5" />
            <span>Build Blueprint</span>
          </button>
        </div>

        {/* Tab contents window */}
        <div id="content-display-box" className="min-h-[460px]">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 3 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -3 }}
              transition={{ duration: 0.15 }}
            >
              {activeTab === 'dashboard' && (
                <div className="space-y-6">
                  {/* Summary metric charts views */}
                  <BudgetSummary 
                    transactions={state.transactions} 
                    profile={state.profile} 
                  />

                  {/* Operational Ledger Actions Row */}
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-2">
                    {/* List register feed */}
                    <div className="lg:col-span-8">
                      <TransactionList 
                        transactions={state.transactions} 
                        profile={state.profile} 
                        onDelete={handleDeleteTransaction}
                      />
                    </div>

                    {/* Quick transaction post form */}
                    <div className="lg:col-span-4 bg-white p-5 rounded-2xl border border-slate-100 shadow-xs flex flex-col justify-between space-y-4 h-full self-start">
                      <div>
                        <h2 className="text-sm font-bold text-slate-800 mb-0.5">Quick Record Tool</h2>
                        <p className="text-[10px] text-slate-400">Post transaction records directly to your offline file database</p>
                      </div>
                      
                      <div className="pt-2">
                        <TransactionForm 
                          onAdd={handleAddTransaction} 
                          categories={staticCategories} 
                        />
                      </div>

                      <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 text-[10px] text-slate-400 leading-normal font-sans">
                        Any records written here immediately propagate to server, re-evaluating budget safety limits dynamically.
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'budgets' && (
                <BudgetLimits 
                  budgets={state.budgets} 
                  transactions={state.transactions}
                  profile={state.profile}
                  onSetBudget={handleSetBudgetLimit}
                />
              )}

              {activeTab === 'goals' && (
                <SavingsGoals 
                  goals={state.goals} 
                  profile={state.profile} 
                  onAddGoal={handleAddGoal}
                  onUpdateGoal={handleUpdateGoal}
                  onDeleteGoal={handleDeleteGoal}
                />
              )}

              {activeTab === 'ai' && (
                <SmartAdvisor profile={state.profile} />
              )}

              {activeTab === 'blueprint' && (
                <ArchitectureGuide />
              )}
            </motion.div>
          </AnimatePresence>
        </div>

      </main>

      {/* Global profile Settings Slideover Modal */}
      <AnimatePresence>
        {showSettings && (
          <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center z-50 p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-2xl border border-slate-100 shadow-2xl max-w-sm w-full overflow-hidden"
            >
              <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100 bg-slate-50">
                <h3 className="font-bold text-slate-800 text-sm">Account Settings</h3>
                <button 
                  onClick={() => setShowSettings(false)} 
                  className="text-slate-400 hover:text-slate-650 cursor-pointer text-sm"
                >
                  ✕
                </button>
              </div>

              <form onSubmit={handleSaveSettings} className="p-5 space-y-4">
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">Profile Name</label>
                  <input
                    type="text"
                    required
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    placeholder="Alex Johnson"
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs focus:ring-1 focus:ring-indigo-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">Primary Currency Symbol</label>
                  <select
                    value={editCurrency}
                    onChange={(e) => setEditCurrency(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 bg-white rounded-lg text-xs focus:ring-1 focus:ring-indigo-500 focus:outline-none cursor-pointer"
                  >
                    <option value="USD">USD ($)</option>
                    <option value="EUR">EUR (€)</option>
                    <option value="GBP">GBP (£)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5 font-sans">Monthly Target Income Level</label>
                  <input
                    type="number"
                    required
                    value={editIncomeTarget}
                    onChange={(e) => setEditIncomeTarget(e.target.value)}
                    placeholder="5000"
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs focus:ring-1 focus:ring-indigo-500 focus:outline-none"
                  />
                </div>

                <div className="pt-3 border-t border-slate-50 flex justify-end space-x-2">
                  <button
                    type="button"
                    onClick={() => setShowSettings(false)}
                    className="px-4 py-2 border border-slate-200 text-slate-500 rounded-lg text-xs font-semibold hover:bg-slate-50 cursor-pointer"
                  >
                    Close
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-lg cursor-pointer"
                  >
                    Save Changes
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Footer credits line */}
      <footer className="py-6 mt-12 border-t border-slate-100 bg-white/40">
        <div className="max-w-7xl mx-auto px-4 text-center text-[10px] text-slate-450 space-y-1.5">
          <p className="font-sans leading-none uppercase tracking-wider font-semibold">Apex Budget Assistant — Personal Wealth & Engineering Sandbox</p>
          <p className="font-mono text-slate-400">Powered by server-side Gemini 3.5 & local JSON database. Compliant full-stack deployment architecture ready.</p>
        </div>
      </footer>
    </div>
  );
}
