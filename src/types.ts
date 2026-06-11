/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type ScreenType = 'AUTH' | 'ARCHITECTURE' | 'INGESTION' | 'RETRIEVAL' | 'EVALUATION';

export interface UserSession {
  isLoggedIn?: boolean;
  email: string;
  name: string;
  avatarUrl: string;
}

export interface Toast {
  id: string;
  message: string;
  type: 'info' | 'success' | 'warn';
}

export interface IngestionJob {
  id: string;
  batchId: string;
  progress: number; // 0 to 100
  tokensProcessed: number;
  totalTokens: number;
  activeWorkers: number;
  tokensPerSec: number;
  status: 'In Progress' | 'Completed' | 'Pending';
}

export interface RetrievalResult {
  id: string;
  title: string;
  score: number;
  source: string;
  chunks: number[];
  relevance: number; // 0-100 for the Distribution chart
  content: string;
}

export interface VectorCandidate {
  text: string;
  score: number;
}

export interface BM25Candidate {
  text: string;
  score: number;
}

export interface TestCase {
  id: string;
  query: string;
  verdict: 'PASS' | 'FAIL';
  feedback: string;
  runTime: string;
  subType: string; // "Hallucination" | "Context Miss" | "Good"
}

export interface SystemEvent {
  time: string;
  type: 'INFO' | 'DEBUG' | 'WARN';
  message: string;
}

export interface Experiment {
  id: string;
  name: string;
  version: string;
  date: string;
  status: 'Active' | 'Draft' | 'Archived';
}
