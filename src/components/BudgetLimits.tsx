/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { BudgetLimit, Transaction, UserProfile } from '../types';
import { ShieldCheck, ShieldAlert, Edit3, Save, Plus, AlertTriangle } from 'lucide-react';
import { motion } from 'motion/react';

interface BudgetLimitsProps {
  budgets: BudgetLimit[];
  transactions: Transaction[];
  profile: UserProfile;
  onSetBudget: (category: string, limit: number) => Promise<void>;
}

export default function BudgetLimits({ budgets, transactions, profile, onSetBudget }: BudgetLimitsProps) {
  const [editingCategory, setEditingCategory] = useState<string | null>(null);
  const [editLimit, setEditLimit] = useState('');
  
  // Custom Addition State
  const [newCategory, setNewCategory] = useState('Housing');
  const [newLimit, setNewLimit] = useState('');
  const [customCatInput, setCustomCatInput] = useState('');
  const [isCustom, setIsCustom] = useState(false);

  const { currency } = profile;

  // Format currency helper
  const formatVal = (num: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency === 'USD' ? 'USD' : currency === 'EUR' ? 'EUR' : 'GBP',
      maximumFractionDigits: 0
    }).format(num);
  };

  // Compile actual expenses by category
  const expensesByCategory = transactions
    .filter(t => t.type === 'expense')
    .reduce((acc: { [key: string]: number }, t) => {
      acc[t.category] = (acc[t.category] || 0) + t.amount;
      return acc;
    }, {});

  // Combine set budgets with any category that has active transactions but no set budget
  const allExpenseCategories = Array.from(new Set([
    ...budgets.map(b => b.category),
    ...Object.keys(expensesByCategory)
  ])).filter(c => c !== 'Salary' && c !== 'Side Hustle' && c !== 'Investments');

  const budgetItems = allExpenseCategories.map(cat => {
    const budget = budgets.find(b => b.category.toLowerCase() === cat.toLowerCase());
    const spent = expensesByCategory[cat] || 0;
    const limit = budget ? budget.limit : 0;
    const percentage = limit > 0 ? (spent / limit) * 100 : 0;

    return {
      category: cat,
      spent: Math.round(spent),
      limit: Math.round(limit),
      percentage: parseFloat(percentage.toFixed(1))
    };
  }).sort((a, b) => b.percentage - a.percentage); // Sort by highest overspending impact

  const handleSaveBudget = async (category: string, limitStr: string) => {
    const val = parseFloat(limitStr);
    if (isNaN(val) || val < 0) {
      alert("Please enter a valid non-negative number.");
      return;
    }
    await onSetBudget(category, val);
    setEditingCategory(null);
  };

  const handleAddBudget = async (e: React.FormEvent) => {
    e.preventDefault();
    const finalCat = isCustom ? customCatInput.trim() : newCategory;
    const limitVal = parseFloat(newLimit);

    if (!finalCat) {
      alert("Please select or enter a category name");
      return;
    }
    if (isNaN(limitVal) || limitVal < 0) {
      alert("Please enter a positive budget cap limit");
      return;
    }

    await onSetBudget(finalCat, limitVal);
    setNewLimit('');
    setCustomCatInput('');
    setIsCustom(false);
  };

  // Pre-seed category suggestions
  const presetSuggestions = ["Housing", "Food & Dining", "Transportation", "Utilities", "Entertainment", "Healthcare", "Shopping", "Education", "Travel", "Subscriptions", "Other"];

  return (
    <div id="budget-limits-root" className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* List of Category Budgets */}
      <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-xs lg:col-span-8">
        <div>
          <h2 className="text-base font-bold text-slate-800">Category Allowance Controls</h2>
          <p className="text-xs text-slate-400">Monitor and edit categorical allowance caps against active spending</p>
        </div>

        <div className="mt-6 space-y-5">
          {budgetItems.length > 0 ? (
            budgetItems.map((item) => {
              const isEditing = editingCategory === item.category;
              const isOver = item.percentage > 100;
              const isWarning = item.percentage >= 80 && item.percentage <= 100;
              
              // Define bar color
              let barColor = "bg-indigo-500";
              if (isOver) barColor = "bg-rose-500";
              else if (isWarning) barColor = "bg-amber-500";

              return (
                <div key={item.category} className="border border-slate-50 p-4 rounded-xl space-y-2.5">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <span className="text-xs font-bold text-slate-800">{item.category}</span>
                      {item.limit === 0 && (
                        <span className="text-[9px] bg-slate-100 text-slate-500 px-1.5 py-0.5 rounded-sm font-semibold flex items-center space-x-0.5">
                          <AlertTriangle className="w-2.5 h-2.5 text-amber-500" />
                          <span>Cap unconfigured</span>
                        </span>
                      )}
                      {isOver && (
                        <span className="text-[9px] bg-rose-50 text-rose-600 px-1.5 py-0.5 rounded-sm font-semibold flex items-center space-x-0.5 animate-pulse">
                          <ShieldAlert className="w-3 h-3" />
                          <span>Limit Exceeded</span>
                        </span>
                      )}
                      {!isOver && item.limit > 0 && !isWarning && (
                        <span className="text-[9px] bg-emerald-50 text-emerald-600 px-1.5 py-0.5 rounded-sm font-semibold flex items-center space-x-0.5">
                          <ShieldCheck className="w-3 h-3" />
                          <span>On Track</span>
                        </span>
                      )}
                    </div>

                    {/* Editor Action buttons */}
                    <div>
                      {isEditing ? (
                        <div className="flex items-center space-x-1.5">
                          <input
                            type="number"
                            className="w-18 px-1.5 py-0.5 text-xs border border-slate-300 rounded focus:outline-none focus:ring-1 focus:ring-indigo-500"
                            value={editLimit}
                            onChange={(e) => setEditLimit(e.target.value)}
                            placeholder="Limit"
                          />
                          <button
                            onClick={() => handleSaveBudget(item.category, editLimit)}
                            className="p-1 bg-emerald-50 text-emerald-600 rounded hover:bg-emerald-100 cursor-pointer"
                          >
                            <Save className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => {
                            setEditingCategory(item.category);
                            setEditLimit(item.limit.toString());
                          }}
                          className="p-1 hover:bg-slate-50 text-slate-400 hover:text-indigo-600 rounded cursor-pointer"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Limits summary display and Progress Bar */}
                  <div className="space-y-1.5">
                    <div className="flex justify-between items-end text-[11px]">
                      <span className="text-slate-500 font-medium">
                        Spent: <span className="font-semibold text-slate-700">{formatVal(item.spent)}</span>
                      </span>
                      <span className="text-slate-400">
                        {item.limit > 0 ? (
                          <>Limit: <span className="font-semibold text-slate-600">{formatVal(item.limit)}</span> ({item.percentage}%)</>
                        ) : (
                          "Set budget cap to track"
                        )}
                      </span>
                    </div>

                    {item.limit > 0 && (
                      <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                        <motion.div 
                          initial={{ width: 0 }}
                          animate={{ width: `${Math.min(100, item.percentage)}%` }}
                          transition={{ duration: 0.5, ease: 'easeOut' }}
                          className={`h-2 rounded-full ${barColor}`}
                        />
                      </div>
                    )}
                  </div>
                </div>
              );
            })
          ) : (
            <div className="p-8 text-center text-slate-400">
              <ShieldCheck className="w-12 h-12 stroke-1 text-slate-300 mx-auto mb-2" />
              <p className="text-sm font-semibold">No core expending categories found</p>
              <p className="text-xs text-slate-400">Add transactions under Expense types to populate budget progress monitoring.</p>
            </div>
          )}
        </div>
      </div>

      {/* Adjust Custom Budget Caps Sidebar */}
      <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-xs lg:col-span-4 self-start space-y-5">
        <div>
          <h2 className="text-sm font-bold text-slate-800">Assign Category Limit</h2>
          <p className="text-xs text-slate-400">Create target spending limits for your monthly budget plan</p>
        </div>

        <form onSubmit={handleAddBudget} className="space-y-4">
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Category Tag</label>
              <button
                type="button"
                onClick={() => setIsCustom(!isCustom)}
                className="text-[9px] text-indigo-600 font-bold hover:underline cursor-pointer"
              >
                {isCustom ? "Select category" : "Enter new tag"}
              </button>
            </div>

            {!isCustom ? (
              <select
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value)}
                className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-indigo-500"
              >
                {presetSuggestions.map(p => (
                  <option key={p} value={p}>{p}</option>
                ))}
              </select>
            ) : (
              <input
                type="text"
                required
                placeholder="Custom category (e.g. Subscriptions)"
                value={customCatInput}
                onChange={(e) => setCustomCatInput(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-indigo-500"
              />
            )}
          </div>

          <div>
            <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">Monthly Limit Threshold</label>
            <div className="relative">
              <span className="absolute left-3 top-2.5 text-xs text-slate-400 font-bold">$</span>
              <input
                type="number"
                required
                placeholder="400"
                value={newLimit}
                onChange={(e) => setNewLimit(e.target.value)}
                className="w-full pl-7 pr-3 py-2 border border-slate-200 rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-indigo-500"
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold shadow-xs flex items-center justify-center space-x-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Configure Cap Limit</span>
          </button>
        </form>
      </div>
    </div>
  );
}
