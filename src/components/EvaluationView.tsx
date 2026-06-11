/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { TestCase } from '../types';

interface EvaluationViewProps {
  searchVal: string;
}

export default function EvaluationView({ searchVal }: EvaluationViewProps) {
  // Metric States - fully adjustable!
  const [faithfulness, setFaithfulness] = useState(0.89);
  const [answerRelevance, setAnswerRelevance] = useState(0.94);
  const [contextPrecision, setContextPrecision] = useState(0.76);
  const [contextRecall, setContextRecall] = useState(0.82);

  // Optimization weights state
  const [weightFaithfulness, setWeightFaithfulness] = useState(45);
  const [weightSpeed, setWeightSpeed] = useState(25);
  const [weightAccuracy, setWeightAccuracy] = useState(30);
  const [showTweakModal, setShowTweakModal] = useState(false);

  // Active status loops
  const [isRunningAnalysis, setIsRunningAnalysis] = useState(true);
  const [activeFilter, setActiveFilter] = useState<'All' | 'Fails' | 'Top'>('All');

  // Hardcoded standard evaluation metrics database
  const [testCases, setTestCases] = useState<TestCase[]>([
    { id: 'TC-88921', query: 'How do I implement custom embedding...', verdict: 'PASS', feedback: 'Perfect context alignment and concise answer.', runTime: '1.2s', subType: 'Good' },
    { id: 'TC-88922', query: 'Explain the difference between k-means...', verdict: 'FAIL', feedback: 'Hallucination detected: Model cited a non-existent parameter "Centroid-Beta" in the response.', runTime: '2.4s', subType: 'Hallucination' },
    { id: 'TC-88923', query: 'Database connection pool sizing for high...', verdict: 'PASS', feedback: 'Correctly retrieved legacy docs and updated specs.', runTime: '0.9s', subType: 'Good' },
    { id: 'TC-88924', query: 'Token limits for GPT-4o in batch mode...', verdict: 'FAIL', feedback: 'Context Miss: Retrieval retrieved pricing data instead of technical limits.', runTime: '1.8s', subType: 'Context Miss' },
    { id: 'TC-88928', query: 'Syncing Pinecone indices using parallel routines...', verdict: 'PASS', feedback: 'High similarity score matched correctly.', runTime: '1.4s', subType: 'Good' },
    { id: 'TC-88929', query: 'Distributed consensus packet boundaries...', verdict: 'PASS', feedback: 'Perfect score. Inbound context overlap is optimal.', runTime: '1.1s', subType: 'Good' }
  ]);

  // Handle weight change and adjust states proportionally to feel hyper-interactive
  const handleWeightsTweak = (type: 'f' | 's' | 'a', value: number) => {
    if (type === 'f') {
      setWeightFaithfulness(value);
      // Adjust faithfulness metric slightly
      setFaithfulness(parseFloat((0.80 + (value / 250)).toFixed(2)));
    } else if (type === 's') {
      setWeightSpeed(value);
      // Changing speed adjust precision
      setContextPrecision(parseFloat((0.65 + (value / 300)).toFixed(2)));
    } else {
      setWeightAccuracy(value);
      setContextRecall(parseFloat((0.70 + (value / 250)).toFixed(2)));
    }
  };

  // Dynamically filter test database
  const filteredTestCases = testCases.filter(tc => {
    const term = searchVal.toLowerCase();
    
    // search filter
    const matchesSearch = tc.id.toLowerCase().includes(term) ||
      tc.query.toLowerCase().includes(term) ||
      tc.feedback.toLowerCase().includes(term);

    // active dropdown filter
    if (activeFilter === 'Fails') {
      return matchesSearch && tc.verdict === 'FAIL';
    }
    if (activeFilter === 'Top') {
      return matchesSearch && tc.verdict === 'PASS' && tc.runTime < '1.2s';
    }
    return matchesSearch;
  });

  // Flow simulation test run trigger
  const runNewTestRun = () => {
    setIsRunningAnalysis(true);
    alert("Triggering fully-automated RAGAS pipeline analysis sweep. Please observe live metrics updates.");
    
    setTimeout(() => {
      // Proportional slight randomness
      setFaithfulness(prev => parseFloat(Math.min(0.99, Math.max(0.75, prev + (Math.random() * 0.04 - 0.02))).toFixed(2)));
      setAnswerRelevance(prev => parseFloat(Math.min(0.99, Math.max(0.75, prev + (Math.random() * 0.04 - 0.02))).toFixed(2)));
      setContextPrecision(prev => parseFloat(Math.min(0.99, Math.max(0.70, prev + (Math.random() * 0.04 - 0.02))).toFixed(2)));
      setContextRecall(prev => parseFloat(Math.min(0.99, Math.max(0.72, prev + (Math.random() * 0.04 - 0.02))).toFixed(2)));
      setIsRunningAnalysis(false);
    }, 2000);
  };

  const handleExportCSV = () => {
    // Generate simple dynamic CSV trigger
    const rows = [
      ["Case ID", "Query Context", "Verdict", "Detailed Feedback", "Run Time"],
      ...testCases.map(tc => [tc.id, tc.query, tc.verdict, tc.feedback, tc.runTime])
    ];
    let csvContent = "data:text/csv;charset=utf-8," + rows.map(e => e.map(val => `"${val}"`).join(",")).join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `evaluation_run_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div id="eval-view-root" className="max-w-7xl mx-auto space-y-6 select-none animate-in fade-in duration-300 text-left">
      
      {/* Search Filter & Title Rows */}
      <div id="eval-header-row" className="flex flex-col sm:flex-row justify-between items-end gap-4 select-none">
        <div>
          <h2 className="text-3xl font-sans font-bold tracking-tight text-on-surface mb-1">Evaluation Suite</h2>
          <p className="text-on-surface-variant text-sm font-sans">Benchmarking pipeline v2.4.0 with RAGAS Framework model indicators.</p>
        </div>

        {/* Dynamic Sweep triggers */}
        <div className="flex gap-2.5">
          <button
            onClick={runNewTestRun}
            className="px-4 py-2 bg-secondary text-on-secondary rounded-lg font-bold font-sans text-xs active:scale-95 transition-transform flex items-center gap-1.5 cursor-pointer shadow-lg shadow-secondary/10"
          >
            <span className="material-symbols-outlined text-[16px] animate-spin-slow">refresh</span>
            Run Sweep Analysis
          </button>
          
          <div className="flex items-center gap-2 px-4 py-2 bg-surface-container-high border border-outline-variant/60 rounded-xl select-none">
            <span className="w-2 h-2 rounded-full bg-secondary animate-pulse"></span>
            <span className="text-[10px] font-mono font-bold text-secondary uppercase tracking-widest leading-none">Running Analysis</span>
          </div>
        </div>
      </div>

      {/* Bento Grid: 4 Metric Cards */}
      <div id="eval-metrics-grid" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 select-none">
        
        {/* Faithfulness */}
        <div className="glass-card rounded-xl p-5 border border-outline-variant/40 glow-hover flex flex-col justify-between h-40">
          <div>
            <div className="flex justify-between items-start mb-2 border-b border-outline-variant/15 pb-1.5 select-none">
              <h3 className="text-[10px] font-mono font-bold text-on-surface-variant uppercase tracking-wider leading-none">Faithfulness</h3>
              <span className="material-symbols-outlined text-secondary text-base leading-none shrink-0" title="Measures if the factual details in generated text align with the retrieved documents.">info</span>
            </div>
            <div className="text-3xl font-sans font-bold text-on-surface tracking-tight mt-1">{faithfulness.toFixed(2)}</div>
          </div>
          
          <div className="mt-4">
            <div className="h-1.5 w-full bg-surface-container-highest rounded-full overflow-hidden select-none">
              <div className="h-full bg-secondary rounded-full transition-all duration-300" style={{ width: `${faithfulness * 100}%` }}></div>
            </div>
            <div className="flex justify-between mt-2 text-[10px] font-mono text-on-surface-variant leading-none">
              <span>Target: 0.95</span>
              <span className="text-secondary font-bold">+2.4% vs prev</span>
            </div>
          </div>
        </div>

        {/* Answer Relevance */}
        <div className="glass-card rounded-xl p-5 border border-outline-variant/40 glow-hover flex flex-col justify-between h-40">
          <div>
            <div className="flex justify-between items-start mb-2 border-b border-outline-variant/15 pb-1.5 select-none">
              <h3 className="text-[10px] font-mono font-bold text-on-surface-variant uppercase tracking-wider leading-none">Answer Relevance</h3>
              <span className="material-symbols-outlined text-secondary text-base leading-none shrink-0" title="Measures if response queries map concisely back to user query constraints.">info</span>
            </div>
            <div className="text-3xl font-sans font-bold text-on-surface tracking-tight mt-1">{answerRelevance.toFixed(2)}</div>
          </div>
          
          <div className="mt-4">
            <div className="h-1.5 w-full bg-surface-container-highest rounded-full overflow-hidden select-none">
              <div className="h-full bg-secondary rounded-full transition-all duration-300" style={{ width: `${answerRelevance * 100}%` }}></div>
            </div>
            <div className="flex justify-between mt-2 text-[10px] font-mono text-on-surface-variant leading-none">
              <span>Target: 0.90</span>
              <span className="text-secondary font-bold">+0.1% vs prev</span>
            </div>
          </div>
        </div>

        {/* Context Precision */}
        <div className="glass-card rounded-xl p-5 border border-outline-variant/40 glow-hover flex flex-col justify-between h-40">
          <div>
            <div className="flex justify-between items-start mb-2 border-b border-outline-variant/15 pb-1.5 select-none">
              <h3 className="text-[10px] font-mono font-bold text-on-surface-variant uppercase tracking-wider leading-none">Context Precision</h3>
              <span className="material-symbols-outlined text-secondary text-base leading-none shrink-0" title="Evaluates if retrieved chunks are sorted correctly to prioritize high-relevance matches.">info</span>
            </div>
            <div className="text-3xl font-sans font-bold text-on-surface tracking-tight mt-1 text-rose-300">
              {contextPrecision.toFixed(2)}
            </div>
          </div>
          
          <div className="mt-4">
            <div className="h-1.5 w-full bg-surface-container-highest rounded-full overflow-hidden select-none">
              <div className="h-full bg-rose-450 rounded-full transition-all duration-300" style={{ width: `${contextPrecision * 100}%` }}></div>
            </div>
            <div className="flex justify-between mt-2 text-[10px] font-mono text-on-surface-variant leading-none">
              <span>Target: 0.85</span>
              <span className="text-rose-400 font-bold">-1.2% vs prev</span>
            </div>
          </div>
        </div>

        {/* Context Recall */}
        <div className="glass-card rounded-xl p-5 border border-outline-variant/40 glow-hover flex flex-col justify-between h-40">
          <div>
            <div className="flex justify-between items-start mb-2 border-b border-outline-variant/15 pb-1.5 select-none">
              <h3 className="text-[10px] font-mono font-bold text-on-surface-variant uppercase tracking-wider leading-none">Context Recall</h3>
              <span className="material-symbols-outlined text-secondary text-base leading-none shrink-0" title="Analyzes if all relevant query details were extracted from database indices.">info</span>
            </div>
            <div className="text-3xl font-sans font-bold text-on-surface tracking-tight mt-1">{contextRecall.toFixed(2)}</div>
          </div>
          
          <div className="mt-4">
            <div className="h-1.5 w-full bg-surface-container-highest rounded-full overflow-hidden select-none">
              <div className="h-full bg-secondary rounded-full transition-all duration-300" style={{ width: `${contextRecall * 100}%` }}></div>
            </div>
            <div className="flex justify-between mt-2 text-[10px] font-mono text-on-surface-variant leading-none">
              <span>Target: 0.80</span>
              <span className="text-secondary font-bold">+4.5% vs prev</span>
            </div>
          </div>
        </div>
      </div>

      {/* Latency Breakdown & Test coverage Row */}
      <div id="eval-graphs-grid" className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch select-none">
        
        {/* Latency diagram column */}
        <div id="eval-graph-latency-wrapper" className="col-span-12 lg:col-span-8 glass-card rounded-xl border border-outline-variant/50 p-6 flex flex-col justify-between min-h-[360px]">
          <div className="flex justify-between items-center mb-6">
            <div className="text-left">
              <h3 className="font-sans font-bold text-base text-on-surface leading-tight">Latency Breakdown</h3>
              <p className="text-on-surface-variant text-[11px] font-mono mt-0.5">P95 cumulative stage latencies recorded across daily runs (ms)</p>
            </div>
            
            <div className="flex gap-4 select-none">
              <div className="flex items-center gap-1.5">
                <div className="w-3 h-3 rounded bg-secondary"></div>
                <span className="text-[10px] font-mono font-bold text-on-surface-variant">Retrieval</span>
              </div>
              <div className="flex items-center gap-1.5">
                <div className="w-3 h-3 rounded bg-primary"></div>
                <span className="text-[10px] font-mono font-bold text-on-surface-variant">Generation</span>
              </div>
            </div>
          </div>

          {/* Bar chart grid simulation representing values accurately */}
          <div className="h-56 flex flex-col justify-end pt-2 select-none">
            <div className="flex items-end gap-6 md:gap-8 h-full px-4 select-none">
              
              {/* Day 1 */}
              <div className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
                <div className="w-full flex flex-col-reverse gap-[1px] h-full max-h-[140px] shrink-0 justify-end">
                  <div className="bg-primary w-full rounded-t-sm" style={{ height: "60%" }}></div>
                  <div className="bg-secondary w-full" style={{ height: "40%" }}></div>
                </div>
                <span className="text-[10px] font-mono text-on-surface-variant font-bold">Mon</span>
              </div>

              {/* Day 2 */}
              <div className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
                <div className="w-full flex flex-col-reverse gap-[1px] h-full max-h-[160px] shrink-0 justify-end">
                  <div className="bg-primary w-full rounded-t-sm" style={{ height: "55%" }}></div>
                  <div className="bg-secondary w-full" style={{ height: "45%" }}></div>
                </div>
                <span className="text-[10px] font-mono text-on-surface-variant font-bold">Tue</span>
              </div>

              {/* Day 3 */}
              <div className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
                <div className="w-full flex flex-col-reverse gap-[1px] h-full max-h-[180px] shrink-0 justify-end">
                  <div className="bg-primary w-full rounded-t-sm" style={{ height: "70%" }}></div>
                  <div className="bg-secondary w-full" style={{ height: "30%" }}></div>
                </div>
                <span className="text-[10px] font-mono text-on-surface-variant font-bold">Wed</span>
              </div>

              {/* Day 4 */}
              <div className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
                <div className="w-full flex flex-col-reverse gap-[1px] h-full max-h-[130px] shrink-0 justify-end">
                  <div className="bg-primary w-full rounded-t-sm" style={{ height: "50%" }}></div>
                  <div className="bg-secondary w-full" style={{ height: "50%" }}></div>
                </div>
                <span className="text-[10px] font-mono text-on-surface-variant font-bold">Thu</span>
              </div>

              {/* Day 5 (Peak) */}
              <div className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
                <div className="w-full flex flex-col-reverse gap-[1px] h-full max-h-[210px] shrink-0 justify-end">
                  <div className="bg-primary w-full rounded-t-sm" style={{ height: "75%" }}></div>
                  <div className="bg-secondary w-full" style={{ height: "25%" }}></div>
                </div>
                <span className="text-[10px] font-mono text-on-surface-variant font-bold">Fri</span>
              </div>

              {/* Day 6 */}
              <div className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
                <div className="w-full flex flex-col-reverse gap-[1px] h-full max-h-[150px] shrink-0 justify-end">
                  <div className="bg-primary w-full rounded-t-sm" style={{ height: "60%" }}></div>
                  <div className="bg-secondary w-full" style={{ height: "40%" }}></div>
                </div>
                <span className="text-[10px] font-mono text-on-surface-variant font-bold">Sat</span>
              </div>

              {/* Day 7 */}
              <div className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
                <div className="w-full flex flex-col-reverse gap-[1px] h-full max-h-[145px] shrink-0 justify-end">
                  <div className="bg-primary w-full rounded-t-sm" style={{ height: "65%" }}></div>
                  <div className="bg-secondary w-full" style={{ height: "35%" }}></div>
                </div>
                <span className="text-[10px] font-mono text-on-surface-variant font-bold">Sun</span>
              </div>
            </div>
          </div>
        </div>

        {/* coverage and weight configuration columns */}
        <div className="col-span-12 lg:col-span-4 flex flex-col gap-6">
          
          {/* Circular total coverage gauge widget */}
          <div className="flex-1 glass-card rounded-xl p-5 border border-outline-variant/50 flex flex-col justify-between">
            <h3 className="text-[10px] font-mono font-bold text-on-surface-variant uppercase tracking-wider mb-2">Test Coverage</h3>
            <div className="flex items-center gap-6 select-none">
              <div className="relative w-20 h-20 shrink-0">
                <svg className="w-full h-full -rotate-90 select-none" viewBox="0 0 36 36">
                  <circle className="stroke-surface-container-highest" cx="18" cy="18" fill="none" r="16" strokeWidth="3"></circle>
                  <circle className="stroke-secondary transition-all duration-500" cx="18" cy="18" fill="none" r="16" strokeDasharray="82, 100" strokeWidth="3"></circle>
                </svg>
                <div className="absolute inset-0 flex items-center justify-center font-sans font-bold text-md text-on-surface">82%</div>
              </div>
              
              <div className="space-y-1 text-left font-sans text-xs">
                <div className="text-on-surface-variant">Queries tested: <span className="text-on-surface font-bold">12,402</span></div>
                <div className="text-on-surface-variant">Fails list recorded: <span className="text-on-surface font-bold">452</span></div>
                <div className="text-on-surface-variant">Active Regressions: <span className="text-rose-400 font-bold">12</span></div>
              </div>
            </div>
          </div>

          {/* optimization profile priorities */}
          <div className="flex-1 glass-card rounded-xl p-5 border border-outline-variant/60 bg-secondary-container/10 flex flex-col justify-between text-left">
            <div>
              <h3 className="text-[10px] font-mono font-bold text-secondary uppercase tracking-widest mb-1">OPTIMIZATION PROFILE</h3>
              <p className="text-xs text-on-surface leading-normal mt-1.5">
                System priorities config maps: <span className="font-bold underline decoration-secondary">Faithfulness</span> is prioritized over indexing speed cycles.
              </p>
            </div>
            
            <button
              onClick={() => setShowTweakModal(true)}
              className="w-full py-2 bg-surface-container-highest border border-outline-variant text-[11px] font-mono font-semibold text-on-surface rounded hover:bg-outline-variant select-none transition-colors mt-4 shrink-0 outline-none active:scale-[0.98] cursor-pointer"
            >
              TWEAK OPTIMIZATION WEIGHTS
            </button>
          </div>
        </div>
      </div>

      {/* Test cases table section */}
      <section id="eval-testcases-table" className="glass-card rounded-xl border border-outline-variant/50 overflow-hidden select-none">
        
        <div className="p-5 border-b border-outline-variant/40 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-surface-container-high/20 select-none">
          <h3 className="font-sans font-bold text-sm text-on-surface">Recent Test Cases Log</h3>
          
          <div className="flex items-center gap-4 w-full sm:w-auto text-xs shrink-0 select-none justify-end">
            <select
              value={activeFilter}
              onChange={(e) => setActiveFilter(e.target.value as 'All' | 'Fails' | 'Top')}
              className="bg-surface-container-lowest border border-outline-variant rounded px-2 py-1 text-on-surface outline-none focus:border-secondary cursor-pointer"
            >
              <option value="All">Filter: All Cases</option>
              <option value="Fails">Filter: Fails Only</option>
              <option value="Top">Filter: Fast Runs (&lt;1.2s)</option>
            </select>
            
            <button
              onClick={handleExportCSV}
              className="text-secondary hover:text-on-surface font-sans font-semibold inline-flex items-center gap-1 cursor-pointer select-none outline-none border-none bg-transparent"
              title="Download test cases database as CSV file"
            >
              <span className="material-symbols-outlined text-sm shrink-0">download</span>
              Export CSV
            </button>
          </div>
        </div>

        <div className="overflow-x-auto select-none">
          <table className="w-full text-left border-collapse select-none">
            <thead className="bg-surface-container-low border-b border-outline-variant/40 select-none text-[10px] font-mono font-bold tracking-wider text-on-surface-variant uppercase">
              <tr>
                <th className="px-6 py-3.5">Case ID</th>
                <th className="px-6 py-3.5">Query Context</th>
                <th className="px-6 py-3.5">Verdict</th>
                <th className="px-6 py-3.5">Detailed Feedback</th>
                <th className="px-6 py-3.5 text-right font-mono">Run Time</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant/15 text-xs font-sans">
              {filteredTestCases.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center italic text-on-surface-variant">No evaluation test cases find matching filter criteria.</td>
                </tr>
              ) : (
                filteredTestCases.map((tc) => (
                  <tr key={tc.id} className="hover:bg-surface-container-high/30 transition-colors select-none">
                    <td className="px-6 py-4 font-mono font-bold text-secondary text-[11px] shrink-0 leading-none">{tc.id}</td>
                    <td className="px-6 py-4 text-on-surface font-semibold max-w-xs truncate">{tc.query}</td>
                    <td className="px-6 py-4 select-none">
                      <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[9px] font-bold font-mono tracking-wide uppercase border ${
                        tc.verdict === 'PASS'
                          ? 'bg-secondary-container/10 text-secondary border-secondary/20'
                          : 'bg-rose-950/20 text-rose-300 border-rose-900/35'
                      }`}>
                        {tc.verdict}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-on-surface-variant font-serif italic text-left max-w-md">
                      {tc.verdict === 'FAIL' ? (
                        <span className="flex items-start gap-1.5">
                          <span className="material-symbols-outlined text-[14px] text-rose-400 shrink-0 mt-0.5">warning</span>
                          <span>{tc.feedback}</span>
                        </span>
                      ) : (
                        tc.feedback
                      )}
                    </td>
                    <td className="px-6 py-4 text-right font-mono text-[11px] text-on-surface-variant leading-none">{tc.runTime}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Tweak Optimization Weights Modal trigger dialog */}
      {showTweakModal && (
        <div id="tweak-modal-overlay" className="fixed inset-0 bg-background/85 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="bg-surface-container-highest border border-outline-variant rounded-xl p-6 max-w-md w-full text-left space-y-5 animate-in slide-in-from-bottom-2 duration-200">
            <div className="flex justify-between items-center border-b border-outline-variant/35 pb-2.5 select-none">
              <h3 className="font-sans font-bold text-sm text-on-surface flex items-center gap-1.5 uppercase tracking-wider">
                <span className="material-symbols-outlined text-secondary text-[18px]">schema</span>
                Pipeline priority weights
              </h3>
              <button onClick={() => setShowTweakModal(false)} className="text-on-surface-variant hover:text-on-surface outline-none outline-none">
                <span className="material-symbols-outlined text-base">close</span>
              </button>
            </div>

            <p className="text-xs text-on-surface-variant leading-relaxed font-sans">Adjust optimization profiles to dynamically balance Faithfulness indicators versus operational speed profiles across inference nodes.</p>

            <div className="space-y-4 select-none font-mono text-xs">
              
              {/* Slider 1: Faithfulness */}
              <div className="space-y-1.5">
                <div className="flex justify-between font-semibold leading-none">
                  <span className="text-on-surface">Faithfulness Priority weight</span>
                  <span className="text-secondary font-bold font-sans">{weightFaithfulness}%</span>
                </div>
                <input
                  type="range"
                  min={10}
                  max={90}
                  className="w-full accent-secondary select-none"
                  value={weightFaithfulness}
                  onChange={(e) => handleWeightsTweak('f', Number(e.target.value))}
                />
              </div>

              {/* Slider 2: Operational Inference speed */}
              <div className="space-y-1.5">
                <div className="flex justify-between font-semibold leading-none">
                  <span className="text-on-surface">Retrieval Pipeline Speed</span>
                  <span className="text-secondary font-bold font-sans">{weightSpeed}%</span>
                </div>
                <input
                  type="range"
                  min={10}
                  max={90}
                  className="w-full accent-secondary select-none"
                  value={weightSpeed}
                  onChange={(e) => handleWeightsTweak('s', Number(e.target.value))}
                />
              </div>

              {/* Slider 3: Context Recall Accuracy */}
              <div className="space-y-1.5">
                <div className="flex justify-between font-semibold leading-none">
                  <span className="text-on-surface">Context Recall Matrix Accuracy</span>
                  <span className="text-secondary font-bold font-sans">{weightAccuracy}%</span>
                </div>
                <input
                  type="range"
                  min={10}
                  max={90}
                  className="w-full accent-secondary select-none"
                  value={weightAccuracy}
                  onChange={(e) => handleWeightsTweak('a', Number(e.target.value))}
                />
              </div>
            </div>

            <div className="text-[10px] text-on-surface-variant font-mono border-t border-outline-variant/20 pt-3 select-none leading-normal">
              Adjusting factors instantly recalculates simulated RAGAS indices displays on parent screen panels.
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
