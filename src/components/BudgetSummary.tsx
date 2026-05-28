/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';
import { Transaction, UserProfile } from '../types';
import { TrendingUp, TrendingDown, DollarSign, Percent, Wallet, PieChartIcon, Presentation } from 'lucide-react';
import { motion } from 'motion/react';

interface BudgetSummaryProps {
  transactions: Transaction[];
  profile: UserProfile;
}

export default function BudgetSummary({ transactions, profile }: BudgetSummaryProps) {
  const [chartView, setChartView] = useState<'cashflow' | 'categories'>('cashflow');

  const { currency } = profile;

  // Calculate Metrics
  const totalIncome = transactions
    .filter(t => t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0);

  const totalExpense = transactions
    .filter(t => t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0);

  const netSavings = totalIncome - totalExpense;
  
  // Calculate Savings Rate: (Savings / Income) * 100
  const savingsRate = totalIncome > 0 ? (netSavings / totalIncome) * 100 : 0;
  const normalizedSavingsRate = Math.max(0, parseFloat(savingsRate.toFixed(1)));

  // Format currency helper
  const formatVal = (num: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency === 'USD' ? 'USD' : currency === 'EUR' ? 'EUR' : 'GBP',
      maximumFractionDigits: 0
    }).format(num);
  };

  // Group expenses by category for Pie Chart
  const expenseByCategory = transactions
    .filter(t => t.type === 'expense')
    .reduce((acc: { [key: string]: number }, t) => {
      acc[t.category] = (acc[t.category] || 0) + t.amount;
      return acc;
    }, {});

  const pieData = Object.entries(expenseByCategory).map(([name, value]) => ({
    name,
    value: Math.round(value)
  })).sort((a, b) => b.value - a.value);

  // Group transactions by date for Area Chart (Cashflow Trend in May 2026)
  // Let's group last 30 days chronologically
  const sortedTx = [...transactions].sort((a, b) => a.date.localeCompare(b.date));
  
  // Create cumulative balance timeline
  let runningBalance = 0;
  const timelineData = sortedTx.map(t => {
    if (t.type === 'income') {
      runningBalance += t.amount;
    } else {
      runningBalance -= t.amount;
    }
    return {
      date: new Date(t.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      balance: Math.round(runningBalance),
      amount: t.amount,
      type: t.type,
      description: t.description
    };
  });

  // Recharts color palette
  const COLORS = ['#6366f1', '#ec4899', '#f59e0b', '#10b981', '#3b82f6', '#8b5cf6', '#ef4444', '#64748b'];

  return (
    <div id="budget-summary-root" className="space-y-6">
      {/* Top 4 Metrics Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Metric 1: Total Balance */}
        <motion.div
          whileHover={{ y: -2 }}
          className="bg-white p-5 rounded-2xl border border-slate-100 shadow-xs flex items-center space-x-4"
        >
          <div className="p-3 bg-indigo-50 rounded-xl text-indigo-600">
            <Wallet className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-medium text-slate-400 uppercase tracking-wider">Net Balance</p>
            <h3 className={`text-2xl font-bold tracking-tight mt-1 ${netSavings >= 0 ? 'text-slate-800' : 'text-rose-600'}`}>
              {formatVal(netSavings)}
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              Current ledger cash liquidity
            </p>
          </div>
        </motion.div>

        {/* Metric 2: Total Income */}
        <motion.div
          whileHover={{ y: -2 }}
          className="bg-white p-5 rounded-2xl border border-slate-100 shadow-xs flex items-center space-x-4"
        >
          <div className="p-3 bg-emerald-50 rounded-xl text-emerald-600">
            <TrendingUp className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-medium text-slate-400 uppercase tracking-wider">Total Inflow</p>
            <h3 className="text-2xl font-bold tracking-tight mt-1 text-slate-800">
              {formatVal(totalIncome)}
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              Target: <span className="font-semibold">{formatVal(profile.monthlyIncomeTarget)}</span>
            </p>
          </div>
        </motion.div>

        {/* Metric 3: Total Expenses */}
        <motion.div
          whileHover={{ y: -2 }}
          className="bg-white p-5 rounded-2xl border border-slate-100 shadow-xs flex items-center space-x-4"
        >
          <div className="p-3 bg-rose-50 rounded-xl text-rose-600">
            <TrendingDown className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-medium text-slate-400 uppercase tracking-wider">Total Spending</p>
            <h3 className="text-2xl font-bold tracking-tight mt-1 text-slate-800">
              {formatVal(totalExpense)}
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              Across <span className="font-semibold">{pieData.length}</span> categories
            </p>
          </div>
        </motion.div>

        {/* Metric 4: Savings Rate */}
        <motion.div
          whileHover={{ y: -2 }}
          className="bg-white p-5 rounded-2xl border border-slate-100 shadow-xs flex items-center space-x-4"
        >
          <div className="p-3 bg-amber-50 rounded-xl text-amber-600">
            <Percent className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-medium text-slate-400 uppercase tracking-wider">Savings Rate</p>
            <h3 className="text-2xl font-bold tracking-tight mt-1 text-slate-800">
              {normalizedSavingsRate}%
            </h3>
            <div className="w-24 bg-slate-100 h-1.5 rounded-full mt-2 overflow-hidden">
              <div 
                className="bg-amber-500 h-1.5 rounded-full" 
                style={{ width: `${Math.min(100, normalizedSavingsRate)}%` }}
              />
            </div>
          </div>
        </motion.div>
      </div>

      {/* Main Charts Widget */}
      <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between border-b border-slate-50 pb-5 mb-5 gap-3">
          <div>
            <h2 className="text-lg font-bold text-slate-800">Financial Visualizer Analytics</h2>
            <p className="text-xs text-slate-400">Track dynamic cash flow timeline and breakdown proportions</p>
          </div>
          {/* Chart View Selector */}
          <div className="flex bg-slate-50 p-1 rounded-xl self-start sm:self-center">
            <button
              onClick={() => setChartView('cashflow')}
              className={`flex items-center space-x-2 px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-all ${
                chartView === 'cashflow' 
                  ? 'bg-white text-indigo-600 shadow-xs' 
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <Presentation className="w-3.5 h-3.5" />
              <span>Cumulative Assets</span>
            </button>
            <button
              onClick={() => setChartView('categories')}
              className={`flex items-center space-x-2 px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-all ${
                chartView === 'categories' 
                  ? 'bg-white text-indigo-600 shadow-xs' 
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <PieChartIcon className="w-3.5 h-3.5" />
              <span>Expense Categories</span>
            </button>
          </div>
        </div>

        {/* Chart Window */}
        <div className="h-[320px]">
          {chartView === 'cashflow' ? (
            timelineData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={timelineData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorBalance" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#6366f1" stopOpacity={0.2}/>
                      <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis 
                    dataKey="date" 
                    tick={{ fontSize: 10, fill: '#94a3b8' }}
                    stroke="#cbd5e1"
                  />
                  <YAxis 
                    tick={{ fontSize: 10, fill: '#94a3b8' }}
                    stroke="#cbd5e1"
                  />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: '#1e293b', 
                      borderRadius: '12px', 
                      border: 'none', 
                      color: '#f8fafc',
                      fontSize: '11px',
                      fontFamily: 'monospace'
                    }} 
                  />
                  <Area 
                    type="monotone" 
                    dataKey="balance" 
                    stroke="#6366f1" 
                    strokeWidth={2}
                    fillOpacity={1} 
                    fill="url(#colorBalance)" 
                    name="Net Cashflow"
                  />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center text-slate-400 py-12">
                <Wallet className="w-12 h-12 stroke-1 text-slate-300 mb-3" />
                <p className="text-sm font-medium">No ledger records found on date filters</p>
                <p className="text-xs text-slate-400 mt-1">Add details below to kick off cumulative visualization.</p>
              </div>
            )
          ) : (
            pieData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="45%"
                    innerRadius={65}
                    outerRadius={100}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(value) => [formatVal(value as number), 'Total Spent']}
                    contentStyle={{ borderRadius: '12px', fontSize: '11px' }}
                  />
                  <Legend 
                    verticalAlign="bottom" 
                    height={36}
                    iconSize={8}
                    iconType="circle"
                    wrapperStyle={{ fontSize: '11px', color: '#64748b' }}
                  />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center text-slate-400 py-12">
                <PieChartIcon className="w-12 h-12 stroke-1 text-slate-300 mb-3" />
                <p className="text-sm font-medium">No expenses recorded yet</p>
                <p className="text-xs text-slate-400 mt-1">Add transactions marked as "Expense" to generate slice breakdown.</p>
              </div>
            )
          )}
        </div>
      </div>
    </div>
  );
}
