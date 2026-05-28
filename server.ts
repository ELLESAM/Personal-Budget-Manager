/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import 'dotenv/config';
import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type } from '@google/genai';
import { FileDatabase } from './server/database';

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize file database
const db = new FileDatabase();

// Lazy-load Gemini integration to handle missing API keys gracefully
let aiClient: GoogleGenAI | null = null;

function getAIClient(): GoogleGenAI | null {
  if (!aiClient) {
    const key = process.env.GEMINI_API_KEY;
    if (key && key !== 'MY_GEMINI_API_KEY') {
      aiClient = new GoogleGenAI({
        apiKey: key,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          }
        }
      });
    } else {
      console.warn("GEMINI_API_KEY environment variable is not defined or is placeholder. AI insights will use fallback advice.");
    }
  }
  return aiClient;
}

// ------------------------------------------------------------------
// API ENDPOINTS
// ------------------------------------------------------------------

// Get global application budget state (profile, budgets, transactions, goals)
app.get('/api/state', (req, res) => {
  try {
    const state = db.getFullState();
    res.json(state);
  } catch (error) {
    res.status(500).json({ error: "Failed to reload budget database" });
  }
});

// Create new transaction
app.post('/api/transactions', (req, res) => {
  try {
    const { amount, type, category, description, date, notes } = req.body;
    if (!amount || !type || !category || !description || !date) {
      return res.status(400).json({ error: "Required fields are missing" });
    }
    const tx = db.addTransaction({
      amount: parseFloat(amount),
      type,
      category,
      description,
      date,
      notes: notes || ""
    });
    res.json(tx);
  } catch (error) {
    res.status(500).json({ error: "Failed to post transaction" });
  }
});

// Update transaction
app.put('/api/transactions/:id', (req, res) => {
  try {
    const tx = db.updateTransaction(req.params.id, req.body);
    if (!tx) {
      return res.status(404).json({ error: "Transaction not found" });
    }
    res.json(tx);
  } catch (error) {
    res.status(500).json({ error: "Failed to update transaction" });
  }
});

// Delete transaction
app.delete('/api/transactions/:id', (req, res) => {
  try {
    const deleted = db.deleteTransaction(req.params.id);
    if (!deleted) {
      return res.status(404).json({ error: "Transaction not found" });
    }
    res.json({ success: true, id: req.params.id });
  } catch (error) {
    res.status(500).json({ error: "Failed to delete transaction" });
  }
});

// Update budget limit for a category
app.post('/api/budgets', (req, res) => {
  try {
    const { category, limit } = req.body;
    if (!category || limit === undefined) {
      return res.status(400).json({ error: "Category and limit are required" });
    }
    const updated = db.addOrUpdateBudget(category, parseFloat(limit));
    res.json(updated);
  } catch (error) {
    res.status(500).json({ error: "Failed to update budget cap" });
  }
});

// Add savings goal
app.post('/api/goals', (req, res) => {
  try {
    const { name, target, current, targetDate, description } = req.body;
    if (!name || target === undefined || current === undefined || !targetDate) {
      return res.status(400).json({ error: "Required fields are missing" });
    }
    const goal = db.addGoal({
      name,
      target: parseFloat(target),
      current: parseFloat(current),
      targetDate,
      description: description || ""
    });
    res.json(goal);
  } catch (error) {
    res.status(500).json({ error: "Failed to write savings goal" });
  }
});

// Update savings progress or goals details
app.put('/api/goals/:id', (req, res) => {
  try {
    const goal = db.updateGoal(req.params.id, req.body);
    if (!goal) {
      return res.status(404).json({ error: "Goal not found" });
    }
    res.json(goal);
  } catch (error) {
    res.status(500).json({ error: "Failed to update goal" });
  }
});

// Delete savings goal
app.delete('/api/goals/:id', (req, res) => {
  try {
    const deleted = db.deleteGoal(req.params.id);
    if (!deleted) {
      return res.status(404).json({ error: "Goal not found" });
    }
    res.json({ success: true, id: req.params.id });
  } catch (error) {
    res.status(500).json({ error: "Failed to delete savings goal" });
  }
});

