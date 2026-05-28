/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { Transaction, UserProfile } from '../types';
import { Search, Filter, Trash2, ArrowUpRight, ArrowDownLeft, SlidersHorizontal, Calendar } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface TransactionListProps {
  transactions: Transaction[];
  profile: UserProfile;
  onDelete: (id: string) => Promise<void>;
}

export default function TransactionList({ transactions, profile, onDelete }: TransactionListProps) {
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<'all' | 'income' | 'expense'>('all');
  const [categoryFilter, setCategoryFilter] = useState('all');

  const { currency } = profile;

  // Format currency helper
  const formatVal = (num: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency === 'USD' ? 'USD' : currency === 'EUR' ? 'EUR' : 'GBP',
    }).format(num);
  };

  // Get distinct categories present in active dataset
  const uniqueCategories = Array.from(new Set(transactions.map(t => t.category))).sort();

  // Filter transactions
  const filteredTx = transactions.filter(t => {
    const matchesSearch = t.description.toLowerCase().includes(search.toLowerCase()) || 
                          (t.notes || '').toLowerCase().includes(search.toLowerCase());
    const matchesType = typeFilter === 'all' || t.type === typeFilter;
    const matchesCategory = categoryFilter === 'all' || t.category === categoryFilter;
    return matchesSearch && matchesType && matchesCategory;
  });

  return (
    <div id="transaction-list-root" className="bg-white rounded-2xl border border-slate-100 shadow-xs overflow-hidden">
      {/* Filters Toolbar */}
      <div className="p-5 border-b border-slate-100 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-slate-800">Transaction Registry</h2>
            <p className="text-xs text-slate-400">Search, filter, and audit all transaction records ({filteredTx.length} items)</p>
          </div>
        </div>

        {/* Search & Filter Inputs */}
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 pt-1">
          {/* Search bar */}
          <div className="relative sm:col-span-5">
            <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search description, notes or vendor..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-2 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 font-sans"
            />
          </div>

          {/* Type Filter */}
          <div className="relative sm:col-span-3">
            <SlidersHorizontal className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value as any)}
              className="w-full pl-9 pr-3 py-2 bg-white border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 cursor-pointer"
            >
              <option value="all">All Types</option>
              <option value="income">Income (+)</option>
              <option value="expense">Expenses (-)</option>
            </select>
          </div>

          {/* Category Filter */}
          <div className="relative sm:col-span-4">
            <Filter className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="w-full pl-9 pr-3 py-2 bg-white border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 cursor-pointer"
            >
              <option value="all">All Categories</option>
              {uniqueCategories.map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Transaction Feed */}
      <div className="divide-y divide-slate-50 max-h-[380px] overflow-y-auto">
        {filteredTx.length > 0 ? (
          <AnimatePresence initial={false}>
            {filteredTx.map((tx) => (
              <motion.div
                key={tx.id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex items-center justify-between px-5 py-4 hover:bg-slate-50/50 transition-colors"
              >
                {/* Visual Icon Badge */}
                <div className="flex items-center space-x-3 min-w-0 mr-4">
                  <div className={`p-2.5 rounded-xl flex-shrink-0 ${
                    tx.type === 'income' 
                      ? 'bg-emerald-50 text-emerald-600' 
                      : 'bg-rose-50 text-rose-600'
                  }`}>
                    {tx.type === 'income' ? <ArrowUpRight className="w-4 h-4" /> : <ArrowDownLeft className="w-4 h-4" />}
                  </div>
                  <div className="min-w-0">
                    <h4 className="text-xs font-bold text-slate-800 truncate">{tx.description}</h4>
                    <div className="flex items-center space-x-2 mt-0.5">
                      <span className="text-[10px] bg-slate-100 text-slate-500 px-2 py-0.5 rounded-full font-semibold">
                        {tx.category}
                      </span>
                      <span className="text-[10px] text-slate-400 flex items-center space-x-1">
                        <Calendar className="w-3 h-3 flex-shrink-0" />
                        <span>{tx.date}</span>
                      </span>
                    </div>
                    {tx.notes && (
                      <p className="text-[10px] text-slate-400 italic truncate mt-1">
                        Notes: {tx.notes}
                      </p>
                    )}
                  </div>
                </div>

                {/* Amount and Action */}
                <div className="flex items-center space-x-4 flex-shrink-0">
                  <div className="text-right">
                    <span className={`text-xs font-bold ${
                      tx.type === 'income' ? 'text-emerald-600' : 'text-rose-500'
                    }`}>
                      {tx.type === 'income' ? '+' : '-'}{formatVal(tx.amount)}
                    </span>
                  </div>
                  <button
                    onClick={() => onDelete(tx.id)}
                    className="p-1.5 text-slate-400 hover:text-rose-500 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                    title="Delete record"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        ) : (
          <div className="py-12 flex flex-col items-center justify-center text-slate-400">
            <Search className="w-8 h-8 stroke-1 text-slate-300 mb-2" />
            <p className="text-xs font-semibold">No transaction records match filters</p>
            <p className="text-[10px] text-slate-400 mt-1">Refine your keyword search or active selections</p>
          </div>
        )}
      </div>
    </div>
  );
}
