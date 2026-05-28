/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Transaction {
  id: string;
  amount: number;
  type: 'income' | 'expense';
  category: string;
  description: string;
  date: string; // YYYY-MM-DD
  notes?: string;
}

export interface BudgetLimit {
  category: string;
  limit: number;
}

export interface SavingsGoal {
  id: string;
  name: string;
  target: number;
  current: number;
  targetDate: string; // YYYY-MM-DD
  description?: string;
}

export interface UserProfile {
  name: string;
  currency: string;
  monthlyIncomeTarget: number;
}

export interface AIInsight {
  title: string;
  summary: string;
  recommendations: string[];
  savingsOpportunity: string;
  safetyScore: number; // 0-100 score of budget health
}

export interface DatabaseState {
  transactions: Transaction[];
  budgets: BudgetLimit[];
  goals: SavingsGoal[];
  profile: UserProfile;
}
