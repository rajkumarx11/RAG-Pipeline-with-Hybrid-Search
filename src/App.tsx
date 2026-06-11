/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { ScreenType, UserSession, Experiment, Toast } from './types';
import AuthScreen from './components/AuthScreen';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import ArchitectureView from './components/ArchitectureView';
import IngestionView from './components/IngestionView';
import RetrievalView from './components/RetrievalView';
import EvaluationView from './components/EvaluationView';

export default function App() {
  // Authentication & Guard rails
  const [isLoggedIn, setIsLoggedIn] = useState(true);
  const [session, setSession] = useState<UserSession>({
    name: 'Aetheris Dev',
    email: 'dev@company.ai',
    avatarUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuB4j2kIwc-8TeFYCxkPXuDDEyroNKzvDSBpKCOyAzKnDoog6cwjIogS2pdYs86sNgDMF_wA8P7EARPRJJSi_5Cv9kqYv1_HXmO2RF-2nyrDtcWa4lAUiEBOSVlZVTxvVx31smZTEXv9PLBPxBhysLj-b5VU7MPVlN1WI3HoFFvHJhJdxKxxRFl38exDgFrZa_bYW3ZHYrR-h2-0pOL8gvImiDqEgXZlcHt79RPsX1R-GHr1DFxvmnsXTr72EXZKNxhS_QK5Lva1iUU'
  });

  // Navigation and State Controls
  const [currentScreen, setScreen] = useState<ScreenType>('ARCHITECTURE');
  const [searchVal, setSearchVal] = useState('');
  const [isDevMode, setIsDevMode] = useState(true);
  const [experiments, setExperiments] = useState<Experiment[]>([
    { id: '1', name: 'Baseline Semantic v1' },
    { id: '2', name: 'RRF Hybrid k=60' }
  ]);

  // Modals & Popups controls
  const [showDeployModal, setShowDeployModal] = useState(false);
  const [deployStep, setDeployStep] = useState(0);
  const [deployProgress, setDeployProgress] = useState(0);

  const [showDocsModal, setShowDocsModal] = useState(false);
  const [showSupportModal, setShowSupportModal] = useState(false);
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [showNotificationsModal, setShowNotificationsModal] = useState(false);

  // Transient Toast notification system
  const [toasts, setToasts] = useState<Toast[]>([]);

  // System Settings local preference states
  const [allowCache, setAllowCache] = useState(true);
  const [cohereRerank, setCohereRerank] = useState(true);
  const [precisionLimit, setPrecisionLimit] = useState('Float32');

  const addToast = (msg: string, type: 'info' | 'success' | 'warn' = 'success') => {
    const id = `${Date.now()}_${Math.random().toString(36).slice(2, 11)}`;
    setToasts(prev => [...prev, { id, message: msg, type }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 4500);
  };

  // Run deployment progress step bar simulation
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (showDeployModal && deployStep < 4) {
      timer = setInterval(() => {
        setDeployProgress(prev => {
          if (prev >= 100) {
            setDeployStep(s => s + 1);
            return 0;
          }
          return prev + 6;
        });
      }, 100);
    } else if (showDeployModal && deployStep === 4) {
      addToast("Production infrastructure update completed! API is stable and live.", "success");
      setShowDeployModal(false);
      setDeployStep(0);
      setDeployProgress(0);
    }
    return () => clearInterval(timer);
  }, [showDeployModal, deployStep]);

  // Auth bypass helper for the developer
  const handleLoginSuccess = (email: string) => {
    setSession(prev => ({
      ...prev,
      email,
      name: email.split('@')[0].toUpperCase() + ' Engineer'
    }));
    setIsLoggedIn(true);
    addToast('Authentication Handshake established. Session is verified.', 'success');
  };

  const handleLogOut = () => {
    setIsLoggedIn(false);
    addToast('Credential token revoked. Session locked.', 'info');
  };

  const handleNewExperiment = () => {
    const name = prompt("Specify custom Experiment tag:", "Retrieval test partition #3");
    if (name) {
      const newExp = { id: Date.now().toString(), name };
      setExperiments(prev => [...prev, newExp]);
      addToast(`New optimization experiment partition registered: "${name}"`, 'success');
    }
  };

  // Main UI Screen dispatcher
  const renderActiveScreen = () => {
    switch (currentScreen) {
      case 'ARCHITECTURE':
        return <ArchitectureView searchVal={searchVal} isDevMode={isDevMode} />;
      case 'INGESTION':
        return <IngestionView searchVal={searchVal} addToast={addToast} />;
      case 'RETRIEVAL':
        return <RetrievalView searchVal={searchVal} />;
      case 'EVALUATION':
        return <EvaluationView searchVal={searchVal} />;
      default:
        return <ArchitectureView searchVal={searchVal} isDevMode={isDevMode} />;
    }
  };

  // If user is locked, show Screen 5 (AuthScreen)
  if (!isLoggedIn) {
    return <AuthScreen onLoginSuccess={handleLoginSuccess} />;
  }

  return (
    <div id="application-root" className="min-h-screen w-full bg-background text-on-background flex font-sans overflow-hidden relative">
      {/* Background canvas noise grit */}
      <div className="absolute inset-0 z-0 bg-grid-pattern opacity-10 pointer-events-none"></div>

      {/* Primary Sidebar Panel */}
      <Sidebar
        currentScreen={currentScreen}
        setScreen={setScreen}
        onNewExperiment={handleNewExperiment}
        onShowDocs={() => setShowDocsModal(true)}
        onShowSupport={() => setShowSupportModal(true)}
        onLogOut={handleLogOut}
        experiments={experiments}
      />

      {/* Main Container Frame */}
      <div className="flex-1 flex flex-col h-screen min-w-0 z-10 relative">
        <Header
          currentScreen={currentScreen}
          session={session}
          setScreen={setScreen}
          searchVal={searchVal}
          setSearchVal={setSearchVal}
          isDevMode={isDevMode}
          setIsDevMode={setIsDevMode}
          onDeploy={() => {
            setDeployStep(0);
            setDeployProgress(0);
            setShowDeployModal(true);
          }}
          onShowSettings={() => setShowSettingsModal(true)}
          onShowNotifications={() => setShowNotificationsModal(true)}
        />

        {/* Floating toast notifications array wrapper */}
        <div id="toasts-alert-container" className="fixed bottom-6 right-6 z-50 flex flex-col gap-3 max-w-sm pointer-events-none select-none select-none">
          {toasts.map(t => (
            <div
              key={t.id}
              className={`p-4 rounded-xl border flex items-center gap-3 shadow-2xl relative pointer-events-auto select-none animate-in slide-in-from-right duration-200 ${
                t.type === 'success'
                  ? 'bg-emerald-950/40 text-emerald-300 border-emerald-550/40'
                  : t.type === 'warn'
                  ? 'bg-amber-950/40 text-amber-300 border-amber-550/40'
                  : 'bg-surface-container-highest text-on-surface border-outline-variant'
              }`}
            >
              <span className="material-symbols-outlined shrink-0 text-md">
                {t.type === 'success' ? 'check_circle' : t.type === 'warn' ? 'warning' : 'info'}
              </span>
              <span className="text-xs font-mono font-semibold">{t.message}</span>
            </div>
          ))}
        </div>

        {/* Scrollable Workspace canvas screen */}
        <main className="flex-1 min-h-0 overflow-y-auto p-6 md:p-8">
          {renderActiveScreen()}
        </main>
      </div>

      {/* 1. Modal: Deploy Execution Pipeline Flow */}
      {showDeployModal && (
        <div id="deploy-modal-overlay" className="fixed inset-0 bg-background/85 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="bg-surface-container-highest border border-outline-variant rounded-xl p-6 max-w-md w-full text-left space-y-6 shadow-2xl animate-in zoom-in-95 duration-200">
            <div className="flex justify-between items-center border-b border-outline-variant/30 pb-2">
              <h3 className="font-sans font-black text-sm text-on-surface tracking-wider flex items-center gap-2">
                <span className="material-symbols-outlined text-secondary animate-pulse">cloud_sync</span>
                PRODUCTION DEPLOYMENT RUN
              </h3>
              <button 
                onClick={() => {
                  setShowDeployModal(false);
                  setDeployStep(0);
                  setDeployProgress(0);
                }} 
                className="text-on-surface-variant hover:text-on-surface outline-none"
              >
                <span className="material-symbols-outlined text-base">close</span>
              </button>
            </div>

            <div className="space-y-4">
              {/* Deploy checklist status logs */}
              <div className="space-y-2.5 text-xs font-mono select-none">
                <div className="flex justify-between items-center">
                  <span className={deployStep >= 1 ? "text-secondary font-bold" : "text-on-surface-variant"}>
                    {deployStep >= 1 ? '✓' : '●'} 1. Validate vector bucket boundaries
                  </span>
                  {deployStep === 0 && <span className="text-[10px] text-secondary animate-pulse font-sans">Active...</span>}
                </div>
                <div className="flex justify-between items-center">
                  <span className={deployStep >= 2 ? "text-secondary font-bold" : "text-on-surface-variant"}>
                    {deployStep >= 2 ? '✓' : '●'} 2. Sync BGE-Reranker shards context
                  </span>
                  {deployStep === 1 && <span className="text-[10px] text-secondary animate-pulse font-sans">Active...</span>}
                </div>
                <div className="flex justify-between items-center">
                  <span className={deployStep >= 3 ? "text-secondary font-bold" : "text-on-surface-variant"}>
                    {deployStep >= 3 ? '✓' : '●'} 3. Re-index 1.5M cached embeddings
                  </span>
                  {deployStep === 2 && <span className="text-[10px] text-secondary animate-pulse font-sans">Active...</span>}
                </div>
                <div className="flex justify-between items-center">
                  <span className={deployStep >= 4 ? "text-secondary font-bold" : "text-on-surface-variant"}>
                    {deployStep >= 4 ? '✓' : '●'} 4. Final production staging handshake
                  </span>
                  {deployStep === 3 && <span className="text-[10px] text-secondary animate-pulse font-sans">Active...</span>}
                </div>
              </div>

              {/* Progress bar scale */}
              <div className="space-y-1.5">
                <div className="flex justify-between text-[11px] font-mono leading-none">
                  <span className="text-on-surface-variant">Step Compilation Status:</span>
                  <span className="text-secondary font-bold">{deployProgress}%</span>
                </div>
                <div className="h-1.5 w-full bg-surface-container-low rounded-full overflow-hidden select-none">
                  <div className="bg-secondary h-full transition-all duration-100" style={{ width: `${deployProgress}%` }}></div>
                </div>
              </div>
            </div>

            <div className="text-[10px] text-on-surface-variant font-mono border-t border-outline-variant/15 pt-3 select-none leading-relaxed">
              Caution: Initializing production deployment sync invalidates active load-balancer token cache tags.
            </div>
          </div>
        </div>
      )}

      {/* 2. Modal: Documentation & Guidebook */}
      {showDocsModal && (
        <div id="docs-modal-overlay" className="fixed inset-0 bg-background/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="bg-surface-container-highest border border-outline-variant rounded-xl p-6 max-w-2xl w-full text-left space-y-4 shadow-2xl overflow-hidden flex flex-col max-h-[85vh]">
            <div className="flex justify-between items-center border-b border-outline-variant/30 pb-2.5 shrink-0 select-none">
              <h3 className="font-sans font-bold text-md text-on-surface flex items-center gap-2">
                <span className="material-symbols-outlined text-secondary">menu_book</span>
                RAG CORE ARCHITECTURE GUIDE
              </h3>
              <button onClick={() => setShowDocsModal(false)} className="text-on-surface-variant hover:text-on-surface outline-none">
                <span className="material-symbols-outlined text-base">close</span>
              </button>
            </div>

            <div className="flex-1 overflow-y-auto space-y-4 pr-1 text-xs select-text">
              <h4 className="font-bold text-sm text-primary">1. Hybrid Fusion Retrieval Logic</h4>
              <p className="text-on-surface-variant leading-relaxed">In order to optimize semantic precision, RAG Core embeds dual-retrieval pipeline pathways: Reciprocal Rank Fusion aggregates the sorting metrics of Sparse keyword clusters (BM25) with Dense vector embeddings (OpenAI text-embedding-3-small) sequentially.</p>
              
              <h4 className="font-bold text-sm text-primary">2. Ingestion &amp; Token Boundaries</h4>
              <p className="text-on-surface-variant leading-relaxed">Our text pre-processing stage normalizes structural margins and strips empty character layouts automatically. To ensure logical preservation across overlapping boundaries, we employ semantic percentile splitting. This parses documents when theme valleys fluctuate past standard thresholds.</p>

              <h4 className="font-bold text-sm text-primary">3. Cross-Encoder Validation</h4>
              <p className="text-on-surface-variant leading-relaxed">Retrieved context snippets are validated using the BGE-Reranker-v2-m3 model. Highly fact-correlated snippets are placed at the head of context payloads, reducing LLM context "lost in the middle" degradation anomalies.</p>
            </div>

            <div className="border-t border-outline-variant/15 pt-3 text-center text-[10px] text-on-surface-variant font-mono select-none">
              Last revised: May 2026. Version v2.4.0-stable core.
            </div>
          </div>
        </div>
      )}

      {/* 3. Modal: Support tickets dialog */}
      {showSupportModal && (
        <div id="support-modal-overlay" className="fixed inset-0 bg-background/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="bg-surface-container-highest border border-outline-variant rounded-xl p-6 max-w-md w-full text-left space-y-4 shadow-2xl">
            <div className="flex justify-between items-center border-b border-outline-variant/30 pb-2 shrink-0 select-none">
              <h3 className="font-sans font-bold text-sm text-on-surface flex items-center gap-1.5 uppercase tracking-wider">
                <span className="material-symbols-outlined text-secondary">contact_support</span>
                Enterprise Support Desk
              </h3>
              <button onClick={() => setShowSupportModal(false)} className="text-on-surface-variant hover:text-on-surface outline-none">
                <span className="material-symbols-outlined text-base">close</span>
              </button>
            </div>

            <div className="space-y-4 text-xs font-sans">
              <p className="text-on-surface-variant leading-relaxed">Submit a secure developer support ticket directly to our engineers, or schedule a diagnostic telemetry review.</p>
              
              <div className="space-y-3 select-none text-left">
                <div className="space-y-1">
                  <label className="text-[10px] font-mono font-bold text-on-surface-variant uppercase">Subject Category</label>
                  <select className="w-full p-2 bg-surface-container-low border border-outline-variant rounded text-xs text-on-surface focus:border-secondary outline-none">
                    <option>Pipeline Index Out Of Memory</option>
                    <option>Reranker Heartbeat Failures</option>
                    <option>S3 Bucket Synchronizer Timeout</option>
                    <option>Model Handshake Telemetry Latency</option>
                  </select>
                </div>
                
                <div className="space-y-1">
                  <label className="text-[10px] font-mono font-bold text-on-surface-variant uppercase">Ticket Narrative Briefing</label>
                  <textarea 
                    rows={3} 
                    className="w-full p-2 bg-surface-container-low border border-outline-variant rounded text-xs text-on-surface focus:border-secondary outline-none resize-none"
                    placeholder="Describe exact error stack logs..."
                  />
                </div>
              </div>

              <button
                onClick={() => {
                  alert("Support ticket logged successfully! Incident response ID: #INC-77292.");
                  setShowSupportModal(false);
                }}
                className="w-full py-2 bg-secondary text-on-secondary font-bold font-sans rounded hover:brightness-110 active:scale-95 transition-all text-xs cursor-pointer"
              >
                LOG SUPPORT TICKET
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 4. Modal: System Configuration Variables */}
      {showSettingsModal && (
        <div id="settings-modal-overlay" className="fixed inset-0 bg-background/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="bg-surface-container-highest border border-outline-variant rounded-xl p-6 max-w-md w-full text-left space-y-5 shadow-2xl">
            <div className="flex justify-between items-center border-b border-outline-variant/30 pb-2 shrink-0 select-none">
              <h3 className="font-sans font-bold text-sm text-on-surface flex items-center gap-1.5 uppercase tracking-wider">
                <span className="material-symbols-outlined text-secondary">settings</span>
                Global Pipeline Settings
              </h3>
              <button onClick={() => setShowSettingsModal(false)} className="text-on-surface-variant hover:text-on-surface outline-none">
                <span className="material-symbols-outlined text-base">close</span>
              </button>
            </div>

            <div className="space-y-4 font-sans text-xs">
              <p className="text-on-surface-variant leading-relaxed">Customize baseline parameters directly affecting embeddings synchronization and telemetry validation loops.</p>
              
              <div className="space-y-3.5 select-none text-left">
                {/* Switch 1: Allow Cache */}
                <label className="flex items-center justify-between p-2.5 rounded bg-surface-container-low border border-outline-variant/30 cursor-pointer hover:bg-surface-container hover:border-secondary transition-all">
                  <div className="leading-tight">
                    <p className="font-bold text-on-surface">Embedding Cache Layer</p>
                    <p className="text-[10px] text-on-surface-variant font-mono mt-0.5">Increases speed on redundant queries</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={allowCache}
                    onChange={(e) => {
                      setAllowCache(e.target.checked);
                      addToast(e.target.checked ? 'Embedding Cache enabled.' : 'Embedding Cache disabled.', 'info');
                    }}
                    className="w-4 h-4 rounded text-secondary border-outline-variant focus:ring-secondary cursor-pointer"
                  />
                </label>

                {/* Switch 2: Cohere Rerank Toggle */}
                <label className="flex items-center justify-between p-2.5 rounded bg-surface-container-low border border-outline-variant/30 cursor-pointer hover:bg-surface-container hover:border-secondary transition-all">
                  <div className="leading-tight">
                    <p className="font-bold text-on-surface">Auto Cross-Encoder validation</p>
                    <p className="text-[10px] text-on-surface-variant font-mono mt-0.5">Applies cohere / BGE Reranker calculations</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={cohereRerank}
                    onChange={(e) => {
                      setCohereRerank(e.target.checked);
                      addToast(e.target.checked ? 'Cross-Encoder reranking active.' : 'Cross-Encoder reranking bypassed.', 'info');
                    }}
                    className="w-4 h-4 rounded text-secondary border-outline-variant focus:ring-secondary cursor-pointer"
                  />
                </label>

                {/* Dropdown 3: Precision Limit */}
                <div className="space-y-1">
                  <label className="text-[10px] font-mono font-bold text-on-surface-variant uppercase">Vector Matrix Precision</label>
                  <select 
                    value={precisionLimit} 
                    onChange={(e) => {
                      setPrecisionLimit(e.target.value);
                      addToast(`Pipeline precision format set to: ${e.target.value}`, 'success');
                    }}
                    className="w-full p-2 bg-surface-container-low border border-outline-variant rounded select-none text-xs text-on-surface focus:border-secondary outline-none cursor-pointer"
                  >
                    <option value="Float32">Float32 Standard (Full matrix accuracy)</option>
                    <option value="Float16">Float16 Quantized (50% compression block)</option>
                    <option value="Uint8">Uint8 Binary (Speed priority - some loss)</option>
                  </select>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 5. Modal: Active Notification Hub */}
      {showNotificationsModal && (
        <div id="notifications-modal-overlay" className="fixed inset-0 bg-background/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="bg-surface-container-highest border border-outline-variant rounded-xl p-6 max-w-md w-full text-left space-y-4 shadow-2xl">
            <div className="flex justify-between items-center border-b border-outline-variant/30 pb-2 shrink-0 select-none">
              <h3 className="font-sans font-bold text-sm text-on-surface flex items-center gap-1.5 uppercase tracking-wider">
                <span className="material-symbols-outlined text-secondary">notifications</span>
                System Alerts Hub
              </h3>
              <button onClick={() => setShowNotificationsModal(false)} className="text-on-surface-variant hover:text-on-surface outline-none">
                <span className="material-symbols-outlined text-base">close</span>
              </button>
            </div>

            <div className="space-y-3 max-h-80 overflow-y-auto pr-1">
              <div className="p-3 bg-rose-950/20 text-rose-300 border border-rose-900/40 rounded flex gap-3 text-xs leading-relaxed">
                <span className="material-symbols-outlined text-rose-400 shrink-0 text-md">warning</span>
                <div>
                  <p className="font-bold mb-0.5">Pinecone Queue Latency Limit</p>
                  <p className="text-[11px] opacity-80 leading-normal">System backup queues exceeded 450ms. RRF bypassed cache boundaries automatically.</p>
                  <span className="text-[9px] font-mono text-rose-400 block mt-1">2 hours ago</span>
                </div>
              </div>

              <div className="p-3 bg-surface-container-low text-on-surface border border-outline-variant/20 rounded flex gap-3 text-xs leading-relaxed">
                <span className="material-symbols-outlined text-secondary shrink-0 text-md">check_circle</span>
                <div>
                  <p className="font-bold mb-0.5">Ingestion Index Job Synced</p>
                  <p className="text-[11px] text-on-surface-variant leading-normal">Batch #ING-991 verified and loaded 12,482 chunk sets into active index buckets.</p>
                  <span className="text-[9px] font-mono text-on-surface-variant block mt-1">1 day ago</span>
                </div>
              </div>
            </div>

            <button
              onClick={() => {
                addToast("All alerts cleared.", "info");
                setShowNotificationsModal(false);
              }}
              className="w-full py-2 bg-surface-container-high border border-outline-variant text-[11px] font-mono text-on-surface hover:bg-outline-variant rounded text-xs font-semibold cursor-pointer select-none outline-none"
            >
              Mark all as read
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
