/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import fs from 'fs';
import path from 'path';
import { DatabaseState, Transaction, BudgetLimit, SavingsGoal, UserProfile } from '../src/types';

const DB_FILE = path.join(process.cwd(), 'budget_db.json');

const DEFAULT_PROFILE: UserProfile = {
  name: "Alex Johnson",
  currency: "USD",
  monthlyIncomeTarget: 5000
};

const DEFAULT_BUDGETS: BudgetLimit[] = [
  { category: "Housing", limit: 1800 },
  { category: "Food & Dining", limit: 500 },
  { category: "Transportation", limit: 350 },
  { category: "Utilities", limit: 250 },
  { category: "Entertainment", limit: 200 },
  { category: "Healthcare", limit: 150 },
  { category: "Shopping", limit: 300 },
  { category: "Other", limit: 200 }
];

const DEFAULT_GOALS: SavingsGoal[] = [
  {
    id: "goal-1",
    name: "Emergency Fund",
    target: 10000,
    current: 4500,
    targetDate: "2026-12-31",
    description: "3-6 months of essential living expenses tucked safely away."
  },
  {
    id: "goal-2",
    name: "European Vacation",
    target: 3500,
    current: 1200,
    targetDate: "2026-09-15",
    description: "Autumn trip exploring cities, history, and culinary sights."
  }
];

// Seed realistic transactions for May 2026 (current month)
const DEFAULT_TRANSACTIONS: Transaction[] = [
  {
    id: "tx-1",
    amount: 3200,
    type: "income",
    category: "Salary",
    description: "Monthly Tech Corp Paycheck",
    date: "2026-05-01",
    notes: "Base salary after tax"
  },
  {
    id: "tx-2",
    amount: 1500,
    type: "expense",
    category: "Housing",
    description: "Apartment Rent Payment",
    date: "2026-05-02",
    notes: "Includes building security fee"
  },
  {
    id: "tx-3",
    amount: 85,
    type: "expense",
    category: "Utilities",
    description: "County Power & Electric Grid",
    date: "2026-05-04",
    notes: "Slightly higher due to climate control"
  },
  {
    id: "tx-4",
    amount: 124.50,
    type: "expense",
    category: "Food & Dining",
    description: "Whole Foods Groceries Bulk",
    date: "2026-05-08",
    notes: "Pantry restocking and fresh greens"
  },
  {
    id: "tx-5",
    amount: 45,
    type: "expense",
    category: "Transportation",
    description: "Shell Gas Refill Station",
    date: "2026-05-10",
  },
  {
    id: "tx-6",
    amount: 450,
    type: "income",
    category: "Side Hustle",
    description: "Web Design Freelance Client",
    date: "2026-05-12",
  },
  {
    id: "tx-7",
    amount: 68.20,
    type: "expense",
    category: "Food & Dining",
    description: "Gourmet Italian Dinner With Friends",
    date: "2026-05-15",
    notes: "Splitting tabs"
  },
  {
    id: "tx-8",
    amount: 120,
    type: "expense",
    category: "Entertainment",
    description: "Concert Ticket - Jazz Festival",
    date: "2026-05-18",
  },
  {
    id: "tx-9",
    amount: 15.99,
    type: "expense",
    category: "Entertainment",
    description: "Movie Streaming Service",
    date: "2026-05-20",
  },
  {
    id: "tx-10",
    amount: 82.35,
    type: "expense",
    category: "Shopping",
    description: "Ergonomic Desk Accessories",
    date: "2026-05-22",
    notes: "Wrist cushion and custom stand"
  },
  {
    id: "tx-11",
    amount: 110,
    type: "expense",
    category: "Food & Dining",
    description: "Weekly Grocery Replenish",
    date: "2026-05-25",
  },
  {
    id: "tx-12",
    amount: 35,
    type: "expense",
    category: "Other",
    description: "Charity Donation",
    date: "2026-05-27",
    notes: "Monthly contribution to animal shelter"
  }
];

