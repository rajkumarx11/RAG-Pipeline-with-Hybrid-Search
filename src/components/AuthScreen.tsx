/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, FormEvent } from 'react';

interface AuthScreenProps {
  onLoginSuccess: (email: string) => void;
}

export default function AuthScreen({ onLoginSuccess }: AuthScreenProps) {
  const [activeTab, setActiveTab] = useState<'login' | 'signup'>('login');
  const [email, setEmail] = useState('dev@company.ai');
  const [password, setPassword] = useState('password123');
  const [confirmPassword, setConfirmPassword] = useState('password123');
  const [rememberMe, setRememberMe] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [particles, setParticles] = useState<{ id: number; left: number; duration: number; opacity: number }[]>([]);

  // Particle generation logic for the ambient glowing background
  useEffect(() => {
    const defaultParticles = Array.from({ length: 30 }).map((_, i) => ({
      id: i,
      left: Math.random() * 100,
      duration: Math.random() * 4 + 4,
      opacity: Math.random() * 0.4 + 0.1
    }));
    setParticles(defaultParticles);

    const interval = setInterval(() => {
      setParticles(prev => [
        ...prev.slice(1),
        {
          id: Date.now() + Math.random(),
          left: Math.random() * 100,
          duration: Math.random() * 4 + 4,
          opacity: Math.random() * 0.4 + 0.1
        }
      ]);
    }, 400);

    return () => clearInterval(interval);
  }, []);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!email || !email.includes('@')) {
      setErrorMsg('Please specify a valid enterprise email ID.');
      return;
    }
    if (password.length < 6) {
      setErrorMsg('Secure passphrase must have at least 6 characters.');
      return;
    }

    if (activeTab === 'signup' && password !== confirmPassword) {
      setErrorMsg('Passphrase confirmation does not match original.');
      return;
    }

    setIsLoading(true);
    // Simulate encryption and handshake
    setTimeout(() => {
      setIsLoading(false);
      onLoginSuccess(email);
    }, 1200);
  };

  const handleSSOLogin = (provider: string) => {
    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      onLoginSuccess(`developer@${provider.toLowerCase()}.com`);
    }, 1000);
  };

  return (
    <div id="auth-screen-root" className="min-h-screen w-full bg-background text-on-background flex flex-col font-sans overflow-hidden relative">
      {/* Background radial grit grid */}
      <div className="absolute inset-0 z-0 bg-grid-pattern opacity-20 pointer-events-none"></div>

      {/* Floating particles represent secure digital keys floating upwards */}
      <div id="auth-particle-container" className="absolute inset-0 z-0 pointer-events-none overflow-hidden">
        {particles.map(p => (
          <div
            key={p.id}
            className="data-particle"
            style={{
              left: `${p.left}vw`,
              top: '110vh',
              animationDuration: `${p.duration}s`,
              opacity: p.opacity
            }}
          />
        ))}
      </div>

      {/* Transparent Fixed Header */}
      <header id="auth-screen-header" className="fixed top-0 left-0 w-full z-10 flex justify-between items-center px-8 py-4 bg-background/50 border-b border-outline-variant/30 backdrop-blur-md select-none">
        <div className="flex items-center gap-2">
          <span className="material-symbols-outlined text-secondary font-bold text-2xl animate-pulse" style={{ fontVariationSettings: "'FILL' 1" }}>hub</span>
          <span className="font-sans text-lg font-bold text-primary">Aetheris AI</span>
        </div>
        <div className="flex items-center gap-6">
          <div className="hidden md:flex gap-6">
            <a className="text-xs font-mono text-on-surface-variant hover:text-secondary transition-colors" href="#docs">Documentation</a>
            <a className="text-xs font-mono text-on-surface-variant hover:text-secondary transition-colors flex items-center gap-1.5" href="#status">
              <span className="w-1.5 h-1.5 rounded-full bg-secondary-container"></span>
              System Live
            </a>
          </div>
          <div className="flex gap-2 text-on-surface-variant">
            <span className="material-symbols-outlined hover:text-secondary transition-colors cursor-pointer text-[18px]">help</span>
            <span className="material-symbols-outlined hover:text-secondary transition-colors cursor-pointer text-[18px]">security</span>
          </div>
        </div>
      </header>

      {/* Central Login Widget box */}
      <main id="auth-screen-main" className="flex-grow flex items-center justify-center relative z-10 px-4 mt-8">
        <div id="auth-card-wrapper" className="w-full max-w-[440px] glass-effect border border-outline-variant rounded-xl overflow-hidden shadow-2xl transition-all duration-300 transform">
          
          {/* Operable tabs list */}
          <div className="flex border-b border-outline-variant bg-surface-container-low select-none">
            <button
              onClick={() => {
                setActiveTab('login');
                setErrorMsg('');
              }}
              className={`flex-1 py-3 text-xs tracking-wider font-mono font-bold border-b-2 transition-all duration-200 outline-none ${
                activeTab === 'login'
                  ? 'text-secondary border-secondary bg-surface-variant'
                  : 'text-on-surface-variant hover:bg-surface-container hover:text-on-surface'
              }`}
            >
              LOGIN
            </button>
            <button
              onClick={() => {
                setActiveTab('signup');
                setErrorMsg('');
              }}
              className={`flex-1 py-3 text-xs tracking-wider font-mono font-bold border-b-2 transition-all duration-200 outline-none ${
                activeTab === 'signup'
                  ? 'text-secondary border-secondary bg-surface-variant'
                  : 'text-on-surface-variant hover:bg-surface-container hover:text-on-surface'
              }`}
            >
              CREATE ACCOUNT
            </button>
          </div>

          <div className="p-8 space-y-6">
            <div className="text-center space-y-1">
              <h1 className="text-xl font-bold text-primary tracking-tight">
                {activeTab === 'login' ? 'Access RAG Core' : 'Create Identity'}
              </h1>
              <p className="text-xs text-on-surface-variant">
                {activeTab === 'login'
                  ? 'Initialize your secure development environment'
                  : 'Establish your credentials for the secure neural pipeline'}
              </p>
            </div>

            {errorMsg && (
              <div className="bg-rose-950/20 text-rose-300 border border-rose-900/50 p-3 rounded text-xs flex gap-2 items-center animate-shake">
                <span className="material-symbols-outlined text-[16px] shrink-0 text-rose-400">warning</span>
                <span>{errorMsg}</span>
              </div>
            )}

            {/* Google / GitHub Single Sign On buttons */}
            <div className="grid grid-cols-2 gap-4">
              <button
                type="button"
                onClick={() => handleSSOLogin('GitHub')}
                disabled={isLoading}
                className="flex items-center justify-center gap-2 py-2 px-3 border border-outline-variant rounded bg-surface-container-high hover:bg-surface-variant hover:border-secondary/40 transition-all cursor-pointer glow-hover text-xs font-mono font-bold text-on-surface disabled:opacity-50"
              >
                {/* SVG for GitHub */}
                <svg className="w-4 h-4 fill-on-surface" viewBox="0 0 24 24">
                  <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" />
                </svg>
                GITHUB
              </button>
              <button
                type="button"
                onClick={() => handleSSOLogin('Google')}
                disabled={isLoading}
                className="flex items-center justify-center gap-2 py-2 px-3 border border-outline-variant rounded bg-surface-container-high hover:bg-surface-variant hover:border-secondary/40 transition-all cursor-pointer glow-hover text-xs font-mono font-bold text-on-surface disabled:opacity-50"
              >
                {/* SVG for Google */}
                <svg className="w-4 h-4 fill-on-surface" viewBox="0 0 24 24">
                  <path d="M12.48 10.92v3.28h7.84c-.24 1.84-.9 3.47-1.92 4.67-1.2 1.2-3.05 2.46-6.32 2.46-5.14 0-9.18-4.15-9.18-9.28s4.04-9.28 9.18-9.28c2.84 0 4.92 1.11 6.46 2.56l2.31-2.31C18.58 1.12 15.82 0 12.48 0 6.62 0 1.8 4.82 1.8 10.68S6.62 21.36 12.48 21.36c3.15 0 5.54-1.04 7.42-2.99 1.93-1.93 2.54-4.66 2.54-6.86 0-.64-.05-1.24-.14-1.79h-9.82z" />
                </svg>
                GOOGLE
              </button>
            </div>

            <div className="relative flex items-center justify-center select-none">
              <div className="w-full border-t border-outline-variant"></div>
              <span className="absolute bg-surface-container-low text-[10px] font-mono px-3 font-semibold text-on-surface-variant">OR CONTINUE WITH</span>
            </div>

            {/* Direct Login Credit Forms */}
            <form onSubmit={handleSubmit} className="space-y-4 text-left">
              <div className="space-y-1">
                <label className="text-[10px] font-mono font-bold text-on-surface-variant tracking-wider">WORK EMAIL</label>
                <div id="wrapper-input-email" className="relative">
                  <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-outline text-[18px]">alternate_email</span>
                  <input
                    id="auth-input-email"
                    className="w-full pl-10 pr-3 py-2 bg-surface-container-lowest border border-outline-variant rounded focus:border-secondary focus:ring-1 focus:ring-secondary outline-none text-xs text-on-surface font-mono placeholder-on-surface-variant/40"
                    placeholder="dev@company.ai"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-mono font-bold text-on-surface-variant tracking-wider">SECURE PASSPHRASE</label>
                <div id="wrapper-input-pass" className="relative">
                  <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-outline text-[18px]">lock_open</span>
                  <input
                    id="auth-input-password"
                    className="w-full pl-10 pr-3 py-2 bg-surface-container-lowest border border-outline-variant rounded focus:border-secondary focus:ring-1 focus:ring-secondary outline-none text-xs text-on-surface font-mono placeholder-on-surface-variant/40"
                    placeholder="••••••••"
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                </div>
              </div>

              {activeTab === 'signup' && (
                <div className="space-y-1 animate-in fade-in slide-in-from-top-2 duration-200">
                  <label className="text-[10px] font-mono font-bold text-on-surface-variant tracking-wider">CONFIRM PASSPHRASE</label>
                  <div className="relative">
                    <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-outline text-[18px]">verified_user</span>
                    <input
                      id="auth-confirm-password"
                      className="w-full pl-10 pr-3 py-2 bg-surface-container-lowest border border-outline-variant rounded focus:border-secondary focus:ring-1 focus:ring-secondary outline-none text-xs text-on-surface font-mono placeholder-on-surface-variant/40"
                      placeholder="••••••••"
                      type="password"
                      required
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                    />
                  </div>
                </div>
              )}

              <div className="flex items-center justify-between select-none">
                <label className="flex items-center gap-2 cursor-pointer group">
                  <input
                    type="checkbox"
                    className="w-4 h-4 rounded border-outline-variant bg-surface-container-lowest text-secondary focus:ring-offset-0 focus:ring-secondary cursor-pointer"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                  />
                  <span className="text-[11px] font-mono text-on-surface-variant group-hover:text-primary transition-colors">Remember session</span>
                </label>
                {activeTab === 'login' && (
                  <button
                    type="button"
                    onClick={() => alert("Credentials bypass: email developer and secure password preset is loaded.")}
                    className="text-[11px] font-mono text-secondary hover:underline cursor-pointer outline-none bg-transparent border-none p-0"
                  >
                    Forgot?
                  </button>
                )}
              </div>

              <button
                id="auth-action-submit"
                disabled={isLoading}
                type="submit"
                className="w-full py-3 bg-secondary text-on-secondary font-bold text-xs font-mono tracking-wider rounded hover:brightness-110 active:scale-[0.98] transition-all duration-150 shadow-lg shadow-secondary/10 flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
              >
                {isLoading ? (
                  <>
                    <span className="material-symbols-outlined animate-spin text-[16px]">refresh</span>
                    AUTHENTICATING...
                  </>
                ) : activeTab === 'login' ? (
                  'INITIALIZE ACCESS'
                ) : (
                  'DEPLOY ACCOUNT'
                )}
              </button>
            </form>
          </div>

          {/* Secure system status banner inside auth footprint */}
          <div className="px-8 py-3 bg-surface-container-high flex items-center justify-center gap-6 border-t border-outline-variant select-none">
            <div className="flex items-center gap-1.5">
              <div className="w-2 h-2 rounded-full bg-secondary-container animate-pulse"></div>
              <span className="text-[10px] font-mono text-on-surface-variant font-semibold">Core Engine: Online</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="material-symbols-outlined text-[14px] text-on-surface-variant">encrypted</span>
              <span className="text-[10px] font-mono text-on-surface-variant">AES-256</span>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer id="auth-screen-footer" className="w-full py-4 px-8 flex flex-col md:flex-row justify-between items-center gap-2 bg-background border-t border-outline-variant/30 select-none">
        <span className="text-[10px] font-mono text-on-surface-variant">© 2026 Aetheris Systems. AES-256 Encrypted.</span>
        <div className="flex gap-6">
          <a className="text-[10px] font-mono text-on-surface-variant hover:text-secondary underline decoration-secondary" href="#docs">Documentation</a>
          <a className="text-[10px] font-mono text-on-surface-variant hover:text-secondary underline decoration-secondary" href="#tos">Terms of Service</a>
          <a className="text-[10px] font-mono text-on-surface-variant hover:text-secondary underline decoration-secondary" href="#status">System Status</a>
        </div>
      </footer>
    </div>
  );
}