// Update Profile
app.post('/api/profile', (req, res) => {
  try {
    const { name, currency, monthlyIncomeTarget } = req.body;
    db.updateProfile({
      name: name || "User",
      currency: currency || "USD",
      monthlyIncomeTarget: monthlyIncomeTarget ? parseFloat(monthlyIncomeTarget) : 0
    });
    res.json(db.getFullState().profile);
  } catch (error) {
    res.status(500).json({ error: "Failed to update settings" });
  }
});

// AI INSIGHTS GENERATION (Structured output via gemini-3.5-flash)
app.post('/api/insights', async (req, res) => {
  try {
    const state = db.getFullState();
    const ai = getAIClient();

    if (!ai) {
      // Elegant fallback response if API key is not present
      return res.json({
        title: "AI Budget Optimization Engine (Preview Mode)",
        summary: "You are currently running in Offline Preview Mode because no active GEMINI_API_KEY was found in your workspace environment secrets. I've compiled local heuristics-based advice instead.",
        recommendations: [
          `Housing costs represent a substantial portion of your monthly transactions. Try keeping fixed rent below 40% of target income ($${state.profile.monthlyIncomeTarget}).`,
          "Dining and groceries are categories that are easily trimmed. Stacking multiple shopping trips can reveal up to 15% hidden leakage.",
          "Keep building up those active savings goals. Your Emergency Fund goal is a critical component of personal safety nets."
        ],
        savingsOpportunity: "Approx. $150 - $300 monthly by cooking at home and bundling service subscriptions.",
        safetyScore: 78
      });
    }

    const { transactions, budgets, goals, profile } = state;

    // Build context summary
    const totalIncome = transactions.filter(t => t.type === 'income').reduce((acc, t) => acc + t.amount, 0);
    const totalExpense = transactions.filter(t => t.type === 'expense').reduce((acc, t) => acc + t.amount, 0);
    const netSavings = totalIncome - totalExpense;

    const budgetCaps = budgets.map(b => `${b.category}: Cap limit ${profile.currency} ${b.limit}`).join(", ");
    const recentTx = transactions.slice(0, 15).map(t => `${t.date} (${t.category}) ${t.description}: ${t.type === 'income' ? '+' : '-'}${profile.currency}${t.amount}`).join("; ");
    const visualGoals = goals.map(g => `${g.name}: progress ${profile.currency}${g.current}/${g.target} by ${g.targetDate}`).join(", ");

    const promptMessage = `
    Analyze this financial snapshot for user ${profile.name}:
    - Target Monthly Income: ${profile.currency} ${profile.monthlyIncomeTarget}
    - Realized Monthly Income (from transactions): ${profile.currency} ${totalIncome}
    - Total Monthly Spending: ${profile.currency} ${totalExpense}
    - Current Net Cashflow: ${profile.currency} ${netSavings}

    Budget Category Limits configured:
    [${budgetCaps}]

    Active Savings Goals:
    [${visualGoals}]

    Recent 15 transaction records:
    [${recentTx}]

    Perform deep financial review. Formulate concrete tailored advice to find hidden leakages, suggest cost optimization, and increase savings rates. Calculate a 'safetyScore' (0 to 100) based on how well spending aligns with budget caps and whether savings rates are positive.
    `;

    const systemPrompt = `You are an elite, highly experienced certified personal financial advisor and budgeting expert. Look at the structured financial data and generate professional, clear, action-oriented advisory insights. Provide precise financial calculations. Ensure your recommendations are specific to their transactions. Your response must match the requested JSON format exactly.`;

    const aiRes = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: promptMessage,
      config: {
        systemInstruction: systemPrompt,
        temperature: 0.2, // Keep it highly analytical
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: {
              type: Type.STRING,
              description: "A motivating and professional title for this budget review."
            },
            summary: {
              type: Type.STRING,
              description: "High-level summary of the user's current cashflow, budget health, and visual trajectory."
            },
            recommendations: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "Exactly 3 distinct, highly action-oriented, personalized strategies targeting specific transactions or category capping."
            },
            savingsOpportunity: {
              type: Type.STRING,
              description: "Precisely calculated monthly sum they can recover (e.g. '$200 - $350') and what category to claw it back from."
            },
            safetyScore: {
              type: Type.INTEGER,
              description: "An integer between 0 and 100 representing financial health. 80-100 is healthy, 50-79 needs watch, 0-49 represents cashflow danger."
            }
          },
          required: ["title", "summary", "recommendations", "savingsOpportunity", "safetyScore"]
        }
      }
    });

    const parsedInsight = JSON.parse(aiRes.text || "{}");
    res.json(parsedInsight);

  } catch (error: any) {
    console.error("Gemini AI error during insight generation:", error);
    res.status(500).json({ error: "AI Insight generator failed: " + (error?.message || error) });
  }
});