export class FileDatabase {
  private state: DatabaseState;

  constructor() {
    this.state = this.load();
  }

  private load(): DatabaseState {
    try {
      if (fs.existsSync(DB_FILE)) {
        const fileContent = fs.readFileSync(DB_FILE, 'utf8');
        const parsed = JSON.parse(fileContent);
        // Clean migration checks
        if (parsed.transactions && parsed.budgets && parsed.goals && parsed.profile) {
          return parsed as DatabaseState;
        }
      }
    } catch (e) {
      console.error("Failed to load schema from budget_db.json, falling back to defaults", e);
    }

    const defaultState: DatabaseState = {
      transactions: DEFAULT_TRANSACTIONS,
      budgets: DEFAULT_BUDGETS,
      goals: DEFAULT_GOALS,
      profile: DEFAULT_PROFILE
    };

    this.persist(defaultState);
    return defaultState;
  }

  private persist(state: DatabaseState) {
    try {
      fs.writeFileSync(DB_FILE, JSON.stringify(state, null, 2), 'utf8');
    } catch (e) {
      console.error("Failed to write schema to budget_db.json", e);
    }
  }

  public getFullState(): DatabaseState {
    return this.state;
  }

  // Transactions
  public addTransaction(tx: Omit<Transaction, 'id'>): Transaction {
    const newTx: Transaction = {
      ...tx,
      id: `tx-${Date.now()}`
    };
    this.state.transactions.unshift(newTx); // Insert at beginning
    this.persist(this.state);
    return newTx;
  }

  public updateTransaction(id: string, updatedFields: Partial<Transaction>): Transaction | null {
    const idx = this.state.transactions.findIndex(t => t.id === id);
    if (idx === -1) return null;

    const updatedTx = {
      ...this.state.transactions[idx],
      ...updatedFields,
      id // Prevent ID hijacking
    };

    this.state.transactions[idx] = updatedTx;
    this.persist(this.state);
    return updatedTx;
  }

  public deleteTransaction(id: string): boolean {
    const initialLen = this.state.transactions.length;
    this.state.transactions = this.state.transactions.filter(t => t.id !== id);
    const deleted = this.state.transactions.length < initialLen;
    if (deleted) {
      this.persist(this.state);
    }
    return deleted;
  }

  // Budgets
  public setBudgets(budgets: BudgetLimit[]) {
    this.state.budgets = budgets;
    this.persist(this.state);
  }

  public addOrUpdateBudget(category: string, limit: number): BudgetLimit {
    const idx = this.state.budgets.findIndex(b => b.category.toLowerCase() === category.toLowerCase());
    if (idx !== -1) {
      this.state.budgets[idx].limit = limit;
    } else {
      this.state.budgets.push({ category, limit });
    }
    this.persist(this.state);
    return { category, limit };
  }

  // Goals
  public addGoal(goal: Omit<SavingsGoal, 'id'>): SavingsGoal {
    const newGoal: SavingsGoal = {
      ...goal,
      id: `goal-${Date.now()}`
    };
    this.state.goals.push(newGoal);
    this.persist(this.state);
    return newGoal;
  }

  public updateGoal(id: string, updatedFields: Partial<SavingsGoal>): SavingsGoal | null {
    const idx = this.state.goals.findIndex(g => g.id === id);
    if (idx === -1) return null;

    const updatedGoal = {
      ...this.state.goals[idx],
      ...updatedFields,
      id
    };

    this.state.goals[idx] = updatedGoal;
    this.persist(this.state);
    return updatedGoal;
  }

  public deleteGoal(id: string): boolean {
    const initialLen = this.state.goals.length;
    this.state.goals = this.state.goals.filter(g => g.id !== id);
    const deleted = this.state.goals.length < initialLen;
    if (deleted) {
      this.persist(this.state);
    }
    return deleted;
  }

  // Profile
  public updateProfile(profile: UserProfile) {
    this.state.profile = profile;
    this.persist(this.state);
  }
}
