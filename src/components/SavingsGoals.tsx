/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { SavingsGoal, UserProfile } from '../types';
import { Target, TrendingUp, Calendar, Trash2, Plus, Sparkles, Check, ChevronRight } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface SavingsGoalsProps {
  goals: SavingsGoal[];
  profile: UserProfile;
  onAddGoal: (goal: Omit<SavingsGoal, 'id'>) => Promise<void>;
  onUpdateGoal: (id: string, fields: Partial<SavingsGoal>) => Promise<void>;
  onDeleteGoal: (id: string) => Promise<void>;
}

export default function SavingsGoals({ goals, profile, onAddGoal, onUpdateGoal, onDeleteGoal }: SavingsGoalsProps) {
  const [showAddModal, setShowAddModal] = useState(false);
  const [fundingGoalId, setFundingGoalId] = useState<string | null>(null);
  const [fundingAmount, setFundingAmount] = useState('');
  const [fundingType, setFundingType] = useState<'add' | 'withdraw'>('add');

  // New Goal Form State
  const [name, setName] = useState('');
  const [target, setTarget] = useState('');
  const [current, setCurrent] = useState('0');
  const [targetDate, setTargetDate] = useState('2026-12-31');
  const [description, setDescription] = useState('');

  const { currency } = profile;

  const formatVal = (num: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency === 'USD' ? 'USD' : currency === 'EUR' ? 'EUR' : 'GBP',
      maximumFractionDigits: 0
    }).format(num);
  };

  const calculateDaysLeft = (targetDateStr: string) => {
    const end = new Date(targetDateStr);
    const start = new Date(); // Dynamic client date
    const diffTime = end.getTime() - start.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays > 0 ? diffDays : 0;
  };

  const handleCreateGoal = async (e: React.FormEvent) => {
    e.preventDefault();
    const targetVal = parseFloat(target);
    const currentVal = parseFloat(current);

    if (!name.trim()) {
      alert("Please specify a goal name.");
      return;
    }
    if (isNaN(targetVal) || targetVal <= 0) {
      alert("Target amount must be positive.");
      return;
    }
    if (isNaN(currentVal) || currentVal < 0) {
      alert("Initial funding must be zero or positive.");
      return;
    }

    await onAddGoal({
      name: name.trim(),
      target: targetVal,
      current: currentVal,
      targetDate,
      description: description.trim() || undefined
    });

    setName('');
    setTarget('');
    setCurrent('0');
    setDescription('');
    setShowAddModal(false);
  };

  const handleFundingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fundingGoalId) return;

    const amt = parseFloat(fundingAmount);
    if (isNaN(amt) || amt <= 0) {
      alert("Please enter a positive transaction amount");
      return;
    }

    const selectGoal = goals.find(g => g.id === fundingGoalId);
    if (!selectGoal) return;

    let nextCurrent = selectGoal.current;
    if (fundingType === 'add') {
      nextCurrent += amt;
    } else {
      nextCurrent = Math.max(0, nextCurrent - amt);
    }

    await onUpdateGoal(fundingGoalId, { current: nextCurrent });
    setFundingGoalId(null);
    setFundingAmount('');
  };

  return (
    <div id="savings-goals-root" className="space-y-6">
      <div className="flex items-center justify-between border-b border-slate-50 pb-4">
        <div>
          <h2 className="text-base font-bold text-slate-800">Custom Savings Milestones</h2>
          <p className="text-xs text-slate-400">Allocate savings balances towards key personal and wealth-building targets</p>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="flex items-center space-x-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold py-2 px-3 rounded-lg shadow-xs cursor-pointer select-none"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Formulate Goal</span>
        </button>
      </div>

      {/* Grid of Active Goals */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {goals.map((goal) => {
          const ratio = Math.min(100, Math.round((goal.current / goal.target) * 100));
          const daysLeft = calculateDaysLeft(goal.targetDate);
          const completed = ratio >= 100;

          return (
            <div 
              key={goal.id} 
              className={`bg-white border rounded-2xl p-5 shadow-xs space-y-4 flex flex-col justify-between ${
                completed ? 'border-indigo-400' : 'border-slate-100'
              }`}
            >
              <div className="space-y-2">
                {/* Header */}
                <div className="flex items-start justify-between">
                  <div className="flex items-center space-x-2.5">
                    <div className={`p-2 rounded-xl ${completed ? 'bg-indigo-50 text-indigo-600' : 'bg-slate-50 text-slate-500'}`}>
                      <Target className="w-4 h-4" />
                    </div>
                    <div>
                      <h3 className="text-xs font-bold text-slate-800">{goal.name}</h3>
                      <p className="text-[10px] text-slate-400 font-medium">By {goal.targetDate} ({daysLeft} days left)</p>
                    </div>
                  </div>
                  <button 
                    onClick={() => onDeleteGoal(goal.id)}
                    className="p-1 text-slate-300 hover:text-rose-500 rounded transition-colors cursor-pointer"
                    title="Remove goal"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                {goal.description && (
                  <p className="text-[10px] text-slate-400 font-sans leading-relaxed">{goal.description}</p>
                )}
              </div>

              {/* Progress Gauges */}
              <div className="space-y-1.5 mt-3">
                <div className="flex justify-between items-end text-[10px]">
                  <span className="font-semibold text-slate-700">{formatVal(goal.current)} accumulated</span>
                  <span className="text-slate-400 font-medium">Target: {formatVal(goal.target)} ({ratio}%)</span>
                </div>
                {/* Progress bar */}
                <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
                  <div 
                    className="bg-indigo-600 h-2.5 rounded-full transition-all duration-500"
                    style={{ width: `${ratio}%` }}
                  />
                </div>
              </div>

              {/* Quick Fund Buttons */}
              <div className="pt-3.5 border-t border-slate-50 flex space-x-2 mt-4">
                <button
                  onClick={() => {
                    setFundingGoalId(goal.id);
                    setFundingType('add');
                  }}
                  className="flex-1 py-1 px-2.5 bg-slate-50 hover:bg-slate-100 text-slate-600 rounded-lg text-[10px] font-bold flex items-center justify-center space-x-1 transition-all cursor-pointer"
                >
                  <TrendingUp className="w-3.5 h-3.5 text-emerald-500" />
                  <span>Allocate Funds</span>
                </button>
                <button
                  onClick={() => {
                    setFundingGoalId(goal.id);
                    setFundingType('withdraw');
                  }}
                  className="py-1 px-2.5 bg-slate-50 hover:bg-rose-50 text-slate-400 hover:text-rose-600 rounded-lg text-[10px] font-bold flex items-center justify-center transition-all cursor-pointer"
                >
                  <span>Withdraw</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Goal Creator Modal */}
      <AnimatePresence>
        {showAddModal && (
          <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center z-50 p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-2xl border border-slate-100 shadow-xl overflow-hidden max-w-md w-full"
            >
              <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100 bg-slate-50">
                <h3 className="font-bold text-slate-800 text-sm">Formulate Savings Milestone</h3>
                <button onClick={() => setShowAddModal(false)} className="text-slate-400 hover:text-slate-650 cursor-pointer">✕</button>
              </div>

              <form onSubmit={handleCreateGoal} className="p-5 space-y-4">
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">Milestone Name</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Vacation Fund, House Downpayment"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs focus:ring-1 focus:ring-indigo-500 focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">Target Cap</label>
                    <input
                      type="number"
                      required
                      value={target}
                      onChange={(e) => setTarget(e.target.value)}
                      placeholder="5000"
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs focus:ring-1 focus:ring-indigo-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">Initial Seed</label>
                    <input
                      type="number"
                      value={current}
                      onChange={(e) => setCurrent(e.target.value)}
                      placeholder="0"
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs focus:ring-1 focus:ring-indigo-500 focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">Target Completion Date</label>
                  <input
                    type="date"
                    required
                    value={targetDate}
                    onChange={(e) => setTargetDate(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs focus:ring-1 focus:ring-indigo-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">Supporting Context</label>
                  <textarea
                    rows={2}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Describe why this checkpoint matters..."
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs focus:ring-1 focus:ring-indigo-500 focus:outline-none font-sans"
                  />
                </div>

                <div className="pt-3 border-t border-slate-50 flex justify-end space-x-2">
                  <button
                    type="button"
                    onClick={() => setShowAddModal(false)}
                    className="px-4 py-2 border border-slate-200 text-slate-500 rounded-lg text-xs font-semibold hover:bg-slate-50 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-lg cursor-pointer"
                  >
                    Incorporate Goal
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Goal Funding Modal */}
      <AnimatePresence>
        {fundingGoalId && (
          <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center z-50 p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-2xl border border-slate-100 shadow-xl overflow-hidden max-w-sm w-full"
            >
              <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100 bg-slate-50">
                <h3 className="font-bold text-slate-800 text-sm">
                  {fundingType === 'add' ? "Allocate Surplus Funds" : "Draw Capital"}
                </h3>
                <button onClick={() => setFundingGoalId(null)} className="text-slate-400 hover:text-slate-650 cursor-pointer">✕</button>
              </div>

              <form onSubmit={handleFundingSubmit} className="p-5 space-y-4">
                <p className="text-[11px] text-slate-400 leading-normal">
                  Adjust savings account holdings. Allocating capital helps track targets without affecting overall cash ledger logs.
                </p>

                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">Adjustment Amount</label>
                  <div className="relative">
                    <span className="absolute left-3 top-2.5 text-xs text-slate-400 font-bold">$</span>
                    <input
                      type="number"
                      required
                      placeholder="100"
                      value={fundingAmount}
                      onChange={(e) => setFundingAmount(e.target.value)}
                      className="w-full pl-7 pr-3 py-2 border border-slate-200 rounded-lg text-xs focus:ring-1 focus:ring-indigo-500 focus:outline-none"
                    />
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-50 flex justify-end space-x-2">
                  <button
                    type="button"
                    onClick={() => setFundingGoalId(null)}
                    className="px-4 py-2 border border-slate-200 text-slate-500 rounded-lg text-xs font-semibold hover:bg-slate-50 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className={`px-4 py-2 text-white text-xs font-bold rounded-lg cursor-pointer ${
                      fundingType === 'add' ? 'bg-emerald-600 hover:bg-emerald-700' : 'bg-indigo-600 hover:bg-indigo-700'
                    }`}
                  >
                    {fundingType === 'add' ? "Seed Holdings" : "Draw Funds"}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
