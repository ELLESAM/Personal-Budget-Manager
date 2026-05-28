/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { AIInsight, UserProfile } from '../types';
import { Sparkles, BrainCircuit, Landmark, Send, Loader2, ArrowRightCircle, ShieldAlert, CheckCircle2, MessageSquareText } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface SmartAdvisorProps {
  profile: UserProfile;
}

interface ChatMessage {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  timestamp: string;
}

export default function SmartAdvisor({ profile }: SmartAdvisorProps) {
  const [activeTab, setActiveTab] = useState<'insights' | 'chat'>('insights');
  const [insight, setInsight] = useState<AIInsight | null>(null);
  const [loadingInsight, setLoadingInsight] = useState(false);
  const [insightError, setInsightError] = useState<string | null>(null);

  // Chat States
  const [chatInput, setChatInput] = useState('');
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      sender: 'ai',
      text: `Hello ${profile.name}! I'm your Gemini AI Financial Coach. 

I have analyzed your ledger registry and custom category budgets. You can ask me questions like:
- *"Am I spending too much on Food & Dining?"*
- *"Based on my goals, can I afford a $400 purchase next month?"*
- *"What is my largest expense leak, and how can I fix it?"*

How can I help you today?`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [sendingMessage, setSendingMessage] = useState(false);
  const chatBottomRef = useRef<HTMLDivElement>(null);

  // Load / Fetch insights
  const fetchInsights = async (force: boolean = false) => {
    setLoadingInsight(true);
    setInsightError(null);
    try {
      const res = await fetch('/api/insights', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        }
      });
      if (!res.ok) {
        throw new Error("Could not contact the budgeting AI on your Express server.");
      }
      const data = await res.json();
      setInsight(data);
    } catch (err: any) {
      setInsightError(err?.message || "Something went wrong.");
    } finally {
      setLoadingInsight(false);
    }
  };

  useEffect(() => {
    fetchInsights();
  }, []);

  // Handle chat submission
  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim() || sendingMessage) return;

    const userText = chatInput.trim();
    const timestampStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const userMsg: ChatMessage = {
      id: `usr-${Date.now()}`,
      sender: 'user',
      text: userText,
      timestamp: timestampStr
    };

    setChatMessages(prev => [...prev, userMsg]);
    setChatInput('');
    setSendingMessage(true);

    // Scroll to bottom
    setTimeout(() => chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' }), 50);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          userMessage: userText
        })
      });

      if (!res.ok) {
        throw new Error("Chat server error.");
      }

      const data = await res.json();
      
      const aiMsg: ChatMessage = {
        id: `ai-${Date.now()}`,
        sender: 'ai',
        text: data.reply,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setChatMessages(prev => [...prev, aiMsg]);

    } catch (error) {
      const errorMsg: ChatMessage = {
        id: `err-${Date.now()}`,
        sender: 'ai',
        text: "I apologize, I'm finding it difficult to contact my AI brain right now. Please verify your connection status and try again shortly.",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setChatMessages(prev => [...prev, errorMsg]);
    } finally {
      setSendingMessage(false);
      setTimeout(() => chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' }), 50);
    }
  };

  // Define score formatting
  const getScoreFormat = (score: number) => {
    if (score >= 80) return { color: "text-emerald-600 bg-emerald-50 border-emerald-100", label: "Excellent Spending Health" };
    if (score >= 50) return { color: "text-amber-600 bg-amber-50 border-amber-100", label: "Watch Category Overruns" };
    return { color: "text-rose-600 bg-rose-50 border-rose-100", label: "Critical Budget Allocation Warning" };
  };

  return (
    <div id="smart-advisor-root" className="bg-white rounded-2xl border border-slate-100 shadow-xs overflow-hidden flex flex-col h-[520px]">
      {/* Header bar and navigation tabs */}
      <div className="p-4 border-b border-slate-100 bg-slate-50 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="flex items-center space-x-2">
          <Sparkles className="w-5 h-5 text-indigo-600 animate-pulse" />
          <div>
            <h2 className="text-sm font-bold text-slate-800">Smart Financial Advisor</h2>
            <p className="text-[10px] text-slate-400">Gemini-powered dynamic ledger analysis and chatbot coach</p>
          </div>
        </div>

        {/* Tab switcher */}
        <div className="flex bg-slate-100 p-1 rounded-lg self-start sm:self-center">
          <button
            onClick={() => setActiveTab('insights')}
            className={`flex items-center space-x-1.5 px-3 py-1 rounded-md text-[10px] font-bold cursor-pointer transition-all ${
              activeTab === 'insights' 
                ? 'bg-white text-indigo-600 shadow-xs' 
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <BrainCircuit className="w-3.5 h-3.5" />
            <span>AI Cashflow Audit</span>
          </button>
          <button
            onClick={() => setActiveTab('chat')}
            className={`flex items-center space-x-1.5 px-3 py-1 rounded-md text-[10px] font-bold cursor-pointer transition-all ${
              activeTab === 'chat' 
                ? 'bg-white text-indigo-600 shadow-xs' 
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <MessageSquareText className="w-3.5 h-3.5" />
            <span>Consult Coach</span>
          </button>
        </div>
      </div>

      {/* Content windows */}
      <div className="flex-1 overflow-y-auto min-h-0 bg-slate-50/20">
        {activeTab === 'insights' ? (
          <div className="p-5 space-y-5">
            {loadingInsight ? (
              <div className="py-24 flex flex-col items-center justify-center text-slate-400 space-y-3">
                <Loader2 className="w-8 h-8 text-indigo-500 animate-spin" />
                <p className="text-xs font-semibold">Gemini is auditing your transactions ledger...</p>
                <p className="text-[10px] text-slate-400">Applying professional wealth management rulesets</p>
              </div>
            ) : insightError ? (
              <div className="py-16 text-center max-w-sm mx-auto space-y-3">
                <ShieldAlert className="w-12 h-12 text-rose-500 mx-auto" />
                <h4 className="text-xs font-bold text-slate-800">Review Generation Suspended</h4>
                <p className="text-[11px] text-slate-400">{insightError}</p>
                <button
                  onClick={() => fetchInsights(true)}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold cursor-pointer"
                >
                  Retry Contact
                </button>
              </div>
            ) : insight ? (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="space-y-5"
              >
                {/* Score & Potential Earnings banner */}
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
                  {/* Score */}
                  <div className={`sm:col-span-4 p-4 rounded-xl border flex flex-col items-center justify-center text-center ${
                    getScoreFormat(insight.safetyScore).color
                  }`}>
                    <span className="text-[10px] font-bold uppercase tracking-wider opacity-80 decoration-none">Budget Safety Score</span>
                    <h3 className="text-4xl font-extrabold tracking-tight mt-1">{insight.safetyScore}</h3>
                    <span className="text-[9px] font-bold mt-1 leading-normal">
                      {getScoreFormat(insight.safetyScore).label}
                    </span>
                  </div>

                  {/* Profit summary card */}
                  <div className="sm:col-span-8 bg-indigo-900 text-white p-4 rounded-xl flex items-center space-x-4">
                    <div className="p-3 bg-white/10 rounded-xl">
                      <Landmark className="w-6 h-6 text-indigo-300" />
                    </div>
                    <div>
                      <span className="text-[10px] text-indigo-200 font-bold uppercase tracking-wider">Estimated Monthly Recovery Opportunity</span>
                      <h4 className="text-lg font-extrabold mt-0.5">{insight.savingsOpportunity}</h4>
                      <p className="text-[10px] text-indigo-200 mt-1">Ready to be redirected into your emergency savings goals</p>
                    </div>
                  </div>
                </div>

                {/* Main Audit review summary */}
                <div className="bg-white p-5 rounded-xl border border-slate-100 shadow-2xs space-y-3">
                  <h3 className="text-xs font-bold text-slate-800 flex items-center space-x-1.5 leading-none">
                    <BrainCircuit className="w-4 h-4 text-indigo-500" />
                    <span>{insight.title}</span>
                  </h3>
                  <p className="text-xs text-slate-500 leading-relaxed font-sans">{insight.summary}</p>
                </div>

                {/* Sub recommendations list */}
                <div className="space-y-2.5">
                  <h4 className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Tactical Recommendations</h4>
                  
                  {insight.recommendations.map((rec, i) => (
                    <div key={i} className="flex items-start space-x-2.5 bg-white p-3.5 rounded-xl border border-slate-100 shadow-2xs">
                      <ArrowRightCircle className="w-4 h-4 text-indigo-500 flex-shrink-0 mt-0.5" />
                      <p className="text-xs text-slate-600 font-sans leading-normal">{rec}</p>
                    </div>
                  ))}
                </div>

                {/* Bottom refresh trigger */}
                <div className="pt-2 flex justify-end">
                  <button
                    onClick={() => fetchInsights(true)}
                    className="text-xs text-indigo-600 font-bold hover:underline cursor-pointer flex items-center space-x-1"
                  >
                    <span>Request Fresh AI Audit</span>
                    <span>→</span>
                  </button>
                </div>
              </motion.div>
            ) : null}
          </div>
        ) : (
          /* Chat interface */
          <div className="h-full flex flex-col justify-between">
            {/* Stream */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {chatMessages.map((msg) => {
                const isAI = msg.sender === 'ai';
                return (
                  <div key={msg.id} className={`flex ${isAI ? 'justify-start' : 'justify-end'}`}>
                    <div className={`flex items-start space-x-2 max-w-[85%] ${isAI ? 'flex-row' : 'flex-row-reverse space-x-reverse'}`}>
                      {/* Avatar */}
                      <div className={`p-1.5 rounded-lg flex-shrink-0 mt-0.5 ${isAI ? 'bg-indigo-50 text-indigo-600' : 'bg-slate-100 text-slate-600'}`}>
                        {isAI ? <Sparkles className="w-3.5 h-3.5" /> : <Landmark className="w-3.5 h-3.5" />}
                      </div>

                      {/* Msg bubble */}
                      <div className={`p-3 rounded-2xl text-xs space-y-1 font-sans ${
                        isAI 
                          ? 'bg-white border border-slate-150 text-slate-700 rounded-tl-sm' 
                          : 'bg-indigo-600 text-white rounded-tr-sm'
                      }`}>
                        {/* Preserve layout lines */}
                        <div className="whitespace-pre-line leading-relaxed">{msg.text}</div>
                        <span className={`block text-[8px] text-right mt-1 ${isAI ? 'text-slate-450' : 'text-indigo-200'}`}>
                          {msg.timestamp}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}

              {/* Loader */}
              {sendingMessage && (
                <div className="flex justify-start">
                  <div className="flex items-start space-x-2">
                    <div className="p-1.5 bg-indigo-50 text-indigo-600 rounded-lg">
                      <Sparkles className="w-3.5 h-3.5 animate-spin" />
                    </div>
                    <div className="bg-white border border-slate-150 p-3.5 rounded-2xl rounded-tl-sm text-xs text-slate-400">
                      <div className="flex items-center space-x-2">
                        <Loader2 className="w-3.5 h-3.5 animate-spin text-indigo-500" />
                        <span>Formulating customized advice...</span>
                      </div>
                    </div>
                  </div>
                </div>
              )}
              
              <div ref={chatBottomRef} />
            </div>

            {/* Form */}
            <form onSubmit={handleSendMessage} className="p-3 border-t border-slate-100 bg-slate-50 flex space-x-2 items-center">
              <input
                type="text"
                required
                disabled={sendingMessage}
                maxLength={200}
                placeholder="Ask your Coach a budgeting or finance question..."
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                className="flex-1 px-3 py-2 text-xs border border-slate-200 bg-white rounded-xl focus:outline-none focus:ring-1 focus:ring-indigo-500 font-sans"
              />
              <button
                type="submit"
                disabled={sendingMessage || !chatInput.trim()}
                className="p-2 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 text-white rounded-xl cursor-pointer"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
