/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { SystemEvent } from '../types';

interface ArchitectureViewProps {
  searchVal: string;
  isDevMode: boolean;
}

export default function ArchitectureView({ searchVal, isDevMode }: ArchitectureViewProps) {
  const [latency, setLatency] = useState(142);
  const [activeNode, setActiveNode] = useState<string | null>(null);
  
  // Real-time events mock list
  const [events, setEvents] = useState<SystemEvent[]>([
    { time: '14:22:01.442', type: 'INFO', message: 'Vector search completed in 45ms. 4 chunks retrieved.' },
    { time: '14:21:58.210', type: 'INFO', message: 'Reranker scoring initialized (Cohere-v3).' },
    { time: '14:21:45.003', type: 'DEBUG', message: 'Embedding cache hit for query hash \'ax77b2\'.' },
    { time: '14:20:30.155', type: 'INFO', message: 'Database connection pool resized to 15. Active leaks: 0.' },
    { time: '14:19:12.809', type: 'DEBUG', message: 'Text splitter processed raw PDF with 12,482 total tokens.' },
    { time: '14:18:55.334', type: 'WARN', message: 'Pinecone metadata index queue latency exceeded threshold limit.' },
    { time: '14:18:01.112', type: 'INFO', message: 'Chunking job completed (Batch ID: #ING-991)' }
  ]);

  // Fluctuating latency to make the dashboard feel live
  useEffect(() => {
    const timer = setInterval(() => {
      setLatency(prev => {
        const variation = Math.floor(Math.random() * 10) - 5;
        const next = Math.max(120, Math.min(180, prev + variation));
        return next;
      });
    }, 3000);
    return () => clearInterval(timer);
  }, []);

  // Periodic random logs generator
  useEffect(() => {
    const logTimer = setInterval(() => {
      const now = new Date();
      const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}.${String(now.getMilliseconds()).padStart(3, '0')}`;
      
      const debugMessages = [
        "Embedding cache hit for query hash 'kx88a2'.",
        "Semantic similarity vector comparison score: 0.892",
        "BM25 index updated with 12 sub-articles.",
        "Garbage collection triggered in chunk partition cache."
      ];
      const infoMessages = [
        "Vector search completed in 52ms. 5 chunks matching context.",
        "Re-ranking query executed safely via Cross-Encoder wrapper.",
        "Token cache invalidated for model transition step.",
        "Reranker computed score distribution weights."
      ];
      
      const isDebug = Math.random() > 0.5;
      const msgList = isDebug ? debugMessages : infoMessages;
      const message = msgList[Math.floor(Math.random() * msgList.length)];
      
      const newEvent: SystemEvent = {
        time: timeStr,
        type: isDebug ? 'DEBUG' : 'INFO',
        message
      };

      setEvents(prev => [newEvent, ...prev.slice(0, 15)]);
    }, 8000);

    return () => clearInterval(logTimer);
  }, []);

  // Filtering events list
  const filteredEvents = events.filter(e => {
    const searchString = searchVal.toLowerCase();
    return (
      e.message.toLowerCase().includes(searchString) ||
      e.type.toLowerCase().includes(searchString) ||
      e.time.toLowerCase().includes(searchString)
    );
  });

  const handleNodeClick = (nodeName: string) => {
    setActiveNode(activeNode === nodeName ? null : nodeName);
  };

  return (
    <div id="arch-view-root" className="max-w-7xl mx-auto space-y-6 select-none animate-in fade-in duration-300">
      
      {/* Visual Header Row */}
      <div id="arch-header" className="flex flex-col sm:flex-row justify-between items-start gap-4">
        <div>
          <h1 className="text-3xl font-sans font-bold tracking-tight text-on-background mb-1">Architecture Overview</h1>
          <p className="text-on-surface-variant text-sm font-sans">Live visualization of your RAG pipeline flow, orchestration graphs and performance telemetry.</p>
        </div>

        {/* Pipeline Health Widget */}
        <div id="widget-pipeline-health" className="glass-panel rounded-xl p-4 w-72 select-none border border-outline-variant/50">
          <div className="flex items-center justify-between mb-3 border-b border-outline-variant/20 pb-2">
            <span className="text-[10px] font-mono font-bold text-on-surface-variant tracking-widest">PIPELINE HEALTH</span>
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-secondary animate-pulse"></span>
              <span className="text-secondary font-mono font-bold uppercase text-[10px]">Active</span>
            </span>
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div>
              <div className="text-on-surface-variant text-[11px] font-medium uppercase mb-0.5">Uptime</div>
              <div className="text-on-surface font-mono text-sm font-semibold">99.98%</div>
            </div>
            <div>
              <div className="text-on-surface-variant text-[11px] font-medium uppercase mb-0.5">Latency</div>
              <div className="text-secondary font-mono text-sm font-bold">{latency}ms</div>
            </div>
          </div>

          <div className="mt-3.5 h-1 bg-surface-container-highest rounded-full overflow-hidden">
            <div 
              className="h-full bg-secondary transition-all duration-500" 
              style={{ width: `${Math.max(65, Math.min(95, 120 - (latency - 120)))}%`, boxShadow: "0 0 8px var(--color-secondary)" }}
            ></div>
          </div>
        </div>
      </div>

      {/* RAG Grid Pipeline Map Canvas Container */}
      <div id="canvas-rag-map" className="relative min-h-[580px] w-full rounded-2xl bg-surface-container-lowest border border-outline-variant p-6 md:p-8 overflow-hidden select-none">
        
        {/* Ambient Grid Pattern representation */}
        <div className="absolute inset-0 opacity-10 bg-grid-pattern pointer-events-none"></div>

        {/* Interactive nodes help guide block */}
        <div className="absolute top-3 left-4 text-[10px] font-mono text-on-surface-variant z-20 flex gap-2 items-center">
          <span className="material-symbols-outlined text-[12px] text-secondary">info</span>
          Click any process node to view telemetry parameters
        </div>

        {/* Flowchart Layout (Grid representation corresponding to columns) */}
        <div id="flow-grid-container" className="relative z-10 grid grid-cols-1 md:grid-cols-5 gap-6 md:gap-8 items-center h-full min-h-[460px] pt-4">
          
          {/* Column 1: Ingestion */}
          <div className="space-y-6 flex flex-col justify-center">
            <div className="text-[10px] font-mono font-bold text-on-surface-variant text-center border-b border-outline-variant/20 pb-1.5 uppercase tracking-wider block">INGESTION</div>
            
            {/* Node 1A: Data Sources */}
            <div
              onClick={() => handleNodeClick('Data Sources')}
              className={`p-4 rounded-lg border-l-4 relative cursor-pointer font-sans transition-all duration-200 ${
                activeNode === 'Data Sources'
                  ? 'glass-panel border-l-secondary border-t border-t-secondary/30 ring-1 ring-secondary/30 scale-102 shadow-lg shadow-secondary/15 z-30'
                  : 'glass-panel border-l-secondary scale-100 hover:scale-101'
              } node-pulse`}
            >
              <span className="material-symbols-outlined text-secondary text-xl mb-1.5" style={{ fontVariationSettings: "'FILL' 1" }}>upload_file</span>
              <div className="font-semibold text-on-surface text-sm">Data Sources</div>
              <div className="text-[10px] text-on-surface-variant font-mono mt-0.5">S3, GCS, Local File uploads</div>
              
              {/* Output arrow pipeline connector to Process chunking */}
              <div className="absolute -right-8 top-1/2 w-8 h-[1px] pipeline-connector hidden md:block"></div>
            </div>

            {/* Node 1B: Pre-processing */}
            <div
              onClick={() => handleNodeClick('Pre-processing')}
              className={`p-4 rounded-lg border-l-4 opacity-75 font-sans cursor-pointer transition-all duration-200 ${
                activeNode === 'Pre-processing'
                  ? 'glass-panel border-l-primary border-t border-t-primary/30 ring-1 ring-primary/30 opacity-100 scale-102 shadow-lg shadow-primary/10 z-30'
                  : 'glass-panel border-l-primary hover:opacity-100 hover:scale-101'
              }`}
            >
              <span className="material-symbols-outlined text-on-surface-variant text-xl mb-1.5">cleaning_services</span>
              <div className="font-semibold text-on-surface text-sm">Pre-processing</div>
              <div className="text-[10px] text-on-surface-variant font-mono mt-0.5">Text-conversion normalization</div>
            </div>
          </div>

          {/* Column 2: Transform / Processing */}
          <div className="space-y-6 pt-0 md:pt-12 flex flex-col justify-center">
            <div className="text-[10px] font-mono font-bold text-on-surface-variant text-center border-b border-outline-variant/20 pb-1.5 uppercase tracking-wider block">PROCESSING</div>
            
            {/* Node 2A: Chunking */}
            <div
              onClick={() => handleNodeClick('Chunking')}
              className={`p-4 rounded-lg border-l-4 relative cursor-pointer font-sans transition-all duration-200 ${
                activeNode === 'Chunking'
                  ? 'glass-panel border-l-secondary border-t border-t-secondary/30 ring-1 ring-secondary/30 scale-102 shadow-lg shadow-secondary/15 z-30'
                  : 'glass-panel border-l-secondary scale-100 hover:scale-101'
              } node-pulse`}
            >
              <span className="material-symbols-outlined text-secondary text-xl mb-1.5">rebase_edit</span>
              <div className="font-semibold text-on-surface text-sm">Chunking</div>
              <div className="text-[10px] text-on-surface-variant font-mono mt-0.5">Semantic Splitting model</div>
              
              {/* Connector to Vector Database */}
              <div className="absolute -right-8 top-1/2 w-8 h-[1px] pipeline-connector hidden md:block"></div>
            </div>

            {/* Node 2B: Embeddings */}
            <div
              onClick={() => handleNodeClick('Embeddings')}
              className={`p-4 rounded-lg border-l-4 relative font-sans cursor-pointer transition-all duration-200 ${
                activeNode === 'Embeddings'
                  ? 'glass-panel border-l-secondary border-t border-t-secondary/30 ring-1 ring-secondary/30 scale-102 shadow-lg shadow-secondary/15 z-30'
                  : 'glass-panel border-l-secondary scale-100 hover:scale-101'
              }`}
            >
              <span className="material-symbols-outlined text-secondary text-xl mb-1.5">memory</span>
              <div className="font-semibold text-on-surface text-sm">Embeddings</div>
              <div className="text-[10px] text-on-surface-variant font-mono mt-0.5">text-embedding-3 engine</div>
              
              {/* Connector to Vector Database */}
              <div className="absolute -right-8 top-1/2 w-8 h-[1px] pipeline-connector hidden md:block"></div>
            </div>
          </div>

          {/* Column 3: Storage */}
          <div className="flex flex-col items-center justify-center pt-0 md:pt-3">
            <div className="text-[10px] font-mono font-bold text-on-surface-variant text-center border-b border-outline-variant/20 pb-1.5 uppercase tracking-wider block mb-6 w-full select-none">STORAGE</div>
            
            {/* Center Disk Node */}
            <div
              onClick={() => handleNodeClick('Vector DB')}
              className={`w-32 h-32 rounded-full flex flex-col items-center justify-center relative cursor-pointer select-none transition-all duration-300 ${
                activeNode === 'Vector DB'
                  ? 'glass-panel border-secondary ring-2 ring-secondary/50 scale-105 shadow-xl shadow-secondary/20 z-30'
                  : 'glass-panel border-secondary/45 hover:border-secondary hover:scale-102'
              } node-pulse`}
            >
              <span className="material-symbols-outlined text-secondary text-4xl" style={{ fontVariationSettings: "'FILL' 1" }}>database</span>
              <div className="font-sans font-bold text-on-surface text-xs mt-1.5">Vector DB</div>
              <div className="text-[9px] text-on-surface-variant font-mono text-center px-1">Pinecone / Milvus</div>
              
              {/* Outgoing connector right column retrieval */}
              <div className="absolute -right-8 top-1/2 w-8 h-[1px] pipeline-connector hidden md:block"></div>
            </div>
          </div>

          {/* Column 4: Retrieval */}
          <div className="space-y-6 flex flex-col justify-center">
            <div className="text-[10px] font-mono font-bold text-on-surface-variant text-center border-b border-outline-variant/20 pb-1.5 uppercase tracking-wider block">RETRIEVAL</div>
            
            {/* Node 4A: Hybrid Search */}
            <div
              onClick={() => handleNodeClick('Hybrid Search')}
              className={`p-4 rounded-lg border-l-4 relative cursor-pointer font-sans transition-all duration-200 ${
                activeNode === 'Hybrid Search'
                  ? 'glass-panel border-l-secondary border-t border-t-secondary/30 ring-1 ring-secondary/30 scale-102 shadow-lg shadow-secondary/15 z-30'
                  : 'glass-panel border-l-secondary scale-100 hover:scale-101'
              }`}
            >
              <span className="material-symbols-outlined text-secondary text-xl mb-1.5" style={{ fontVariationSettings: "'FILL' 1" }}>manage_search</span>
              <div className="font-semibold text-on-surface text-sm">Hybrid Search</div>
              <div className="text-[10px] text-on-surface-variant font-mono mt-0.5">BM25 Sparse + Dense Vectors</div>
              
              {/* Connector to generation */}
              <div className="absolute -right-8 top-1/2 w-8 h-[1px] pipeline-connector hidden md:block"></div>
            </div>

            {/* Node 4B: Re-ranking */}
            <div
              onClick={() => handleNodeClick('Re-ranking')}
              className={`p-4 rounded-lg border-l-4 relative font-sans cursor-pointer transition-all duration-200 ${
                activeNode === 'Re-ranking'
                  ? 'glass-panel border-l-secondary border-t border-t-secondary/30 ring-1 ring-secondary/30 scale-102 shadow-lg shadow-secondary/15 z-30'
                  : 'glass-panel border-l-secondary scale-100 hover:scale-101'
              }`}
            >
              <span className="material-symbols-outlined text-secondary text-xl mb-1.5">filter_list</span>
              <div className="font-semibold text-on-surface text-sm">Re-ranking</div>
              <div className="text-[10px] text-on-surface-variant font-mono mt-0.5">Cohere Rerank v3 cross-encoder</div>
              
              {/* Connector */}
              <div className="absolute -right-8 top-1/2 w-8 h-[1px] pipeline-connector hidden md:block"></div>
            </div>
          </div>

          {/* Column 5: Generation */}
          <div className="space-y-6 pt-0 md:pt-12 flex flex-col justify-center">
            <div className="text-[10px] font-mono font-bold text-on-surface-variant text-center border-b border-outline-variant/20 pb-1.5 uppercase tracking-wider block">GENERATION</div>
            
            {/* Node 5A: LLM Context */}
            <div
              onClick={() => handleNodeClick('LLM Context')}
              className={`p-4 rounded-lg border-l-4 relative cursor-pointer font-sans transition-all duration-200 ${
                activeNode === 'LLM Context'
                  ? 'glass-panel border-l-secondary border-t border-t-secondary/30 ring-1 ring-secondary/30 scale-102 shadow-lg shadow-secondary/15 z-30'
                  : 'glass-panel border-l-secondary scale-100 hover:scale-101'
              } node-pulse`}
            >
              <span className="material-symbols-outlined text-secondary text-xl mb-1.5" style={{ fontVariationSettings: "'FILL' 1" }}>psychology</span>
              <div className="font-semibold text-on-surface text-sm">LLM Context</div>
              <div className="text-[10px] text-on-surface-variant font-mono mt-0.5">GPT-4 Turbo context buffer</div>
              
              {/* Arrow outward ending indicator */}
              <div className="absolute -right-7 top-1/2 text-secondary shrink-0 select-none animate-bounce-horizontal hidden md:block">
                <span className="material-symbols-outlined">arrow_forward</span>
              </div>
            </div>

            {/* Output Node - Final response */}
            <div className="p-4 rounded-lg bg-secondary/10 border border-secondary/30 flex items-center justify-center select-none font-sans">
              <div className="text-center">
                <div className="text-[9px] font-mono font-bold text-secondary tracking-widest uppercase">OUTPUT</div>
                <div className="font-bold text-on-surface text-sm mt-0.5">Final Response</div>
              </div>
            </div>
          </div>
        </div>

        {/* Informative Side overlay panel describing the active clicked node */}
        {activeNode && (
          <div id="arch-telemetry-panel" className="absolute bottom-4 right-4 max-w-sm bg-surface-container-highest border border-secondary/45 rounded-xl p-4 shadow-2xl z-40 animate-in slide-in-from-bottom-3 duration-250 text-left">
            <div className="flex justify-between items-center mb-2 border-b border-outline-variant/30 pb-1.5">
              <span className="flex items-center gap-1.5 font-bold text-xs text-secondary font-sans uppercase tracking-wider">
                <span className="material-symbols-outlined text-[14px]">info</span>
                {activeNode} Telemetry
              </span>
              <button onClick={() => setActiveNode(null)} className="text-on-surface-variant hover:text-on-surface">
                <span className="material-symbols-outlined text-sm">close</span>
              </button>
            </div>
            
            <div className="space-y-2 font-mono text-[11px] leading-relaxed text-on-surface-variant">
              {activeNode === 'Data Sources' && (
                <>
                  <p><span className="text-on-surface font-semibold">Active connectors:</span> S3 bucket (ap-south-1), GCS integration, local files.</p>
                  <p><span className="text-on-surface font-semibold">Sync index status:</span> OK. Inbound queue is empty. Average transfer rate: 1.2 MB/s.</p>
                </>
              )}
              {activeNode === 'Pre-processing' && (
                <>
                  <p><span className="text-on-surface font-semibold">Clean parser engine:</span> PyPDF2 native wrapper. Normalization pipeline is loaded.</p>
                  <p><span className="text-on-surface font-semibold">Character encoding:</span> UTF-8 strict constraint. Empty character nodes are auto-skipped.</p>
                </>
              )}
              {activeNode === 'Chunking' && (
                <>
                  <p><span className="text-on-surface font-semibold">Strategy:</span> Semantic threshold splitting.</p>
                  <p><span className="text-on-surface font-semibold">Token target window:</span> 512 max limit tokens with 10% overlap step settings.</p>
                </>
              )}
              {activeNode === 'Embeddings' && (
                <>
                  <p><span className="text-on-surface font-semibold">Model:</span> OpenAI text-embedding-3-small.</p>
                  <p><span className="text-on-surface font-semibold">Precision:</span> Normalized float32 vectors. 1,536 dimensions matrix format.</p>
                </>
              )}
              {activeNode === 'Vector DB' && (
                <>
                  <p><span className="text-on-surface font-semibold">Primary Provider:</span> Pinecone Vector Index server.</p>
                  <p><span className="text-on-surface font-semibold">Index status:</span> Online. Active shards: 3. Vector dimensionality: 1,536.</p>
                </>
              )}
              {activeNode === 'Hybrid Search' && (
                <>
                  <p><span className="text-on-surface font-semibold">Orchestrator:</span> Reciprocal Rank Fusion blending logic (k=60).</p>
                  <p><span className="text-on-surface font-semibold">Keyword weight:</span> Sparse BM25 via Elasticsearch server indexes.</p>
                </>
              )}
              {activeNode === 'Re-ranking' && (
                <>
                  <p><span className="text-on-surface font-semibold">Model ID:</span> BGE-Reranker-v2-m3 Cross-Encoder.</p>
                  <p><span className="text-on-surface font-semibold">Parameters:</span> Candidate score extraction step. Max top retrieved sequences: 5.</p>
                </>
              )}
              {activeNode === 'LLM Context' && (
                <>
                  <p><span className="text-on-surface font-semibold">Active LLM:</span> GPT-4 Turbo server endpoint.</p>
                  <p><span className="text-on-surface font-semibold">Context details:</span> Stitched reranked snippets. Max tokens allocated: 8,192.</p>
                </>
              )}
            </div>
          </div>
        )}

        {/* Ambient bottom decoration */}
        <div className="absolute bottom-0 left-0 w-full h-1/2 bg-gradient-to-t from-secondary/5 to-transparent pointer-events-none"></div>
      </div>

      {/* Secondary Row: Live Logs & Telemetry widgets */}
      <div id="arch-secondary-row" className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Live Logs Card block */}
        <div className="glass-panel rounded-xl p-5 col-span-1 md:col-span-2 select-none border border-outline-variant/50">
          <div className="flex items-center justify-between mb-4 border-b border-outline-variant/20 pb-2">
            <h3 className="font-sans font-bold text-sm text-on-surface flex items-center gap-2">
              <span className="material-symbols-outlined text-secondary shrink-0">terminal</span>
              Live System Events
            </h3>
            <span className="text-xs text-on-surface-variant font-mono">Showing {filteredEvents.length} matching events</span>
          </div>
          
          <div className="space-y-2 font-mono text-[11px] leading-relaxed max-h-56 overflow-y-auto pr-1">
            {filteredEvents.length === 0 ? (
              <div className="text-center py-6 text-on-surface-variant italic">No system events find matching the search criteria.</div>
            ) : (
              filteredEvents.map((e, index) => (
                <div key={index} className="flex gap-4 py-1.5 border-b border-outline-variant/15 align-baseline items-start">
                  <span className="text-on-surface-variant w-24 shrink-0 font-mono">{e.time}</span>
                  <span className={`shrink-0 font-mono font-bold ${
                    e.type === 'INFO' ? 'text-secondary' : e.type === 'WARN' ? 'text-amber-400' : 'text-primary'
                  }`}>
                    [{e.type}]
                  </span>
                  <span className="text-on-surface/90 text-left flex-grow-0">{e.message}</span>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Metric widgets block */}
        <div className="space-y-6">
          <div className="glass-panel rounded-xl p-5 border border-outline-variant/50">
            <div className="text-on-surface-variant font-mono font-bold text-[10px] uppercase tracking-wider mb-2">VECTOR DIMENSIONALITY</div>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-bold font-sans text-on-surface tracking-tight">1,536</span>
              <span className="text-on-surface-variant text-xs font-sans">dense dimensions</span>
            </div>
            <p className="text-[10px] text-on-surface-variant font-mono mt-1 select-none">Configured via OpenAI Embeddings</p>
          </div>

          <div className="glass-panel rounded-xl p-5 border border-outline-variant/60 relative">
            <div className="text-on-surface-variant font-mono font-bold text-[10px] uppercase tracking-wider mb-2">TOTAL INDEXED CHUNKS</div>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-bold font-sans text-on-surface tracking-tight">2.4M</span>
              <span className="text-secondary text-xs font-bold font-sans">+12% vs last week</span>
            </div>
            <div className="mt-2 text-[10px] text-on-surface-variant font-mono select-none">
              Pinecone indexes: 2.1M | Milvus backup: 300k
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
