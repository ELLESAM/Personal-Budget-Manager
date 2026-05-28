/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { BookOpen, Laptop, Radio, Database, CloudLightning, Landmark, Terminal, Code2, Layers } from 'lucide-react';
import { motion } from 'motion/react';

export default function ArchitectureGuide() {
  const [activeStep, setActiveStep] = useState<'intro' | 'frontend' | 'backend' | 'database' | 'online'>('intro');

  return (
    <div id="architecture-guide-root" className="grid grid-cols-1 lg:grid-cols-12 gap-6 min-h-[480px]">
      {/* Navigation sidebar */}
      <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-xs lg:col-span-4 space-y-4 self-start">
        <div>
          <h2 className="text-sm font-bold text-slate-800">Architecture & Build Blueprint</h2>
          <p className="text-xs text-slate-400 font-sans">Interactive guide to taking this budgeting system from zero to deployment</p>
        </div>

        {/* Vertical select list */}
        <div className="space-y-1.5 flex flex-col">
          <button
            onClick={() => setActiveStep('intro')}
            className={`flex items-center space-x-2.5 px-3 py-2 rounded-xl text-xs font-semibold cursor-pointer transition-all text-left ${
              activeStep === 'intro' ? 'bg-indigo-50 text-indigo-700 font-bold' : 'text-slate-500 hover:bg-slate-50 hover:text-slate-800'
            }`}
          >
            <BookOpen className="w-4 h-4 flex-shrink-0" />
            <span>Project Roadmap Overview</span>
          </button>

          <button
            onClick={() => setActiveStep('frontend')}
            className={`flex items-center space-x-2.5 px-3 py-2 rounded-xl text-xs font-semibold cursor-pointer transition-all text-left ${
              activeStep === 'frontend' ? 'bg-indigo-50 text-indigo-700 font-bold' : 'text-slate-500 hover:bg-slate-50 hover:text-slate-800'
            }`}
          >
            <Laptop className="w-4 h-4 flex-shrink-0" />
            <span>Frontend React 19 Layer</span>
          </button>

          <button
            onClick={() => setActiveStep('backend')}
            className={`flex items-center space-x-2.5 px-3 py-2 rounded-xl text-xs font-semibold cursor-pointer transition-all text-left ${
              activeStep === 'backend' ? 'bg-indigo-50 text-indigo-700 font-bold' : 'text-slate-500 hover:bg-slate-50 hover:text-slate-800'
            }`}
          >
            <Radio className="w-4 h-4 flex-shrink-0" />
            <span>Backend Express REST APIs</span>
          </button>

          <button
            onClick={() => setActiveStep('database')}
            className={`flex items-center space-x-2.5 px-3 py-2 rounded-xl text-xs font-semibold cursor-pointer transition-all text-left ${
              activeStep === 'database' ? 'bg-indigo-50 text-indigo-700 font-bold' : 'text-slate-500 hover:bg-slate-50 hover:text-slate-800'
            }`}
          >
            <Database className="w-4 h-4 flex-shrink-0" />
            <span>Database Schema (JSON Model)</span>
          </button>

          <button
            onClick={() => setActiveStep('online')}
            className={`flex items-center space-x-2.5 px-3 py-2 rounded-xl text-xs font-semibold cursor-pointer transition-all text-left ${
              activeStep === 'online' ? 'bg-indigo-50 text-indigo-700 font-bold' : 'text-slate-500 hover:bg-slate-50 hover:text-slate-800'
            }`}
          >
            <CloudLightning className="w-4 h-4 flex-shrink-0 animate-pulse" />
            <span>Deploy to Internet (Go Live)</span>
          </button>
        </div>
      </div>

      {/* Guide Content Display */}
      <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-xs lg:col-span-8 flex flex-col justify-between">
        <div className="space-y-4">
          {activeStep === 'intro' && (
            <div className="space-y-4">
              <div className="flex items-center space-x-2 border-b border-slate-50 pb-3">
                <Layers className="w-5 h-5 text-indigo-600" />
                <h3 className="text-sm font-bold text-slate-800">Full-Stack Budgeting Architecture</h3>
              </div>
              <p className="text-xs text-slate-505 leading-relaxed font-sans">
                A secure, effective personal budget manager cannot rely on high-maintenance third-party APIs or slow servers. Our design couples a **responsive single-screen frontend** with a **resilient file database** and **edge server-side AI**.
              </p>
              
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
                <div className="p-3 bg-slate-50 border border-slate-100 rounded-xl space-y-1">
                  <h4 className="text-xs font-bold text-slate-800">1. Client SPA</h4>
                  <p className="text-[10px] text-slate-400 font-sans">React 19, Tailwind CSS v4 and Recharts visualizes balance structures natively in milliseconds.</p>
                </div>
                <div className="p-3 bg-slate-50 border border-slate-100 rounded-xl space-y-1">
                  <h4 className="text-xs font-bold text-slate-800">2. Server Controllers</h4>
                  <p className="text-[10px] text-slate-400 font-sans">Express.ts coordinates transactions, locks down budget limits, and proxies Gemini API instructions.</p>
                </div>
                <div className="p-3 bg-slate-50 border border-slate-100 rounded-xl space-y-1">
                  <h4 className="text-xs font-bold text-slate-800">3. JSON Flat DB</h4>
                  <p className="text-[10px] text-slate-400 font-sans">Robust schema architecture with read-write-persist cycles (acid-like bounds) on ephemerals.</p>
                </div>
              </div>

              <div className="mt-4 p-4 bg-indigo-50 border border-indigo-100 rounded-xl space-y-1.5">
                <h4 className="text-xs font-bold text-indigo-900 flex items-center space-x-1">
                  <Terminal className="w-3.5 h-3.5" />
                  <span>Interactive Development Blueprint</span>
                </h4>
                <p className="text-[10px] text-indigo-705 font-sans leading-normal">
                  Toggle the tabs inside this sidebar map to explore the underlying module logic. Each section includes live implementation blueprints illustrating clean separation-of-concerns modeling.
                </p>
              </div>
            </div>
          )}

          {activeStep === 'frontend' && (
            <div className="space-y-4">
              <div className="flex items-center space-x-2 border-b border-slate-50 pb-3">
                <Code2 className="w-5 h-5 text-indigo-600" />
                <h3 className="text-sm font-bold text-slate-800">Frontend React 19 Layer</h3>
              </div>
              <p className="text-xs text-slate-505 leading-relaxed font-sans">
                The frontend uses a state-driven layout. When the dashboard mounts, it performs a single `GET /api/state` query to pull profile records and populates state. It tracks child view triggers without heavy component re-renders.
              </p>

              <div className="space-y-2">
                <h4 className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Key Libraries and Styles</h4>
                <ul className="text-xs text-slate-600 list-disc list-inside space-y-1.5 font-sans pl-1">
                  <li><span className="font-bold text-slate-700">Recharts integration:</span> Handles non-blocking rendering. Automatically scales to parent flex bounds.</li>
                  <li><span className="font-bold text-slate-700">Tailwind CSS v4:</span> Eliminates heavy asset compile sizes. Leverages variables directly in standard elements.</li>
                  <li><span className="font-bold text-slate-700">Motion:</span> Powering subtle slide-overs, modular fade-ins, and floating banners.</li>
                </ul>
              </div>

              {/* Code snippet panel */}
              <div className="p-3 bg-slate-900 rounded-lg text-slate-200 mt-2 font-mono text-[9px] overflow-x-auto space-y-1 border border-slate-800">
                <p className="text-indigo-400">// Fetching central application state on Mount</p>
                <p><span className="text-pink-400">const</span> [state, setState] = useState&lt;DatabaseState | null&gt;(<span className="text-amber-400">null</span>);</p>
                <p>useEffect(() =&gt; &#123;</p>
                <p>&nbsp;&nbsp;fetch(<span className="text-emerald-400">"/api/state"</span>)</p>
                <p>&nbsp;&nbsp;&nbsp;&nbsp;.then(res =&gt; res.json())</p>
                <p>&nbsp;&nbsp;&nbsp;&nbsp;.then(data =&gt; setState(data))</p>
                <p>&nbsp;&nbsp;&nbsp;&nbsp;.catch(err =&gt; console.error(<span className="text-emerald-400">"Network offline"</span>, err));</p>
                <p>&#125;, []);</p>
              </div>
            </div>
          )}

          {activeStep === 'backend' && (
            <div className="space-y-4">
              <div className="flex items-center space-x-2 border-b border-slate-50 pb-3">
                <Radio className="w-5 h-5 text-indigo-600" />
                <h3 className="text-sm font-bold text-slate-800">Backend Express REST APIs</h3>
              </div>
              <p className="text-xs text-slate-505 leading-relaxed font-sans">
                The Express backend acts as the secure gatekeeper. Client calls do not write directly to storage files. The backend coordinates data checks, serializes values, and structures requests.
              </p>

              <div className="space-y-2.5">
                <h4 className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Key Route Endpoints</h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                  <div className="p-2 border border-slate-100 rounded-lg bg-slate-50">
                    <span className="font-bold text-indigo-600">POST /api/transactions</span>
                    <p className="text-[10px] text-slate-500 mt-0.5">Locks, validates, and incorporates a new expenses/income transaction.</p>
                  </div>
                  <div className="p-2 border border-slate-100 rounded-lg bg-slate-50">
                    <span className="font-bold text-indigo-600">POST /api/insights</span>
                    <p className="text-[10px] text-slate-500 mt-0.5">Assembles recent logs, triggers server-side Gemini 3.5, and parses JSON advice.</p>
                  </div>
                </div>
              </div>

              {/* Code snippet panel */}
              <div className="p-3 bg-slate-900 rounded-lg text-slate-200 mt-2 font-mono text-[9px] overflow-x-auto space-y-1 border border-slate-800">
                <p className="text-indigo-400">// Server-side transaction gate validations</p>
                <p>app.post(<span className="text-emerald-400">'/api/transactions'</span>, (req, res) =&gt; &#123;</p>
                <p>&nbsp;&nbsp;<span className="text-pink-400">const</span> &#123; amount, type, category, description, date &#125; = req.body;</p>
                <p>&nbsp;&nbsp;<span className="text-pink-400">if</span> (!amount || !type || !category) &#123;</p>
                <p>&nbsp;&nbsp;&nbsp;&nbsp;<span className="text-pink-400">return</span> res.status(<span className="text-amber-500">400</span>).json(&#123; error: <span className="text-emerald-400">"Invalid payload"</span> &#125;);</p>
                <p>&nbsp;&nbsp;&#125;</p>
                <p>&nbsp;&nbsp;<span className="text-pink-400">const</span> newTx = db.addTransaction(&#123; amount, type, category, description, date &#125;);</p>
                <p>&nbsp;&nbsp;res.json(newTx);</p>
                <p>&#125;);</p>
              </div>
            </div>
          )}

          {activeStep === 'database' && (
            <div className="space-y-4">
              <div className="flex items-center space-x-2 border-b border-slate-50 pb-3">
                <Database className="w-5 h-5 text-indigo-600" />
                <h3 className="text-sm font-bold text-slate-800">Database Schema (JSON Model File)</h3>
              </div>
              <p className="text-xs text-slate-550 leading-relaxed font-sans">
                Rather than burdening personal deployments with heavy Postgres setups, our system uses a file flat system (`budget_db.json`) engineered inside a singleton class. It automatically writes and backs up state synchronously which guarantees integrity on lightweight Docker/Cloud containers.
              </p>

              <div className="p-4 bg-slate-50 border border-slate-100 rounded-xl">
                <h4 className="text-xs font-bold text-slate-800 mb-2">Central Database State Blueprint</h4>
                <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-[10px] font-mono">
                  <div className="border-b border-slate-100 pb-1"><span className="text-indigo-600 font-bold">transactions:</span> Array&lt;Transaction&gt;</div>
                  <div className="border-b border-slate-100 pb-1"><span className="text-indigo-600 font-bold">budgets:</span> Array&lt;BudgetLimit&gt;</div>
                  <div className="border-b border-slate-100 pb-1"><span className="text-indigo-600 font-bold">goals:</span> Array&lt;SavingsGoal&gt;</div>
                  <div className="border-b border-slate-100 pb-1"><span className="text-indigo-600 font-bold">profile:</span> UserProfile (Currency, target)</div>
                </div>
              </div>

              <p className="text-[10px] text-slate-400 italic">
                Migration check: Whenever the server spins up on a new node, it triggers an audit file check. If `budget_db.json` is absent, it automatically seeds 12 realistic records, setting instant sandbox readiness.
              </p>
            </div>
          )}

          {activeStep === 'online' && (
            <div className="space-y-4">
              <div className="flex items-center space-x-2 border-b border-slate-50 pb-3">
                <CloudLightning className="w-5 h-5 text-amber-500 animate-bounce" />
                <h3 className="text-sm font-bold text-slate-800">Deploying Live & Going Online</h3>
              </div>
              <p className="text-xs text-slate-550 leading-relaxed font-sans">
                Going live is straightforward. Since our app is structured as a standard Node container with an esbuild bundler, it compiles into a self-contained single node-server bundle.
              </p>

              <div className="space-y-2">
                <h4 className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Step-by-Step Production Terminal Commands</h4>
                
                <div className="bg-slate-950 p-4 rounded-xl text-slate-300 font-mono text-[9px] space-y-2 border border-slate-800">
                  <div>
                    <p className="text-emerald-400"># 1. Compile client assets and backend esbuild bundle</p>
                    <p className="text-indigo-300">npm run build</p>
                  </div>
                  <div>
                    <p className="text-emerald-400"># 2. Test locally or verify development startup</p>
                    <p className="text-indigo-300">npm run dev</p>
                  </div>
                  <div>
                    <p className="text-emerald-400"># 3. Deploy instantly to Google Cloud Run CLI</p>
                    <p className="text-indigo-300">gcloud run deploy budget-advisor --source . --port=3000</p>
                  </div>
                </div>
              </div>

              <div className="p-3 bg-amber-50 border border-amber-100 rounded-lg text-[10px] text-amber-800 font-sans leading-normal">
                <span className="font-bold">Deployment Security Warning:</span> When deploying live, always define your real secret <span className="font-bold">GEMINI_API_KEY</span> variable in the hosting environment parameters. Never hard-code this key in files or submit it to Github repositories !
              </div>
            </div>
          )}
        </div>

        <div className="pt-4 border-t border-slate-50 flex justify-between items-center text-[10px] text-slate-400 font-mono">
          <span>Budgets System Engine v1.0.0</span>
          <span>Zero-dependency SQLite-style JSON DB</span>
        </div>
      </div>
    </div>
  );
}