// Interactive chatbot endpoint for real-time financial coaching Q&A
app.post('/api/chat', async (req, res) => {
  try {
    const { userMessage, history } = req.body;
    if (!userMessage) {
      return res.status(400).json({ error: "User message is empty" });
    }

    const ai = getAIClient();
    const state = db.getFullState();

    if (!ai) {
      return res.json({
        reply: `Hello! I'm in **Preview Mode** since your \`GEMINI_API_KEY\` is not yet configured.

Based on local analytical parameters:
- **Total Income**: ${state.profile.currency} ${state.transactions.filter(t => t.type === 'income').reduce((a, b) => a + b.amount, 0)}
- **Total Spending**: ${state.profile.currency} ${state.transactions.filter(t => t.type === 'expense').reduce((a, b) => a + b.amount, 0)}

You can configure your real **Gemini API Key** in the **Settings > Secrets** panel in AI Studio toolset to enable real conversational advice, receipt questioning, and advanced cashflow planning!`
      });
    }

    const txsStr = state.transactions.slice(0, 30).map(t => `${t.date} | ${t.type.toUpperCase()} | ${t.category} | ${t.description} | ${state.profile.currency}${t.amount}`).join("\n");
    const budgetsStr = state.budgets.map(b => `${b.category}: ${state.profile.currency}${b.limit}`).join(", ");
    const goalsStr = state.goals.map(g => `${g.name}: ${state.profile.currency}${g.current}/${g.target}`).join(", ");

    const systemInstructions = `
    You are an intelligent, empathetic, and sophisticated personal finance coach assistant.
    The customer is named ${state.profile.name}.
    You have direct access to their budget configuration and transaction register:
    
    Currency: ${state.profile.currency}
    Budget caps: [${budgetsStr}]
    Savings progress: [${goalsStr}]
    
    Last 30 transactions records:
    ${txsStr}
    
    Your goal is to answer their financial questions, provide recommendations, help them stay inspired, and give calculated estimates of savings.
    When talking about transactions, reference actual records from the list above. Keep replies friendly, concise, and focused on functional strategies. Use clear visual markdown lists.
    `;

    // Process using Chat messages format
    const chat = ai.chats.create({
      model: "gemini-3.5-flash",
      config: {
        systemInstruction: systemInstructions,
        temperature: 0.7,
      }
    });

    // Feed conversational history if provided
    let responseText = "";
    if (history && history.length > 0) {
      // Re-build standard conversation context or run sequential sendMessage
      // Simply pass current question to chat to get response
      const apiRes = await chat.sendMessage({ message: userMessage });
      responseText = apiRes.text || "I was unable to analyze that. Please rephrase your question.";
    } else {
      const apiRes = await chat.sendMessage({ message: userMessage });
      responseText = apiRes.text || "I was unable to analyze that. Please rephrase your question.";
    }

    res.json({ reply: responseText });

  } catch (error: any) {
    console.error("Gemini Chat error:", error);
    res.status(500).json({ error: "Chatbot engine failed: " + (error?.message || error) });
  }
});

// ------------------------------------------------------------------
// VITE DEV / PRODUCTION FALLBACKS
// ------------------------------------------------------------------

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Express budget manager server is running on http://localhost:${PORT}`);
  });
}

startServer();
