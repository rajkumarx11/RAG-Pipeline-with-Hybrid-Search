/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { ScreenType, UserSession } from '../types';

interface HeaderProps {
  currentScreen: ScreenType;
  session: UserSession;
  setScreen: (screen: ScreenType) => void;
  searchVal: string;
  setSearchVal: (val: string) => void;
  isDevMode: boolean;
  setIsDevMode: (val: boolean) => void;
  onDeploy: () => void;
  onShowSettings: () => void;
  onShowNotifications: () => void;
}

export default function Header({
  currentScreen,
  session,
  setScreen,
  searchVal,
  setSearchVal,
  isDevMode,
  setIsDevMode,
  onDeploy,
  onShowSettings,
  onShowNotifications
}: HeaderProps) {
  const [showProfileCard, setShowProfileCard] = useState(false);

  // Determine dynamic tabs based on the active screen
  const renderDynamicTabs = () => {
    switch (currentScreen) {
      case 'ARCHITECTURE':
        return (
          <div id="header-tabs-arch" className="hidden md:flex items-center ml-8 gap-6 h-full">
            <button
              onClick={() => setScreen('ARCHITECTURE')}
              className="text-secondary font-bold border-b-2 border-secondary h-16 flex items-center cursor-pointer text-sm font-sans transition-all active:scale-95"
            >
              Architecture
            </button>
            <button
              onClick={() => setScreen('EVALUATION')}
              className="text-on-surface-variant hover:text-secondary transition-colors cursor-pointer h-16 flex items-center text-sm font-sans"
            >
              Logs
            </button>
            <button
              onClick={() => setScreen('INGESTION')}
              className="text-on-surface-variant hover:text-secondary transition-colors cursor-pointer h-16 flex items-center text-sm font-sans"
            >
              Models
            </button>
          </div>
        );
      case 'INGESTION':
        return (
          <div id="header-tabs-ingest" className="hidden md:flex items-center ml-8 gap-6 h-full">
            <button
              onClick={() => setScreen('ARCHITECTURE')}
              className="text-on-surface-variant hover:text-secondary transition-colors cursor-pointer h-16 flex items-center text-sm font-sans"
            >
              Pipeline
            </button>
            <button
              onClick={() => setScreen('INGESTION')}
              className="text-secondary font-bold border-b-2 border-secondary h-16 flex items-center cursor-pointer text-sm font-sans transition-all active:scale-95"
            >
              Ingestion
            </button>
            <button
              onClick={() => setScreen('RETRIEVAL')}
              className="text-on-surface-variant hover:text-secondary transition-colors cursor-pointer h-16 flex items-center text-sm font-sans"
            >
              Optimization
            </button>
          </div>
        );
      case 'RETRIEVAL':
        return (
          <div id="header-tabs-retrieve" className="hidden md:flex items-center ml-8 gap-6 h-full">
            <button
              onClick={() => setScreen('RETRIEVAL')}
              className="text-secondary font-bold border-b-2 border-secondary h-16 flex items-center cursor-pointer text-sm font-sans transition-all active:scale-95"
            >
              Fusion Stage
            </button>
            <button
              onClick={() => setScreen('ARCHITECTURE')}
              className="text-on-surface-variant hover:text-secondary transition-colors cursor-pointer h-16 flex items-center text-sm font-sans"
            >
              Logs
            </button>
            <button
              onClick={() => setScreen('EVALUATION')}
              className="text-on-surface-variant hover:text-secondary transition-colors cursor-pointer h-16 flex items-center text-sm font-sans"
            >
              Telemetry
            </button>
          </div>
        );
      case 'EVALUATION':
      default:
        return (
          <div id="header-tabs-eval" className="hidden md:flex items-center ml-8 gap-6 h-full">
            <button
              onClick={() => setScreen('EVALUATION')}
              className="text-secondary font-bold border-b-2 border-secondary h-16 flex items-center cursor-pointer text-sm font-sans transition-all active:scale-95"
            >
              Evaluation
            </button>
            <button
              onClick={() => setScreen('RETRIEVAL')}
              className="text-on-surface-variant hover:text-secondary transition-colors cursor-pointer h-16 flex items-center text-sm font-sans"
            >
              Queries
            </button>
            <button
              onClick={() => setScreen('ARCHITECTURE')}
              className="text-on-surface-variant hover:text-secondary transition-colors cursor-pointer h-16 flex items-center text-sm font-sans"
            >
              Metrics
            </button>
          </div>
        );
    }
  };

  // Adaptive placeholder text in Search Box
  const getSearchPlaceholder = () => {
    switch (currentScreen) {
      case 'ARCHITECTURE':
        return 'Search live events & keys...';
      case 'INGESTION':
        return 'Search document chunks...';
      case 'RETRIEVAL':
        return 'Search queries & candidates...';
      case 'EVALUATION':
        return 'Search test cases (e.g. TC-88)...';
      default:
        return 'Search components...';
    }
  };

  return (
    <header className="flex justify-between items-center px-8 w-full h-16 sticky top-0 z-40 bg-surface border-b border-outline-variant shrink-0 select-none">
      <div className="flex items-center gap-4 h-full">
        <span className="font-sans font-bold text-lg text-primary tracking-tight">RAG_Core_Engine</span>
        
        {/* Navigation Tabs based on context */}
        {renderDynamicTabs()}
      </div>

      <div className="flex items-center gap-4">
        {/* Interactive Search Bar wrapper */}
        <div className="flex items-center bg-surface-container-high rounded-full px-4 py-1 border border-outline-variant focus-within:border-secondary shadow-inner transition-all w-48 sm:w-64 focus-within:w-72">
          <span className="material-symbols-outlined text-on-surface-variant mr-1 text-base">search</span>
          <input
            id="global-header-search"
            type="text"
            className="bg-transparent border-none focus:ring-0 text-xs text-on-surface w-full outline-none placeholder-on-surface-variant/75 py-0.5"
            placeholder={getSearchPlaceholder()}
            value={searchVal}
            onChange={(e) => setSearchVal(e.target.value)}
          />
          {searchVal && (
            <button 
              onClick={() => setSearchVal('')} 
              className="text-on-surface-variant hover:text-on-surface ml-1 transition-colors outline-none"
              title="Clear search"
            >
              <span className="material-symbols-outlined text-sm">close</span>
            </button>
          )}
        </div>

        {/* Deploy button with popup feedback */}
        <button
          id="header-btn-deploy"
          onClick={onDeploy}
          className="bg-secondary-container text-on-secondary-container px-4 py-1.5 rounded-lg font-bold text-xs hover:opacity-90 active:scale-95 transition-all font-sans cursor-pointer shadow-md shadow-secondary/10"
        >
          Deploy to Prod
        </button>

        {/* Dev Mode toggle button */}
        <button
          id="header-btn-devmode"
          onClick={() => setIsDevMode(!isDevMode)}
          className={`px-4 py-1.5 rounded-lg font-bold text-xs transition-colors border font-sans cursor-pointer ${
            isDevMode
              ? 'bg-secondary/15 text-secondary border-secondary/40'
              : 'text-on-surface-variant border-outline-variant hover:bg-surface-container-high'
          }`}
        >
          {isDevMode ? 'Dev Mode: On' : 'Dev Mode: Off'}
        </button>

        {/* Utility panel icons */}
        <div className="flex gap-3 text-on-surface-variant border-l border-outline-variant pl-4">
          <button
            id="header-icn-notifications"
            onClick={onShowNotifications}
            className="material-symbols-outlined cursor-pointer hover:text-secondary transition-colors origin-center hover:scale-110 active:scale-90"
            title="Notifications"
          >
            notifications
          </button>
          <button
            id="header-icn-settings"
            onClick={onShowSettings}
            className="material-symbols-outlined cursor-pointer hover:text-secondary transition-colors hover:rotate-45 duration-300"
            title="Settings"
          >
            settings
          </button>
        </div>

        {/* User profile dropdown anchor */}
        <div className="relative">
          <button
            id="header-profile-avatar"
            onClick={() => setShowProfileCard(!showProfileCard)}
            className="w-8 h-8 rounded-full bg-primary-container border border-outline-variant overflow-hidden hover:border-secondary transition-colors cursor-pointer select-none relative focus:outline-none focus:ring-1 focus:ring-secondary"
          >
            <img
              alt="User Profile"
              className="w-full h-full object-cover"
              src={session.avatarUrl}
            />
          </button>

          {showProfileCard && (
            <div id="profile-dropdown-card" className="absolute right-0 mt-2 w-64 bg-surface-container-highest border border-outline-variant rounded-xl p-4 shadow-xl z-50 text-left animate-in fade-in slide-in-from-top-2 duration-200">
              <div className="flex gap-3 items-center mb-3">
                <div className="w-10 h-10 rounded-full overflow-hidden border border-secondary shadow-sm">
                  <img src={session.avatarUrl} alt={session.name} className="w-full h-full object-cover" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-on-surface leading-snug">{session.name}</h4>
                  <p className="text-[11px] font-mono text-on-surface-variant leading-none">{session.email}</p>
                </div>
              </div>
              
              <div className="border-t border-outline-variant pt-2 space-y-1.5 text-xs">
                <div className="flex justify-between py-1 px-1">
                  <span className="text-on-surface-variant font-mono">ROLE:</span>
                  <span className="text-secondary font-mono font-bold uppercase">RAG Architect</span>
                </div>
                <div className="flex justify-between py-1 px-1">
                  <span className="text-on-surface-variant font-mono">STATUS:</span>
                  <span className="flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-secondary-container animate-pulse"></span>
                    <span className="text-secondary font-mono font-bold uppercase">SECURED</span>
                  </span>
                </div>
              </div>

              <div className="border-t border-outline-variant mt-3 pt-2 text-center text-[10px] text-on-surface-variant select-none">
                Core Encryption Type: AES-256
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
