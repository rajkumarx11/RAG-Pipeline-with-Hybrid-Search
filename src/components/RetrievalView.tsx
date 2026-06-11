/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, FormEvent } from 'react';
import { RetrievalResult } from '../types';

interface RetrievalViewProps {
  searchVal: string;
}

export default function RetrievalView({ searchVal }: RetrievalViewProps) {
  // Configured states
  const [queryInput, setQueryInput] = useState('How does distributed consensus work in high-latency edge networks?');
  const [latencyVal, setLatencyVal] = useState(142);
  const [precisionVal, setPrecisionVal] = useState(0.94);
  const [rrfK, setRrfK] = useState(60);
  const [showCount, setShowCount] = useState(3);
  const [selectedResult, setSelectedResult] = useState<string | null>(null);

  // Fluctuations
  useEffect(() => {
    const interval = setInterval(() => {
      setLatencyVal(prev => {
        const variation = Math.floor(Math.random() * 8) - 4;
        return Math.max(120, Math.min(180, prev + variation));
      });
    }, 4500);
    return () => clearInterval(interval);
  }, []);

  // Standard Mock Candidates database
  const [results, setResults] = useState<RetrievalResult[]>([
    {
      id: '01',
      title: 'Addressing Byzantine Fault Tolerance in High-Latency Wireless Edge Networks',
      score: 0.982,
      source: 'source: arxiv-2305.1221',
      chunks: [4, 9, 12],
      relevance: 92,
      content: 'This paper explores modified consensus mechanisms for edge nodes where network partitions and latencies exceeding 500ms are common. It proposes a hierarchy approach to reduce chatter and maximize throughput on low-bandwidth spectrum clusters.'
    },
    {
      id: '02',
      title: 'Distributed Consensus Performance in Geo-Replicated Environments',
      score: 0.941,
      source: 'source: acm-trans-2022',
      chunks: [1, 3],
      relevance: 78,
      content: 'Comparative study of Paxos and Raft under variable network conditions. Highlights the failure modes of standard heartbeats in high-jitter scenarios typically found in mobile edge deployments and multi-region micro-grids.'
    },
    {
      id: '03',
      title: 'Low-Latency Consensus Protocols: A Comprehensive Edge Survey',
      score: 0.887,
      source: 'source: ieee-survey-2024',
      chunks: [15, 18],
      relevance: 65,
      content: 'Systematic review of protocols designed specifically for the edge, focusing on trade-offs between consistency and availability in high-latency environments with decentralized validation nodes.'
    },
    {
      id: '04',
      title: 'Optimizing Token Windows for Remote Edge Orchestration in RAG Pipelines',
      score: 0.812,
      source: 'source: ieee-comm-2025',
      chunks: [20, 22],
      relevance: 51,
      content: 'Examines retrieval caching algorithms for edge-devices that reduce network packet round-trip durations, boosting context precision parameters globally.'
    },
    {
      id: '05',
      title: 'Decentralized Vector Repositories on Wireless Heterogeneous Edge Topology',
      score: 0.741,
      source: 'source: neurips-2025',
      chunks: [7, 8],
      relevance: 42,
      content: 'Examines distributing high-dimensional embeddings across local client clusters rather than routing back to centralized databases, preserving battery lifetimes and bandwidth slots.'
    }
  ]);

  // Filtering results based on query input or global search
  const filteredResults = results.filter(r => {
    const filterTerm = (searchVal || queryInput).toLowerCase();
    return (
      r.title.toLowerCase().includes(filterTerm) ||
      r.content.toLowerCase().includes(filterTerm) ||
      r.source.toLowerCase().includes(filterTerm)
    );
  });

  const handleQuerySubmit = (e: FormEvent) => {
    e.preventDefault();
    setLatencyVal(110 + Math.floor(Math.random() * 40));
    setPrecisionVal(0.85 + Math.random() * 0.14);
    alert(`Rerunning query pipeline validation for: "${queryInput}"`);
  };

  return (
    <div id="retrieve-view-root" className="max-w-7xl mx-auto space-y-6 select-none animate-in fade-in duration-300">
      
      {/* Breadcrumbs & Title Section */}
      <section id="retrieve-breadcrumbs" className="flex flex-col gap-1.5 text-left select-none">
        <div className="flex items-center gap-1.5 text-on-surface-variant text-[11px] font-mono font-bold tracking-wider uppercase">
          <span>Experiments</span>
          <span className="material-symbols-outlined text-[13px] text-on-surface-variant shrink-0">chevron_right</span>
          <span>Retrieval V2</span>
          <span className="material-symbols-outlined text-[13px] text-on-surface-variant shrink-0">chevron_right</span>
          <span className="text-secondary">Hybrid Fusion</span>
        </div>
        <h2 className="font-sans font-bold text-3xl text-on-surface leading-tight">Hybrid Retrieval &amp; Reranking</h2>
        <p className="text-on-surface-variant text-sm font-sans max-w-2xl">Visualizing the orchestration between dense semantic vectors and sparse keyword matching, unified through Reciprocal Rank Fusion.</p>
      </section>

      {/* Query Input Panel */}
      <section id="retrieve-query-block" className="glass-panel p-4 rounded-xl flex flex-col md:flex-row items-center gap-4 border border-outline-variant/50 select-none">
        <form onSubmit={handleQuerySubmit} className="bg-surface-container-lowest p-2 rounded border border-outline-variant/40 flex-1 flex items-center gap-3 w-full">
          <span className="material-symbols-outlined text-secondary font-bold text-xl shrink-0">search</span>
          <input
            id="retrieve-query-input"
            type="text"
            className="text-on-surface font-mono text-xs w-full bg-transparent border-none focus:ring-0 outline-none placeholder-on-surface-variant/45 py-1"
            value={queryInput}
            onChange={(e) => setQueryInput(e.target.value)}
            placeholder="Type query to trigger neural search retrieval..."
          />
          {queryInput && (
            <button
              type="submit"
              className="px-2.5 py-1 bg-secondary/15 text-secondary border border-secondary/25 font-mono text-[10px] font-bold rounded hover:bg-secondary/25 active:scale-95 transition-all outline-none"
            >
              RUN SEARCH
            </button>
          )}
        </form>

        <div className="flex items-center gap-4 shrink-0 sm:self-auto self-end select-none">
          <div className="flex flex-col text-right">
            <span className="text-[10px] text-on-surface-variant font-mono font-bold uppercase tracking-wider">Latency</span>
            <span className="text-secondary font-mono text-xs font-semibold">{latencyVal}ms</span>
          </div>
          <div className="w-[1px] h-8 bg-outline-variant/40 mx-1"></div>
          <div className="flex flex-col text-right">
            <span className="text-[10px] text-on-surface-variant font-mono font-bold uppercase tracking-wider">Precision@5</span>
            <span className="text-secondary font-mono text-xs font-bold">{precisionVal.toFixed(2)}</span>
          </div>
        </div>
      </section>

      {/* Retrieval Streams Bento Grid */}
      <div id="retrieve-bento-grid" className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch select-none">
        
        {/* Left Stream: Dense Vector Search */}
        <div className="col-span-12 lg:col-span-5 flex flex-col gap-2.5 text-left">
          <div className="flex items-center justify-between px-1">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-primary text-lg">deployed_code</span>
              <span className="font-mono text-[11px] font-bold text-on-surface uppercase tracking-wider">Dense Vector Search</span>
            </div>
            <span className="text-[10px] px-2.5 py-0.5 rounded-full bg-primary/10 text-primary border border-primary/20 font-mono font-semibold">text-embedding-3-small</span>
          </div>

          <div className="glass-panel rounded-xl overflow-hidden border-primary/25">
            <div className="bg-primary/5 p-3 border-b border-outline-variant/40 flex items-center justify-between">
              <span className="text-[12px] font-sans font-bold">Retrieved Candidates (Top 5)</span>
              <span className="material-symbols-outlined text-[16px] text-on-surface-variant" title="Cosine distance values">info</span>
            </div>
            <div className="p-3 flex flex-col gap-2 font-sans select-none">
              <div className="bg-surface-container-lowest p-2.5 rounded border border-outline-variant/30 flex items-center justify-between hover:border-primary/40 transition-colors">
                <span className="text-[12px] truncate flex-1 pr-4">Overview of Raft consensus algorithm...</span>
                <span className="font-mono text-[11px] text-primary font-semibold">0.892</span>
              </div>
              <div className="bg-surface-container-lowest p-2.5 rounded border border-outline-variant/30 flex items-center justify-between hover:border-primary/40 transition-colors">
                <span className="text-[12px] truncate flex-1 pr-4">Managing high latency in p2p systems...</span>
                <span className="font-mono text-[11px] text-primary font-semibold">0.871</span>
              </div>
              <div className="bg-surface-container-lowest p-2.5 rounded border border-outline-variant/30 flex items-center justify-between opacity-60 hover:opacity-100 transition-opacity">
                <span className="text-[12px] truncate flex-1 pr-4">Edge computing architectural patterns...</span>
                <span className="font-mono text-[11px] text-primary font-semibold">0.845</span>
              </div>
            </div>
          </div>
        </div>

        {/* Center: Fusion Process with connector lines */}
        <div className="col-span-12 lg:col-span-2 flex flex-col items-center justify-center relative py-4 select-none">
          <div className="absolute inset-y-0 w-[1px] bg-outline-variant/20 hidden lg:block"></div>
          
          <div className="z-10 bg-surface p-3 border border-secondary rounded-full flex items-center justify-center mb-2 shadow-[0_0_15px_rgba(68,226,205,0.2)]">
            <span className="material-symbols-outlined text-secondary text-3xl animate-spin-slow">hub</span>
          </div>
          
          <span className="font-mono text-secondary text-[10px] uppercase font-bold text-center px-2 bg-background relative z-10 tracking-widest leading-none">RRF Fusion</span>
          
          <div className="mt-1 flex items-center gap-1 bg-surface-container-low border border-outline-variant rounded px-1.5 py-0.5 relative z-10">
            <span className="text-[9px] font-mono text-on-surface-variant font-semibold">k=</span>
            <input 
              type="number"
              value={rrfK}
              onChange={(e) => setRrfK(Math.max(10, Number(e.target.value)))}
              className="w-8 bg-transparent border-none p-0 outline-none text-[10px] font-mono text-secondary focus:ring-0 font-bold"
            />
          </div>

          <div className="w-full mt-4 flex flex-col gap-1 lg:hidden">
            <div className="flow-line"></div>
          </div>
        </div>

        {/* Right Stream: Sparse BM25 Search */}
        <div className="col-span-12 lg:col-span-5 flex flex-col gap-2.5 text-left">
          <div className="flex items-center justify-between px-1">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-tertiary text-lg">segment</span>
              <span className="font-mono text-[11px] font-bold text-on-surface uppercase tracking-wider">Sparse BM25 Search</span>
            </div>
            <span className="text-[10px] px-2.5 py-0.5 rounded-full bg-tertiary/10 text-tertiary border border-tertiary/20 font-mono font-semibold">Elasticsearch 8.x</span>
          </div>

          <div className="glass-panel rounded-xl overflow-hidden border-tertiary/25">
            <div className="bg-tertiary/5 p-3 border-b border-outline-variant/40 flex items-center justify-between">
              <span className="text-[12px] font-sans font-bold">Retrieved Candidates (Top 5)</span>
              <span className="material-symbols-outlined text-[16px] text-on-surface-variant" title="Elastic OKBM25 tf-idf scoring">info</span>
            </div>
            <div className="p-3 flex flex-col gap-2 font-sans select-none">
              <div className="bg-surface-container-lowest p-2.5 rounded border border-outline-variant/30 flex items-center justify-between hover:border-tertiary/40 transition-colors">
                <span className="text-[12px] truncate flex-1 pr-4">High-latency network benchmarks for...</span>
                <span className="font-mono text-[11px] text-tertiary font-semibold">24.51</span>
              </div>
              <div className="bg-surface-container-lowest p-2.5 rounded border border-outline-variant/30 flex items-center justify-between hover:border-tertiary/40 transition-colors">
                <span className="text-[12px] truncate flex-1 pr-4">Consensus protocols for distributed...</span>
                <span className="font-mono text-[11px] text-tertiary font-semibold">21.08</span>
              </div>
              <div className="bg-surface-container-lowest p-2.5 rounded border border-outline-variant/30 flex items-center justify-between opacity-60 hover:opacity-100 transition-opacity">
                <span className="text-[12px] truncate flex-1 pr-4">Distributed systems terminology...</span>
                <span className="font-mono text-[11px] text-tertiary font-semibold">18.92</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Reranked Results and Attention Map */}
      <section id="retrieve-results-section" className="mt-8 text-left select-none">
        
        <div id="retrieve-results-subheader" className="flex items-center gap-4 mb-4 select-none">
          <h3 className="font-sans font-bold text-xl text-on-surface">Final Reranked Results</h3>
          <div className="h-[1px] flex-grow bg-outline-variant/20"></div>
          <div className="flex items-center gap-2 px-3 py-1 bg-surface-container-high rounded border border-outline-variant/50">
            <span className="material-symbols-outlined text-[16px] text-secondary">verified</span>
            <span className="text-[10px] font-mono font-bold tracking-wider uppercase text-on-surface">Cross-Encoder: BGE-Reranker-v2-m3</span>
          </div>
        </div>

        <div id="retrieve-results-bento" className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          
          {/* Left Column: Results Cards List */}
          <div className="col-span-12 lg:col-span-8 flex flex-col gap-4 select-none">
            {filteredResults.length === 0 ? (
              <div className="glass-panel rounded-xl p-8 text-center italic text-on-surface-variant">
                No matching Reranked contexts. Type a query like "Byzantine" or "Geo" in the search box to filter results.
              </div>
            ) : (
              filteredResults.slice(0, showCount).map((res, i) => (
                <div
                  key={res.id}
                  onClick={() => setSelectedResult(selectedResult === res.id ? null : res.id)}
                  className={`glass-panel p-5 rounded-xl flex items-start gap-4 cursor-pointer group transition-all duration-300 ${
                    selectedResult === res.id
                      ? 'border-secondary bg-secondary/5 ring-1 ring-secondary/20 shadow-md shadow-secondary/5'
                      : 'hover:border-secondary'
                  }`}
                >
                  <div className="flex flex-col items-center shrink-0">
                    <span className="font-mono font-black text-2xl text-secondary/30 group-hover:text-secondary tracking-tighter leading-none">{res.id}</span>
                    <div className="w-[1px] h-12 bg-outline-variant/30 mt-2"></div>
                  </div>
                  
                  <div className="flex-1 min-w-0 pr-1">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 mb-2">
                      <h4 className="font-bold text-on-surface text-sm leading-tight pr-2">{res.title}</h4>
                      <span className="font-mono text-[11px] px-2 py-0.5 bg-secondary/10 text-secondary border border-secondary/20 rounded font-semibold shrink-0 self-start sm:self-auto leading-none">
                        Score: {res.score.toFixed(3)}
                      </span>
                    </div>
                    
                    <p className="text-on-surface-variant text-xs leading-relaxed font-sans">{res.content}</p>
                    
                    <div className="flex gap-2.5 mt-3 select-none">
                      <span className="text-[10px] font-mono px-2 py-0.5 bg-surface-container-highest rounded font-semibold text-on-surface-variant">{res.source}</span>
                      <span className="text-[10px] font-mono px-2 py-0.5 bg-surface-container-highest rounded font-semibold text-on-surface-variant">chunks: {res.chunks.join(', ')}</span>
                    </div>
                  </div>
                </div>
              ))
            )}

            {showCount < filteredResults.length && (
              <div className="text-center py-2 select-none">
                <button
                  onClick={() => setShowCount(prev => Math.min(filteredResults.length, prev + 2))}
                  className="text-on-primary-container font-mono text-[10px] font-bold hover:text-secondary transition-colors inline-flex items-center gap-1.5 whitespace-nowrap outline-none border-none bg-transparent cursor-pointer"
                >
                  <span className="material-symbols-outlined text-sm leading-none shrink-0">expand_more</span>
                  LOAD {filteredResults.length - showCount} MORE RESULTS
                </button>
              </div>
            )}
          </div>

          {/* Right Column: Heatmap Attention Map & Scores Distribution */}
          <div className="col-span-12 lg:col-span-4 flex flex-col gap-6">
            
            {/* Attention Grid heatmap illustration */}
            <div className="glass-panel rounded-xl overflow-hidden border-outline-variant/50 flex flex-col select-none">
              <div className="p-3 bg-surface-container-high border-b border-outline-variant/40 flex justify-between items-center bg-surface-container-high/60">
                <span className="font-mono text-[10px] font-bold tracking-wider uppercase">Reranking Attention Heatmap</span>
                <span className="text-[9px] font-mono text-[var(--color-secondary)] font-bold">MATRIX: 16x16</span>
              </div>
              
              <div className="aspect-square bg-surface-container-lowest p-5 flex flex-col items-center justify-center relative select-none">
                <img
                  alt="Heatmap Visual"
                  className="w-full h-full opacity-35 blur-[2px] object-cover pointer-events-none"
                  src="https://lh3.googleusercontent.com/aida-public/AB6AXuB42XNrdPDDd5J44tzR8Tn5vtMFBF9CAiI0b6s5x8ZCAai3ZpOctw-SBCCLkzZBb5bfVy4pXGqyoaAqjwigUaCufd4DFzF8bgitTFPqEKVcwADiDTu5J_sB3VBtbf-zqRvberAMG6vIxWTkQPs6oDiJK2vC8xCRFHsVkeNGy2UjjVCz0zmbDilK8mAqXfyY18c5kXX7WR6SZXQ5owMicAmc0ohWDjEvjYM0wYp77rtHKlv0b8zBsakit39nWRKmsGwzYTfZsiLOh-8"
                />
                
                <div className="absolute inset-0 flex flex-col items-center justify-center p-6">
                  {/* Grid box elements simulating interactive node alignment */}
                  <div className="grid grid-cols-4 gap-2 w-full h-full select-none cursor-pointer">
                    <div 
                      onClick={() => alert("Re-weighting index block [0,0] to vector similarity scale: +0.12")} 
                      className="bg-secondary/40 rounded border border-secondary/20 hover:bg-secondary/60 transition-colors"
                      title="Chunk block 01 attention index"
                    ></div>
                    <div className="bg-secondary/10 rounded border border-secondary/5"></div>
                    <div className="bg-primary/5 rounded border border-outline-variant/10"></div>
                    <div className="bg-primary/5 rounded border border-outline-variant/10"></div>

                    <div className="bg-secondary/20 rounded border border-secondary/10"></div>
                    <div 
                      onClick={() => alert("Index match cluster initialized score context multiplier.")}
                      className="bg-secondary/60 rounded border border-secondary/30 hover:bg-secondary/80 transition-colors"
                    ></div>
                    <div className="bg-secondary/20 rounded border border-secondary/10"></div>
                    <div className="bg-primary/5 rounded border border-outline-variant/5"></div>

                    <div className="bg-primary/5 rounded border border-outline-variant/5"></div>
                    <div className="bg-secondary/30 rounded border border-secondary/15"></div>
                    <div 
                      onClick={() => alert("BGE Attention centroid loaded: 0.982 cosine factor matches query vectors.")}
                      className="bg-secondary/85 rounded border border-secondary shadow-[0_0_10px_rgba(68,226,205,0.4)] hover:bg-secondary transition-colors"
                      title="Centroid peak vector alignment"
                    ></div>
                    <div className="bg-secondary/20 rounded border border-secondary/10"></div>

                    <div className="bg-primary/5 rounded border border-outline-variant/5"></div>
                    <div className="bg-primary/5 rounded border border-outline-variant/5"></div>
                    <div className="bg-secondary/40 rounded border border-secondary/20"></div>
                    <div className="bg-secondary/10 rounded border border-secondary/5"></div>
                  </div>
                  
                  <span className="mt-4 font-mono text-[10px] text-secondary font-black tracking-widest bg-surface-container-lowest/90 px-3 py-1 rounded border border-secondary/35 uppercase select-none">
                    Token Correlation High
                  </span>
                </div>
              </div>
            </div>

            {/* Relevance Distribution bar widget */}
            <div className="glass-panel p-5 rounded-xl border border-outline-variant/50 select-none">
              <h5 className="font-mono text-[10px] font-bold text-on-surface-variant tracking-wider uppercase mb-4">Relevance Distribution Metrics</h5>
              
              <div className="space-y-3 font-mono text-[11px]">
                <div className="space-y-1 text-left">
                  <div className="flex justify-between items-baseline select-none">
                    <span className="font-semibold text-on-surface">CE (Cross-Encoder)</span>
                    <span className="text-secondary font-bold">92%</span>
                  </div>
                  <div className="h-2 bg-surface-container-highest rounded-full overflow-hidden">
                    <div className="bg-secondary h-full rounded-full" style={{ width: '92%', boxShadow: '0 0 8px var(--color-secondary)' }}></div>
                  </div>
                </div>

                <div className="space-y-1 text-left">
                  <div className="flex justify-between items-baseline select-none">
                    <span className="font-semibold text-on-surface">RRF (Reciprocal Rank)</span>
                    <span className="text-primary font-bold">78%</span>
                  </div>
                  <div className="h-2 bg-surface-container-highest rounded-full overflow-hidden">
                    <div className="bg-primary h-full rounded-full" style={{ width: '78%' }}></div>
                  </div>
                </div>

                <div className="space-y-1 text-left">
                  <div className="flex justify-between items-baseline select-none">
                    <span className="font-semibold text-on-surface">VEC (Dense Vectors)</span>
                    <span className="text-primary/60 font-bold">65%</span>
                  </div>
                  <div className="h-2 bg-surface-container-highest rounded-full overflow-hidden">
                    <div className="bg-primary/60 h-full rounded-full" style={{ width: '65%' }}></div>
                  </div>
                </div>

                <div className="space-y-1 text-left">
                  <div className="flex justify-between items-baseline select-none">
                    <span className="font-semibold text-on-surface">BM25 (Sparse Keywords)</span>
                    <span className="text-tertiary font-bold">42%</span>
                  </div>
                  <div className="h-2 bg-surface-container-highest rounded-full overflow-hidden">
                    <div className="bg-tertiary h-full rounded-full" style={{ width: '42%' }}></div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
