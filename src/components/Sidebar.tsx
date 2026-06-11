/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { ScreenType, Experiment } from '../types';

interface SidebarProps {
  currentScreen: ScreenType;
  setScreen: (screen: ScreenType) => void;
  onNewExperiment: () => void;
  onShowDocs: () => void;
  onShowSupport: () => void;
  onLogOut: () => void;
  experiments: Experiment[];
}

export default function Sidebar({
  currentScreen,
  setScreen,
  onNewExperiment,
  onShowDocs,
  onShowSupport,
  onLogOut,
  experiments
}: SidebarProps) {
  return (
    <aside id="side-nav-aside" className="flex flex-col h-full py-4 px-3 border-r border-outline-variant bg-surface-container-low w-60 shrink-0 select-none">
      {/* Brand Header */}
      <div id="side-nav-brand" className="px-3 mb-8">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded bg-secondary flex items-center justify-center text-on-secondary shadow-sm shadow-secondary/25">
            <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>account_tree</span>
          </div>
          <div>
            <div className="font-sans font-black text-on-surface text-base leading-tight">RAG Pipeline</div>
            <div className="text-[10px] text-on-surface-variant tracking-wider font-mono font-bold uppercase opacity-80">v2.4.0-stable</div>
          </div>
        </div>
      </div>

      {/* Primary Navigation */}
      <nav id="side-nav-links" className="flex-1 space-y-1 px-1">
        <button
          id="nav-btn-architecture"
          onClick={() => setScreen('ARCHITECTURE')}
          className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all active:translate-x-1 ${
            currentScreen === 'ARCHITECTURE'
              ? 'bg-secondary-container text-on-secondary-container font-semibold shadow-md shadow-secondary/5'
              : 'text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface'
          }`}
        >
          <span className="material-symbols-outlined shrink-0">account_tree</span>
          <span className="font-sans">Architecture</span>
        </button>

        <button
          id="nav-btn-ingestion"
          onClick={() => setScreen('INGESTION')}
          className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all active:translate-x-1 ${
            currentScreen === 'INGESTION'
              ? 'bg-secondary-container text-on-secondary-container font-semibold shadow-md shadow-secondary/5'
              : 'text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface'
          }`}
        >
          <span className="material-symbols-outlined shrink-0">database</span>
          <span className="font-sans">Data Ingestion</span>
        </button>

        <button
          id="nav-btn-retrieval"
          onClick={() => setScreen('RETRIEVAL')}
          className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all active:translate-x-1 ${
            currentScreen === 'RETRIEVAL'
              ? 'bg-secondary-container text-on-secondary-container font-semibold shadow-md shadow-secondary/5'
              : 'text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface'
          }`}
        >
          <span className="material-symbols-outlined shrink-0">search_insights</span>
          <span className="font-sans">Retrieval</span>
        </button>

        <button
          id="nav-btn-evaluation"
          onClick={() => setScreen('EVALUATION')}
          className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all active:translate-x-1 ${
            currentScreen === 'EVALUATION'
              ? 'bg-secondary-container text-on-secondary-container font-semibold shadow-md shadow-secondary/5'
              : 'text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface'
          }`}
        >
          <span className="material-symbols-outlined shrink-0" style={currentScreen === 'EVALUATION' ? { fontVariationSettings: "'FILL' 1" } : {}}>analytics</span>
          <span className="font-sans">Evaluation</span>
        </button>
      </nav>

      {/* Navigation Footer Controls */}
      <div id="side-nav-footer" className="px-2 mt-auto pt-4 space-y-4">
        {/* New Experiment Button */}
        <button
          id="side-action-new-experiment"
          onClick={onNewExperiment}
          className="w-full bg-primary text-on-primary py-2.5 px-3 rounded-lg font-bold text-sm flex items-center justify-center gap-2 cursor-pointer active:scale-95 hover:brightness-110 shadow-lg shadow-primary/10 transition-all font-sans"
        >
          <span className="material-symbols-outlined text-[18px]">add</span>
          New Experiment
        </button>

        <div className="border-t border-outline-variant pt-3 space-y-1">
          <button
            id="side-footer-docs"
            onClick={onShowDocs}
            className="w-full flex items-center gap-3 px-3 py-2 text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface rounded-lg cursor-pointer transition-colors text-left text-xs"
          >
            <span className="material-symbols-outlined text-[18px]">menu_book</span>
            <span className="font-sans">Docs &amp; Guide</span>
          </button>

          <button
            id="side-footer-support"
            onClick={onShowSupport}
            className="w-full flex items-center gap-3 px-3 py-2 text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface rounded-lg cursor-pointer transition-colors text-left text-xs"
          >
            <span className="material-symbols-outlined text-[18px]">contact_support</span>
            <span className="font-sans">Support</span>
          </button>

          <button
            id="side-footer-logout"
            onClick={onLogOut}
            className="w-full flex items-center gap-3 px-3 py-2 text-rose-400 hover:bg-rose-950/20 rounded-lg cursor-pointer transition-colors text-left text-xs mt-2"
          >
            <span className="material-symbols-outlined text-[18px] text-rose-400">encrypted</span>
            <span className="font-sans font-semibold">Lock Profile</span>
          </button>
        </div>
      </div>
    </aside>
  );
}
