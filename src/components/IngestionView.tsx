/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useRef, FormEvent } from 'react';

interface ChunkInfo {
  id: number;
  text: string;
  tokens: number;
  density: number;
}

interface IngestionViewProps {
  searchVal: string;
  addToast?: (msg: string, type?: 'info' | 'success' | 'warn') => void;
}

function runChunkingAlgorithm(text: string, windowSize: number): ChunkInfo[] {
  // Split document into sentences safely
  const sentences = text.split(/(?<=[.!?])\s+/).filter(s => s.trim().length > 0);
  
  if (sentences.length === 0) {
    return [];
  }

  const maxTokens = windowSize; 
  let currentChunkText: string[] = [];
  let currentTokens = 0;
  const chunks: ChunkInfo[] = [];

  sentences.forEach((sentence) => {
    const sentenceTokens = Math.max(5, Math.ceil(sentence.length / 4.2));
    
    if (currentTokens + sentenceTokens > maxTokens && currentChunkText.length > 0) {
      const fullText = currentChunkText.join(" ");
      chunks.push({
        id: chunks.length + 1,
        text: fullText,
        tokens: currentTokens,
        density: parseFloat((0.82 + (fullText.length % 15) / 100).toFixed(2))
      });

      // Handle overlap: carry last sentence forward
      const lastSentence = currentChunkText[currentChunkText.length - 1];
      const lastTokens = Math.max(5, Math.ceil(lastSentence.length / 4.2));
      
      currentChunkText = [lastSentence, sentence];
      currentTokens = lastTokens + sentenceTokens;
    } else {
      currentChunkText.push(sentence);
      currentTokens += sentenceTokens;
    }
  });

  if (currentChunkText.length > 0) {
    const fullText = currentChunkText.join(" ");
    chunks.push({
      id: chunks.length + 1,
      text: fullText,
      tokens: currentTokens,
      density: parseFloat((0.82 + (fullText.length % 15) / 100).toFixed(2))
    });
  }

  return chunks;
}

function performDataCleaning(
  text: string, 
  options: { stripArtifacts: boolean; normalizeSpaces: boolean; markdown: boolean; stopwords: boolean }
): string {
  let result = text;

  // 1. Strip system/parser comments and metadata blobs
  if (options.stripArtifacts) {
    result = result
      .split('\n')
      .filter(line => {
        const trimmed = line.trim();
        return (
          !trimmed.startsWith('/*') &&
          !trimmed.startsWith('*/') &&
          !trimmed.startsWith('//') &&
          !trimmed.startsWith('*') &&
          !trimmed.includes('[PARSED METADATA')
        );
      })
      .join('\n');
    
    result = result.replace(/\/\*[\s\S]*?\*\//g, '');
    result = result.replace(/\[PARSED METADATA OVERVIEW:.*?\]/gi, '');
  }

  // 2. Clear markdown signs (e.g. # headings, asterisks for bold, backticks)
  if (options.markdown) {
    result = result
      .replace(/#+\s+/g, '') 
      .replace(/[*_]{1,3}/g, '') 
      .replace(/`{1,3}[\s\S]*?`{1,3}/g, '') 
      .replace(/\[(.*?)\]\((.*?)\)/g, '$1'); 
  }

  // 3. Clear double spaces and normalize multi-line bloat
  if (options.normalizeSpaces) {
    result = result
      .replace(/\r\n/g, '\n')
      .replace(/\n{2,}/g, '\n\n') 
      .replace(/[ \t]+/g, ' '); 
  }

  // 4. Remove common stopwords if selected
  if (options.stopwords) {
    const stopwords = new Set([
      'the', 'is', 'at', 'which', 'on', 'a', 'an', 'and', 'are', 'as', 'by', 'for', 'from', 'in', 'of', 'to', 'with', 'that', 'this', 'it'
    ]);
    result = result
      .split(/\s+/)
      .filter(word => !stopwords.has(word.toLowerCase().replace(/[^a-z]/gi, '')))
      .join(' ');
  }

  return result.trim();
}

export default function IngestionView({ searchVal, addToast }: IngestionViewProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  // Custom manual sample text that represents the document
  const initialDocText = `Large Language Models have revolutionized the field of natural language processing by enabling complex understanding of context. However, the limitation of context windows remains a primary challenge for RAG systems. Semantic chunking addresses this by dividing documents not just by character count, but by thematic boundaries. By analyzing the cosine similarity between adjacent sentences, the system can determine where a logical break in topic occurs. This prevents the "lost in the middle" phenomenon where critical information is split across non-overlapping chunks, thereby decreasing retrieval accuracy. Recursive Character Text Splitting remains a baseline, but the industry is moving towards Embeddings-based Splitting. In this approach, we look for 'valleys' in similarity as natural break points for our vector database ingestion layer.`;

  // Simulator State
  const [windowOverlap, setWindowOverlap] = useState(10);
  const [windowSize, setWindowSize] = useState(512);
  const [docText, setDocText] = useState(initialDocText);
  const [semanticChunks, setSemanticChunks] = useState<ChunkInfo[]>(() => 
    runChunkingAlgorithm(initialDocText, 512)
  );
  
  const [chunksGenerated, setChunksGenerated] = useState(semanticChunks.length);
  const [avgDensity, setAvgDensity] = useState(0.89);
  const [tokensCount, setTokensCount] = useState(() => Math.floor(initialDocText.length / 4.2));

  // Ingestion Job Progress controls
  const [progressVal, setProgressVal] = useState(100);
  const [isProcessing, setIsProcessing] = useState(false);
  const [uploadedFiles, setUploadedFiles] = useState<string[]>(['whitepaper_v3.pdf']);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [showConnectorModal, setShowConnectorModal] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [activeVisualizerTab, setActiveVisualizerTab] = useState<'editor' | 'chunks'>('editor');

  // Sliding window visualization animator offsets
  const [slidingOffset, setSlidingOffset] = useState(20);
  const [animDirection, setAnimDirection] = useState(1);

  // Python code string copier state
  const [codeCopied, setCodeCopied] = useState(false);

  // Data cleaning states
  const [cleanStripArtifacts, setCleanStripArtifacts] = useState(true);
  const [cleanNormalizeSpaces, setCleanNormalizeSpaces] = useState(true);
  const [cleanMarkdown, setCleanMarkdown] = useState(false);
  const [cleanStopwords, setCleanStopwords] = useState(false);
  
  const [cleanedTextOutput, setCleanedTextOutput] = useState('');
  const [originalStatsSize, setOriginalStatsSize] = useState(0);
  const [cleanedStatsSize, setCleanedStatsSize] = useState(0);
  const [hasCleaned, setHasCleaned] = useState(false);
  const [isCleaning, setIsCleaning] = useState(false);
  const [downloadFormat, setDownloadFormat] = useState<'json' | 'txt' | 'csv'>('json');

  const handleCleanData = () => {
    setIsCleaning(true);
    setOriginalStatsSize(docText.length);
    
    setTimeout(() => {
      const cleaned = performDataCleaning(docText, {
        stripArtifacts: cleanStripArtifacts,
        normalizeSpaces: cleanNormalizeSpaces,
        markdown: cleanMarkdown,
        stopwords: cleanStopwords
      });
      
      setCleanedTextOutput(cleaned);
      setCleanedStatsSize(cleaned.length);
      setHasCleaned(true);
      setIsCleaning(false);
      
      // Update docText with the newly cleaned text
      setDocText(cleaned);
      
      if (addToast) {
        addToast("Pipeline text cleaned and normalized successfully!", "success");
      }
    }, 600);
  };

  const handleDownloadCleanedData = () => {
    const activeText = cleanedTextOutput || docText;
    const targetChunks = runChunkingAlgorithm(activeText, windowSize);
    
    let fileContent = '';
    let fileName = '';
    let mimeType = '';

    if (downloadFormat === 'txt') {
      fileContent = activeText;
      fileName = 'cleaned_document_output.txt';
      mimeType = 'text/plain;charset=utf-8';
    } else if (downloadFormat === 'json') {
      const structuredObject = {
        metadata: {
          original_source: uploadedFiles[0] || 'manual_entry.txt',
          processing_timestamp: new Date().toISOString(),
          cleaning_rules_applied: {
            strip_artifacts: cleanStripArtifacts,
            normalize_spaces: cleanNormalizeSpaces,
            strip_markdown: cleanMarkdown,
            filter_stopwords: cleanStopwords
          },
          total_tokens: Math.floor(activeText.length / 4.2),
          chunks_count: targetChunks.length
        },
        chunks: targetChunks.map(c => ({
          chunk_id: c.id,
          text: c.text,
          token_metric: c.tokens,
          density_score: c.density
        }))
      };
      fileContent = JSON.stringify(structuredObject, null, 2);
      fileName = 'structured_rag_chunks.json';
      mimeType = 'application/json;charset=utf-8';
    } else if (downloadFormat === 'csv') {
      const headers = ['Chunk ID', 'Tokens', 'Density Score', 'Text Content'];
      const rows = targetChunks.map(c => [
        c.id, 
        c.tokens, 
        c.density, 
        `"${c.text.replace(/"/g, '""')}"`
      ]);
      fileContent = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
      fileName = 'structured_rag_chunks.csv';
      mimeType = 'text/csv;charset=utf-8';
    }

    const blob = new Blob([fileContent], { type: mimeType });
    const url = URL.createObjectURL(blob);
    
    const downloadLink = document.createElement('a');
    downloadLink.href = url;
    downloadLink.download = fileName;
    document.body.appendChild(downloadLink);
    downloadLink.click();
    
    document.body.removeChild(downloadLink);
    URL.revokeObjectURL(url);

    if (addToast) {
      addToast(`Downloaded processed corpus as ${fileName.toUpperCase()}!`, 'success');
    }
  };

  // Background animator for sliding window preview
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (isProcessing) {
      timer = setInterval(() => {
        setSlidingOffset(prev => {
          let next = prev + animDirection * 15;
          if (next > 115) {
            setAnimDirection(-1);
            return 115;
          }
          if (next < 10) {
            setAnimDirection(1);
            return 10;
          }
          return next;
        });
      }, 300);
    }
    return () => clearInterval(timer);
  }, [isProcessing, animDirection]);

  // Handle active progress bar loading or loop
  useEffect(() => {
    let progressTimer: NodeJS.Timeout;
    if (isProcessing) {
      progressTimer = setInterval(() => {
        setProgressVal(prev => {
          const next = prev + 5;
          if (next >= 100) {
            clearInterval(progressTimer);
            setTimeout(() => {
              setIsProcessing(false);
              setProgressVal(100);
              
              // Re-segment text
              const parsed = runChunkingAlgorithm(docText, windowSize);
              setSemanticChunks(parsed);
              setChunksGenerated(parsed.length);
              
              if (addToast) {
                addToast(`Segmented documents successfully! Created ${parsed.length} semantic chunks.`, 'success');
              }
              
              // Focus chunks visualizer automatically
              setActiveVisualizerTab('chunks');
            }, 0);
            return 100;
          }
          return next;
        });
      }, 70);
    }
    return () => clearInterval(progressTimer);
  }, [isProcessing, docText, windowSize, addToast]);

  // Re-calculate chunks if user updates properties or text directly during raw editing
  useEffect(() => {
    if (!isProcessing) {
      const parsed = runChunkingAlgorithm(docText, windowSize);
      setSemanticChunks(parsed);
      setChunksGenerated(parsed.length);
      const characterLength = docText.length;
      setTokensCount(Math.floor(characterLength / 4.2));
    }
  }, [docText, windowSize, isProcessing]);

  // Execute chunking button trigger
  const handleTriggerRun = () => {
    setIsProcessing(true);
    setProgressVal(0);
    setActiveVisualizerTab('editor');
    if (addToast) {
      addToast('Initializing active semantic chunking pipeline sweep...', 'info');
    }
  };

  const handleCopyCode = () => {
    const code = `from langchain_experimental.text_splitter import SemanticChunker
from langchain_openai.embeddings import OpenAIEmbeddings

# Initialize the semantic splitter with a threshold
embeddings = OpenAIEmbeddings(model="text-embedding-3-small")

text_splitter = SemanticChunker(
    embeddings, 
    breakpoint_threshold_type="percentile",
    breakpoint_threshold_amount=0.85
)

# Load document and create chunks
with open("whitepaper_v3.pdf") as f:
    raw_text = f.read()

docs = text_splitter.create_documents([raw_text])

# Push to vector store
vectorstore.add_documents(docs)
print(f"Created {len(docs)} semantic chunks.")`;
    
    navigator.clipboard.writeText(code);
    setCodeCopied(true);
    setTimeout(() => setCodeCopied(false), 2000);
  };

  // File import processor
  const handleFileImport = (file: File) => {
    const allowedExtensions = ['txt', 'md', 'json', 'csv', 'html', 'css', 'js', 'ts'];
    const extension = file.name.split('.').pop()?.toLowerCase() || '';
    
    if (allowedExtensions.includes(extension) || file.type.startsWith('text/')) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const text = e.target?.result as string;
        if (text) {
          setDocText(text);
          setUploadedFiles(prev => {
            if (prev.includes(file.name)) return prev;
            return [...prev, file.name];
          });
          
          setTokensCount(Math.floor(text.length / 4.2));
          setIsProcessing(true);
          setProgressVal(0);
          setShowUploadModal(false);
          setActiveVisualizerTab('editor');
          
          if (addToast) {
            addToast(`Successfully imported text from "${file.name}". running chunker...`, 'success');
          }
        }
      };
      reader.readAsText(file);
    } else {
      // PDF or binary files simulated extract
      setUploadedFiles(prev => {
        if (prev.includes(file.name)) return prev;
        return [...prev, file.name];
      });
      
      const simulatedText = `/* [PARSED METADATA OVERVIEW: ${file.name}] */\n\nAetheris Document Parser resolved the content layers of "${file.name}" (Capacity: ${(file.size / 1024).toFixed(1)} KB).\n\nKey Thematic Sentences Extracted:\n- "Decentralized consensus parameters remain vital when configuring high-latency edge nodes."\n- "Vector accuracy limits should be balanced against low memory capabilities of local clusters."\n- "BGE Reranker calculations are applied automatically to filter out context degradation."\n\nFile is active and ready inside the document pipeline. Click "Run Chunker" to synchronize.`;
      setDocText(simulatedText);
      setTokensCount(Math.floor(simulatedText.length / 4.2));
      setIsProcessing(true);
      setProgressVal(0);
      setShowUploadModal(false);
      setActiveVisualizerTab('editor');
      
      if (addToast) {
        addToast(`Successfully parsed layout metadata context from binary document "${file.name}".`, 'info');
      }
    }
  };

  const triggerFilePicker = () => {
    fileInputRef.current?.click();
  };

  return (
    <div id="ingest-view-root" className="max-w-7xl mx-auto space-y-6 select-none animate-in fade-in duration-300">
      
      {/* View Header section */}
      <div id="ingest-header" className="flex flex-col sm:flex-row justify-between items-end gap-4">
        <div className="text-left">
          <h1 className="text-3xl font-sans font-bold tracking-tight text-primary mb-1">Chunking &amp; Ingestion</h1>
          <p className="text-on-surface-variant text-sm font-sans">Optimizing document segmentation for semantic retrieval context windows.</p>
        </div>

        {/* Current status chip/bar */}
        <div className="flex gap-4">
          <div className="bg-surface-container-high border border-outline-variant/60 rounded-xl p-3 px-5 flex items-center gap-4 select-none">
            <div className="text-xs text-left">
              <p className="text-[10px] font-mono font-bold text-on-surface-variant uppercase tracking-widest leading-none mb-1">CURRENT STATUS</p>
              <p className="text-secondary font-sans font-bold flex items-center gap-1.5 leading-none mt-1">
                <span className={`w-2 h-2 rounded-full bg-secondary ${isProcessing ? 'animate-pulse' : ''}`}></span>
                {isProcessing ? 'Processing Jobs' : 'Idle / Ready'}
              </p>
            </div>
            <div className="w-24 h-2 bg-surface-container-low rounded-full overflow-hidden shrink-0 select-none">
              <div 
                className="bg-secondary h-full transition-all duration-300"
                style={{ width: `${progressVal}%` }}
              ></div>
            </div>
            <p className="text-sm font-bold font-mono min-w-8">{progressVal}%</p>
          </div>
        </div>
      </div>

      {/* Main Sandbox Grid */}
      <div id="ingest-grid" className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        
        {/* Left column: Semantic chunk text viewer */}
        <div className="lg:col-span-7 flex flex-col gap-4">
          <div className="glass-panel rounded-xl overflow-hidden flex flex-col h-full min-h-[460px] border border-outline-variant/50">
            
            <div className="px-4 py-2.5 border-b border-outline-variant/40 flex justify-between items-center bg-surface-container-high/40 select-none">
              <div className="flex items-center gap-3">
                <span className="font-sans font-bold text-xs text-on-surface">Semantic Chunking Visualizer</span>
                
                {/* Visualizer Tab Switcher */}
                <div className="flex bg-surface-container-low border border-outline-variant/30 rounded-lg p-0.5">
                  <button
                    type="button"
                    onClick={() => setActiveVisualizerTab('editor')}
                    className={`px-2 py-0.5 text-[9px] font-mono font-bold rounded transition-all outline-none cursor-pointer ${
                      activeVisualizerTab === 'editor'
                        ? 'bg-secondary text-on-secondary shadow-sm'
                        : 'text-on-surface-variant hover:text-on-surface'
                    }`}
                  >
                    RAW TEXT
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveVisualizerTab('chunks')}
                    className={`px-2 py-0.5 text-[9px] font-mono font-bold rounded transition-all outline-none cursor-pointer ${
                      activeVisualizerTab === 'chunks'
                        ? 'bg-secondary text-on-secondary shadow-sm'
                        : 'text-on-surface-variant hover:text-on-surface'
                    }`}
                  >
                    CHUNKS ({semanticChunks.length})
                  </button>
                </div>
              </div>

              <div className="flex gap-2 text-xs">
                <div className="flex items-center gap-1">
                  <span className="text-[10px] font-mono text-on-surface-variant">Window:</span>
                  <select 
                    value={windowSize}
                    onChange={(e) => setWindowSize(Number(e.target.value))}
                    className="bg-surface-container-low border border-outline-variant text-[11px] font-mono rounded px-1 text-on-surface font-semibold outline-none focus:border-secondary"
                  >
                    <option value={256}>256 tokens</option>
                    <option value={512}>512 tokens</option>
                    <option value={1024}>1024 tokens</option>
                  </select>
                </div>
                <div className="flex items-center gap-1">
                  <span className="text-[10px] font-mono text-on-surface-variant">Overlap:</span>
                  <select 
                    value={windowOverlap}
                    onChange={(e) => setWindowOverlap(Number(e.target.value))}
                    className="bg-surface-container-low border border-outline-variant text-[11px] font-mono rounded px-1 text-on-surface font-semibold outline-none focus:border-secondary"
                  >
                    <option value={5}>5%</option>
                    <option value={10}>10%</option>
                    <option value={15}>15%</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="p-6 flex-1 flex flex-col gap-6 relative overflow-hidden text-left bg-surface-container-lowest/15">
              
              {/* Radial dots grid */}
              <div className="absolute inset-0 opacity-15 pointer-events-none bg-grid-pattern"></div>
              
              {activeVisualizerTab === 'editor' ? (
                <div className="flex-1 flex flex-col gap-4 relative">
                  {/* Simulated editable Document view */}
                  <textarea
                    id="visualizer-textarea"
                    value={docText}
                    onChange={(e) => setDocText(e.target.value)}
                    className="relative z-10 w-full h-full bg-transparent border-none resize-none outline-none focus:ring-0 text-xs text-on-surface-variant leading-relaxed font-sans placeholder-on-surface-variant/40"
                    placeholder="Paste custom document text block here to test embeddings splitting..."
                  />

                  {/* Animated active sliding window overlay preview */}
                  {isProcessing && (
                    <>
                      <div 
                        className="absolute left-0 w-3/4 h-20 sliding-window rounded flex items-start justify-end p-1 shadow-[0_0_20px_rgba(44,212,191,0.2)] pointer-events-none transition-transform duration-300"
                        style={{ transform: `translateY(${slidingOffset}px)` }}
                      >
                        <span className="text-[9px] font-sans font-black text-secondary tracking-wider uppercase bg-surface-container-lowest border border-secondary/30 px-1 border-sm">
                          Active Window [Chunk {Math.floor(slidingOffset / 4) + 1}]
                        </span>
                      </div>

                      <div 
                        className="absolute left-1/4 w-3/4 h-24 sliding-window rounded opacity-30 border-dashed border-primary pointer-events-none transition-transform duration-300"
                        style={{ transform: `translateY(${slidingOffset + 40}px)` }}
                      >
                        <span className="text-[9px] font-sans font-bold text-primary tracking-wider uppercase bg-surface-container-lowest px-1 border border-primary/20 absolute bottom-0 right-0">
                          Overlap Buffer [{Math.floor(windowSize * (windowOverlap / 100))} tokens]
                        </span>
                      </div>
                    </>
                  )}
                </div>
              ) : (
                <div className="flex-1 overflow-y-auto space-y-3 relative z-10 max-h-[310px] pr-1 scrollbar-thin">
                  {semanticChunks.length === 0 ? (
                    <div className="text-center py-12 italic text-on-surface-variant text-xs">
                      No semantic chunks processed yet. Click "Run Chunker" to split your document.
                    </div>
                  ) : (
                    semanticChunks.map((chunk) => (
                      <div 
                        key={chunk.id}
                        className="p-3 bg-surface-container-low border border-outline-variant/30 rounded-lg hover:border-secondary/40 transition-colors cursor-text group"
                      >
                        <div className="flex items-center justify-between border-b border-outline-variant/20 pb-1.5 mb-2 select-none">
                          <span className="text-[10px] font-mono font-bold text-secondary">CHUNK #{chunk.id}</span>
                          <div className="flex gap-3 text-[9px] font-mono text-on-surface-variant">
                            <span>Tokens: <strong className="text-primary">{chunk.tokens}</strong></span>
                            <span>Density: <strong className="text-tertiary">{chunk.density}</strong></span>
                          </div>
                        </div>
                        <p className="text-xs text-on-surface font-sans leading-relaxed">{chunk.text}</p>
                      </div>
                    ))
                  )}
                </div>
              )}

              {/* Stats readout board */}
              <div className="mt-auto grid grid-cols-3 gap-4 pt-4 border-t border-outline-variant/30 select-none">
                <div className="flex flex-col text-left">
                  <span className="text-[10px] font-mono font-bold text-on-surface-variant tracking-wider uppercase">INPUT TOKENS</span>
                  <span className="text-xl font-sans font-bold text-primary mt-1">{tokensCount.toLocaleString()}</span>
                </div>
                <div className="flex flex-col text-left">
                  <span className="text-[10px] font-mono font-bold text-on-surface-variant tracking-wider uppercase">CHUNKS GENERATED</span>
                  <span className="text-xl font-sans font-bold text-secondary mt-1">{chunksGenerated}</span>
                </div>
                <div className="flex flex-col text-left">
                  <span className="text-[10px] font-mono font-bold text-on-surface-variant tracking-wider uppercase">AVG DENSITY</span>
                  <span className="text-xl font-mono font-semibold text-tertiary mt-1">{avgDensity}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right column: Code panel & Job progress */}
        <div className="lg:col-span-5 flex flex-col gap-6">
          
          {/* Syntax Code block editor frame */}
          <div className="glass-panel rounded-xl overflow-hidden flex flex-col h-full min-h-[340px] border border-outline-variant/50">
            <div className="px-4 py-2 bg-[#020617] border-b border-outline-variant flex justify-between items-center select-none">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-secondary text-[18px]">terminal</span>
                <span className="font-mono text-xs font-bold text-on-surface">semantic_chunker.py</span>
              </div>
              <div className="flex gap-1.5 shrink-0">
                <div className="w-2.5 h-2.5 rounded-full bg-rose-500/55"></div>
                <div className="w-2.5 h-2.5 rounded-full bg-amber-500/55"></div>
                <div className="w-2.5 h-2.5 rounded-full bg-secondary/55"></div>
              </div>
            </div>

            <div className="p-4 bg-[#020617] flex-1 font-mono text-[11px] leading-relaxed text-left overflow-x-auto whitespace-pre">
              <div><span className="text-tertiary">from</span> langchain_experimental.text_splitter <span className="text-tertiary">import</span> SemanticChunker</div>
              <div><span className="text-tertiary">from</span> langchain_openai.embeddings <span className="text-tertiary">import</span> OpenAIEmbeddings</div>
              <br />
              <div className="text-outline-variant italic"># Initialize the semantic splitter with a threshold</div>
              <div>embeddings = <span className="text-on-surface">OpenAIEmbeddings</span>(model=<span className="text-secondary">"text-embedding-3-small"</span>)</div>
              <br />
              <div>text_splitter = <span className="text-on-surface">SemanticChunker</span>(</div>
              <div>    embeddings, </div>
              <div>    breakpoint_threshold_type=<span className="text-secondary">"percentile"</span>,</div>
              <div>    breakpoint_threshold_amount=<span className="text-secondary">0.85</span></div>
              <div>)</div>
              <br />
              <div className="text-outline-variant italic"># Load document and create chunks</div>
              <div><span className="text-tertiary">with</span> <span className="text-on-surface">open</span>(<span className="text-secondary">"whitepaper_v3.pdf"</span>) <span className="text-tertiary">as</span> f:</div>
              <div>    raw_text = f.<span className="text-on-surface">read</span>()</div>
              <br />
              <div>docs = text_splitter.<span className="text-on-surface">create_documents</span>([raw_text])</div>
              <br />
              <div className="text-outline-variant italic"># Push to vector store</div>
              <div>vectorstore.<span className="text-on-surface">add_documents</span>(docs)</div>
              <div><span className="text-on-surface">print</span>(<span className="text-secondary">f"Created </span><span className="text-tertiary">&#123;</span><span className="text-on-surface">len(docs)</span><span className="text-tertiary">&#125;</span><span className="text-secondary"> semantic chunks."</span>)</div>
            </div>

            {/* Custom runner buttons footer */}
            <div className="px-4 py-2 bg-surface-container-high/40 border-t border-outline-variant/30 flex justify-end gap-2.5 select-none text-xs">
              <button
                type="button"
                onClick={handleCopyCode}
                className="px-3 py-1 border border-outline text-on-surface-variant font-mono font-semibold rounded hover:text-on-surface hover:border-secondary transition-all flex items-center gap-1.5 cursor-pointer outline-none active:scale-95"
              >
                <span className="material-symbols-outlined text-[15px]">{codeCopied ? 'check' : 'content_copy'}</span>
                {codeCopied ? 'Copied' : 'Copy'}
              </button>
              <button
                type="button"
                onClick={handleTriggerRun}
                className="px-4 py-1 bg-secondary text-on-secondary font-bold font-semibold rounded hover:brightness-110 active:scale-95 transition-all flex items-center gap-1.5 cursor-pointer outline-none shadow-md shadow-secondary/15"
              >
                <span className="material-symbols-outlined text-[16px]">play_arrow</span>
                Run Chunker
              </button>
            </div>
          </div>

          {/* Job Ingestion Progress Card */}
          <div className="glass-panel rounded-xl p-4 border border-secondary/20 bg-secondary/5 text-left flex flex-col justify-between">
            <div className="flex justify-between items-start mb-4">
              <div>
                <h3 className="font-bold text-on-surface text-sm">Active Ingestion Job</h3>
                <p className="text-[11px] text-on-surface-variant font-mono mt-0.5">Batch ID: #ING-992-DELTA</p>
              </div>
              <span className={`text-[10px] font-bold px-2 py-0.5 rounded border uppercase tracking-wider ${
                isProcessing
                  ? 'bg-secondary-container/20 text-secondary border-secondary/35 animate-shimmer'
                  : 'bg-emerald-950/20 text-emerald-400 border-emerald-800/35'
              }`}>
                {isProcessing ? 'In Progress' : 'Completed'}
              </span>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-[11px] font-mono leading-none">
                <span className="text-on-surface-variant font-semibold">Progress (Embedding Vectorization)</span>
                <span className="text-secondary font-bold">
                  {isProcessing ? `${(6.5 * (progressVal / 100)).toFixed(1)}M` : '6.5M'} / 6.5M tokens
                </span>
              </div>
              <div className="h-1.5 w-full bg-surface-container-low rounded-full overflow-hidden select-none">
                <div 
                  className="h-full bg-secondary transition-all duration-300" 
                  style={{ width: `${progressVal}%`, boxShadow: "0 0 8px rgba(68, 226, 205, 0.4)" }}
                ></div>
              </div>
            </div>

            <div className="mt-4 flex items-center gap-3 border-t border-outline-variant/15 pt-3 select-none">
              <div className="flex -space-x-2">
                <div className="w-6 h-6 rounded-full border border-outline-variant bg-surface-container-highest overflow-hidden">
                  <img alt="Worker Node 1" src="https://lh3.googleusercontent.com/aida-public/AB6AXuB4j2kIwc-8TeFYCxkPXuDDEyroNKzvDSBpKCOyAzKnDoog6cwjIogS2pdYs86sNgDMF_wA8P7EARPRJJSi_5Cv9kqYv1_HXmO2RF-2nyrDtcWa4lAUiEBOSVlZVTxvVx31smZTEXv9PLBPxBhysLj-b5VU7MPVlN1WI3HoFFvHJhJdxKxxRFl38exDgFrZa_bYW3ZHYrR-h2-0pOL8gvImiDqEgXZlcHt79RPsX1R-GHr1DFxvmnsXTr72EXZKNxhS_QK5Lva1iUU" className="w-full h-full object-cover" />
                </div>
                <div className="w-6 h-6 rounded-full border border-outline-variant bg-surface-container-highest overflow-hidden">
                  <img alt="Worker Node 2" src="https://lh3.googleusercontent.com/aida-public/AB6AXuBcqQZ5_008cQMO06l45GD-q_94JZ8eRIAcrePSzpOwQ-Tr4NzGHh4_8bjXm8KUabfOA8SJEUGoXbjSQ15d_2N7RI75ERSPj2UC0rYzQaqlqGEdgaHWA3oQBUX08ituXDYCpWxbURm-zKtUvdeWGsuU1lUkOqpzMFvWcqumlFL0N6t3pBKvCfWHdBNx0pnsL37Y0K1jPYLkDKaGc3s1pVrVj4HT2XTKlvUd-FL3GeuiviYzFgHacMpC2VpJTDF2RaBkraqvH07lV0A" className="w-full h-full object-cover" />
                </div>
                <div className="w-6 h-6 rounded-full border border-outline-variant bg-surface-container-highest overflow-hidden font-mono text-[9px] flex items-center justify-center font-bold text-on-surface bg-surface-container-high leading-none">
                  +1
                </div>
              </div>
              <span className="text-xs text-on-surface-variant font-sans">3 pipeline worker nodes dedicated active</span>
            </div>
          </div>
        </div>
      </div>

      {/* Interactive Data Sanitization & Export Hub */}
      <div id="cleaning-downloader-section" className="glass-panel p-6 rounded-xl border border-outline-variant/50 text-left space-y-6 relative overflow-hidden bg-surface-container-low/10">
        <div className="absolute inset-0 bg-gradient-to-r from-secondary/5 to-transparent pointer-events-none"></div>
        
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 relative z-10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-secondary/10 flex items-center justify-center border border-secondary/20">
              <span className="material-symbols-outlined text-secondary">cleaning_services</span>
            </div>
            <div>
              <h2 className="text-xl font-bold text-on-surface font-sans">Data Sanitization &amp; Export</h2>
              <p className="text-xs text-on-surface-variant font-sans">Filter out parser noise, clear layout clutter, and download the structured output corpus.</p>
            </div>
          </div>
          
          <div className="flex gap-2">
            <span className="text-[10px] bg-secondary-container/10 border border-secondary/35 text-secondary font-mono font-bold uppercase tracking-wider px-2 py-1 rounded">
              PIPELINE STAGE 02
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start relative z-10">
          {/* Cleaning switches */}
          <div className="md:col-span-5 space-y-4">
            <h3 className="text-xs font-mono font-bold text-on-surface-variant tracking-wider uppercase">CLEANING FILTERS</h3>
            
            <div className="space-y-2.5">
              {/* Option 1 */}
              <label className="flex items-center justify-between p-3 rounded-lg bg-surface-container-low border border-outline-variant/30 hover:border-secondary/30 transition-all cursor-pointer group">
                <div className="flex items-start gap-2.5">
                  <input 
                    type="checkbox" 
                    checked={cleanStripArtifacts}
                    onChange={(e) => setCleanStripArtifacts(e.target.checked)}
                    className="mt-0.5 rounded border-outline-variant text-secondary focus:ring-secondary/50"
                  />
                  <div>
                    <p className="text-xs font-bold text-on-surface group-hover:text-secondary transition-colors leading-tight">Strip Parser Artifacts</p>
                    <p className="text-[10px] text-on-surface-variant font-sans mt-0.5">Removes metadata wrappers, file headers, and asterisks.</p>
                  </div>
                </div>
              </label>

              {/* Option 2 */}
              <label className="flex items-center justify-between p-3 rounded-lg bg-surface-container-low border border-outline-variant/30 hover:border-secondary/30 transition-all cursor-pointer group">
                <div className="flex items-start gap-2.5">
                  <input 
                    type="checkbox" 
                    checked={cleanNormalizeSpaces}
                    onChange={(e) => setCleanNormalizeSpaces(e.target.checked)}
                    className="mt-0.5 rounded border-outline-variant text-secondary focus:ring-secondary/50"
                  />
                  <div>
                    <p className="text-xs font-bold text-on-surface group-hover:text-secondary transition-colors leading-tight">Normalize Whitespace</p>
                    <p className="text-[10px] text-on-surface-variant font-sans mt-0.5">Clears redundant double spaces, tabs, and duplicate line-breaks.</p>
                  </div>
                </div>
              </label>

              {/* Option 3 */}
              <label className="flex items-center justify-between p-3 rounded-lg bg-surface-container-low border border-outline-variant/30 hover:border-secondary/30 transition-all cursor-pointer group">
                <div className="flex items-start gap-2.5">
                  <input 
                    type="checkbox" 
                    checked={cleanMarkdown}
                    onChange={(e) => setCleanMarkdown(e.target.checked)}
                    className="mt-0.5 rounded border-outline-variant text-secondary focus:ring-secondary/50"
                  />
                  <div>
                    <p className="text-xs font-bold text-on-surface group-hover:text-secondary transition-colors leading-tight font-sans">Strip Markdown Syntax</p>
                    <p className="text-[10px] text-on-surface-variant font-sans mt-0.5">Eliminates tags, header hashes (#), bold markers, and inline links.</p>
                  </div>
                </div>
              </label>

              {/* Option 4 */}
              <label className="flex items-center justify-between p-3 rounded-lg bg-surface-container-low border border-outline-variant/30 hover:border-secondary/30 transition-all cursor-pointer group">
                <div className="flex items-start gap-2.5">
                  <input 
                    type="checkbox" 
                    checked={cleanStopwords}
                    onChange={(e) => setCleanStopwords(e.target.checked)}
                    className="mt-0.5 rounded border-outline-variant text-secondary focus:ring-secondary/50"
                  />
                  <div>
                    <p className="text-xs font-bold text-on-surface group-hover:text-secondary transition-colors leading-tight font-sans">Filter Baseline Stopwords</p>
                    <p className="text-[10px] text-on-surface-variant font-sans mt-0.5">Strips common articles (such as "the", "a", "which") for dense embeddings.</p>
                  </div>
                </div>
              </label>
            </div>

            <button
              type="button"
              onClick={handleCleanData}
              disabled={isCleaning}
              className="w-full py-2.5 bg-secondary hover:brightness-110 disabled:opacity-50 text-on-secondary font-sans font-bold rounded-lg cursor-pointer flex items-center justify-center gap-2 hover:shadow-lg hover:shadow-secondary/15 transition-all text-xs"
            >
              <span className="material-symbols-outlined text-sm animate-spin">{isCleaning ? 'sync' : 'auto_clean'}</span>
              {isCleaning ? 'Normalizing Document...' : 'Apply Filters & Clean Corpus'}
            </button>
          </div>

          {/* Metric and downloader panel */}
          <div className="md:col-span-7 bg-surface-container-low border border-outline-variant/30 rounded-xl p-5 flex flex-col justify-between h-full min-h-[310px]">
            <div>
              <h3 className="text-xs font-mono font-bold text-on-surface-variant tracking-wider uppercase mb-3">CLEANING IMPACT TELEMETRY</h3>
              
              {hasCleaned ? (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                  <div className="bg-surface-container-lowest border border-outline-variant/20 p-3 rounded-lg leading-tight">
                    <p className="text-[10px] font-mono font-bold text-on-surface-variant uppercase">RAW FILE SIZE</p>
                    <p className="text-lg font-sans font-black mt-1 text-on-surface">{originalStatsSize.toLocaleString()} <span className="text-[10px] font-normal text-on-surface-variant">chars</span></p>
                  </div>
                  <div className="bg-surface-container-lowest border border-outline-variant/20 p-3 rounded-lg leading-tight">
                    <p className="text-[10px] font-mono font-bold text-on-surface-variant uppercase">CLEANED SIZE</p>
                    <p className="text-lg font-sans font-black mt-1 text-secondary">{cleanedStatsSize.toLocaleString()} <span className="text-[10px] font-normal text-on-surface-variant">chars</span></p>
                  </div>
                  <div className="bg-surface-container-lowest border border-outline-variant/20 p-3 rounded-lg leading-tight col-span-2 sm:col-span-1">
                    <p className="text-[10px] font-mono font-bold text-on-surface-variant uppercase">WEIGHT REDUCTION</p>
                    <p className="text-lg font-sans font-black mt-1 text-tertiary">
                      {originalStatsSize > 0 
                        ? `${Math.max(0, parseFloat((((originalStatsSize - cleanedStatsSize) / originalStatsSize) * 100).toFixed(1)))}%`
                        : '0%'
                      }
                    </p>
                  </div>
                </div>
              ) : (
                <div className="py-8 text-center bg-surface-container-lowest/40 border border-dashed border-outline-variant/40 rounded-lg">
                  <span className="material-symbols-outlined text-[32px] text-outline-variant">analytics</span>
                  <p className="text-xs font-sans text-on-surface-variant mt-2 font-medium">Telemetry idle. Run the clean corpus process to fetch stats.</p>
                </div>
              )}
            </div>

            <div className="mt-6 pt-5 border-t border-outline-variant/30 space-y-4">
              <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
                <div>
                  <h4 className="text-xs font-bold text-on-surface leading-tight font-sans">Structured Output Exporter</h4>
                  <p className="text-[10px] text-on-surface-variant font-sans mt-0.5">Select your preferred packaging format to download.</p>
                </div>

                {/* Format selection badges */}
                <div className="flex self-start sm:self-auto bg-surface-container-high border border-outline-variant/30 rounded-lg p-0.5">
                  {(['json', 'txt', 'csv'] as const).map((fmt) => (
                    <button
                      key={fmt}
                      type="button"
                      onClick={() => setDownloadFormat(fmt)}
                      className={`px-3 py-1 text-[10px] font-mono font-bold rounded transition-all outline-none cursor-pointer ${
                        downloadFormat === fmt
                          ? 'bg-secondary text-on-secondary shadow-sm'
                          : 'text-on-surface-variant hover:text-on-surface'
                      }`}
                    >
                      {fmt.toUpperCase()}
                    </button>
                  ))}
                </div>
              </div>

              <div id="downloader-action" className="flex flex-col sm:flex-row gap-3">
                <button
                  type="button"
                  onClick={handleDownloadCleanedData}
                  className="flex-1 py-3 bg-tertiary hover:brightness-110 text-on-tertiary font-sans font-bold rounded-lg cursor-pointer flex items-center justify-center gap-2 group hover:shadow-lg hover:shadow-tertiary/15 transition-all text-xs"
                >
                  <span className="material-symbols-outlined text-sm group-hover:translate-y-0.5 transition-transform">cloud_download</span>
                  Download Cleaned &amp; Structured {downloadFormat.toUpperCase()}
                </button>
                
                <button
                  type="button"
                  onClick={() => {
                    const samplePre = downloadFormat === 'json' 
                      ? '{\n  "metadata": {\n    "chunks_count": ' + semanticChunks.length + '\n  },\n  "chunks": [...] \n}'
                      : downloadFormat === 'csv'
                      ? 'Chunk ID,Tokens,Density Score,Text Content\n1,' + (semanticChunks[0]?.tokens || 50) + ',' + (semanticChunks[0]?.density || 0.88) + ',"' + (semanticChunks[0]?.text?.slice(0, 30) || '...') + '"'
                      : (cleanedTextOutput || docText).slice(0, 100) + '...';
                    
                    alert(`Snippet Preview (${downloadFormat.toUpperCase()}):\n\n${samplePre}`);
                  }}
                  className="px-3 border border-outline text-on-surface-variant font-sans font-semibold rounded-lg hover:text-on-surface hover:border-secondary transition-all text-xs cursor-pointer outline-none active:scale-95 py-2.5 sm:py-0"
                >
                  Preview Format
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Action Row (Tabs matching items) */}
      <div id="ingest-action-row" className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4 select-none">
        
        {/* Connector Trigger 1: Upload Source */}
        <div 
          onClick={() => setShowUploadModal(true)}
          className="glass-panel p-4 rounded-xl flex items-center gap-4 hover:bg-surface-container-high cursor-pointer group border border-outline-variant/50 transition-colors"
        >
          <div className="w-10 h-10 rounded-full bg-surface-container-highest flex items-center justify-center border border-outline-variant group-hover:border-secondary transition-colors shrink-0">
            <span className="material-symbols-outlined text-primary shrink-0">upload_file</span>
          </div>
          <div className="text-left leading-tight">
            <p className="font-bold text-on-surface text-sm">Upload Source</p>
            <p className="text-[10px] font-mono text-on-surface-variant mt-0.5">{uploadedFiles.length} file targets linked</p>
          </div>
        </div>

        {/* Connector Trigger 2: Data Connectors */}
        <div 
          onClick={() => setShowConnectorModal(true)}
          className="glass-panel p-4 rounded-xl flex items-center gap-4 hover:bg-surface-container-high cursor-pointer group border border-outline-variant/50 transition-colors"
        >
          <div className="w-10 h-10 rounded-full bg-surface-container-highest flex items-center justify-center border border-outline-variant group-hover:border-secondary transition-colors shrink-0">
            <span className="material-symbols-outlined text-primary shrink-0">api</span>
          </div>
          <div className="text-left leading-tight">
            <p className="font-bold text-on-surface text-sm">Data Connectors</p>
            <p className="text-[10px] font-mono text-on-surface-variant mt-0.5">Notion, Jira, Airtable API</p>
          </div>
        </div>

        {/* Connector Trigger 3: Metadata Logic */}
        <div 
          onClick={() => {
            if (addToast) addToast("Auto-tagging rule applied: custom workspace scope 'company=aetheris' established.", 'info');
            else alert("Metadata Logic: Custom auto-tagging rules loaded. All documents injected are tagged with schema tags: company=aetheris, environment=production.");
          }}
          className="glass-panel p-4 rounded-xl flex items-center gap-4 hover:bg-surface-container-high cursor-pointer group border border-outline-variant/50 transition-colors"
        >
          <div className="w-10 h-10 rounded-full bg-surface-container-highest flex items-center justify-center border border-outline-variant group-hover:border-secondary transition-colors shrink-0">
            <span className="material-symbols-outlined text-primary shrink-0">schema</span>
          </div>
          <div className="text-left leading-tight">
            <p className="font-bold text-on-surface text-sm">Metadata Logic</p>
            <p className="text-[10px] font-mono text-on-surface-variant mt-0.5">Custom Tagging Active</p>
          </div>
        </div>

        {/* Connector Trigger 4: Job History */}
        <div 
          onClick={() => {
            if (addToast) addToast("Sync history checked: Batch #ING-991 executed successfully with 12,482 chunks verified.", 'info');
            else alert("Index Sync Logs:\n- ING-992-DELTA: In Progress (6.5M tokens target)\n- ING-991: Success (12,482 chunks verified)\n- ING-990: Success (1.2M logs integrated)");
          }}
          className="glass-panel p-4 rounded-xl flex items-center gap-4 hover:bg-surface-container-high cursor-pointer group border border-outline-variant/50 transition-colors"
        >
          <div className="w-10 h-10 rounded-full bg-surface-container-highest flex items-center justify-center border border-outline-variant group-hover:border-secondary transition-colors shrink-0">
            <span className="material-symbols-outlined text-primary shrink-0">history</span>
          </div>
          <div className="text-left leading-tight">
            <p className="font-bold text-on-surface text-sm">Ingestion History</p>
            <p className="text-[10px] font-mono text-on-surface-variant mt-0.5 font-sans">Logs &amp; Index telemetry</p>
          </div>
        </div>
      </div>

      {/* Upload Source Modal overlay */}
      {showUploadModal && (
        <div className="fixed inset-0 bg-background/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="bg-surface-container-highest border border-outline-variant rounded-xl p-6 max-w-md w-full text-left space-y-4 shadow-2xl">
            <div className="flex justify-between items-center border-b border-outline-variant/30 pb-2">
              <h3 className="font-bold text-sm text-on-surface flex items-center gap-2">
                <span className="material-symbols-outlined text-secondary animate-pulse">upload_file</span>
                Pipeline File Ingestion
              </h3>
              <button onClick={() => setShowUploadModal(false)} className="text-on-surface-variant hover:text-on-surface outline-none cursor-pointer">
                <span className="material-symbols-outlined text-base">close</span>
              </button>
            </div>
            
            <p className="text-xs text-on-surface-variant leading-relaxed font-sans">Select or drop a document (.txt, .md, .pdf, .json, .csv) to ingest and slice into the vector repository.</p>
            
            <div 
              className={`border-2 border-dashed transition-all rounded-lg p-8 text-center cursor-pointer flex flex-col items-center justify-center gap-2 ${
                isDragging 
                  ? 'border-secondary bg-secondary/10 shadow-[0_0_15px_rgba(44,212,191,0.15)] scale-[1.02]' 
                  : 'border-outline-variant hover:border-secondary hover:bg-surface-container-high/30'
              }`}
              onClick={triggerFilePicker}
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => {
                setIsDragging(false);
              }}
              onDrop={(e) => {
                e.preventDefault();
                setIsDragging(false);
                if (e.dataTransfer.files && e.dataTransfer.files[0]) {
                  handleFileImport(e.dataTransfer.files[0]);
                }
              }}
            >
              <input
                type="file"
                id="real-file-input"
                ref={fileInputRef}
                className="hidden"
                accept=".txt,.md,.json,.csv,.js,.jsx,.ts,.tsx,.html,.css,.pdf,.docx"
                onChange={(e) => {
                  if (e.target.files && e.target.files[0]) {
                    handleFileImport(e.target.files[0]);
                  }
                }}
              />
              <span className="material-symbols-outlined text-3xl text-secondary animate-shimmer">cloud_upload</span>
              <span className="text-xs font-semibold text-on-surface font-sans">Click to select files or drag-and-drop here</span>
              <span className="text-[10px] font-mono text-on-surface-variant">TXT, MD, PDF, JSON, DOCX up to 100MB</span>
            </div>

            <div className="space-y-1.5 text-xs">
              <span className="text-[10px] font-mono font-bold text-on-surface-variant block uppercase tracking-wider">CURRENT TARGETS:</span>
              <div className="space-y-1 max-h-32 overflow-y-auto pr-1">
                {uploadedFiles.map((f, i) => (
                  <div key={i} className="flex justify-between items-center bg-surface-container-low p-2 rounded border border-outline-variant/20 font-mono text-[11px] leading-none">
                    <span className="text-on-surface font-semibold">{f}</span>
                    <button onClick={(e) => {
                      e.stopPropagation();
                      setUploadedFiles(prev => prev.filter((_, idx) => idx !== i));
                      if (addToast) addToast(`Removed "${f}" target file.`, 'info');
                    }} className="text-rose-450 hover:text-rose-400 outline-none cursor-pointer p-0.5">
                      <span className="material-symbols-outlined text-sm">delete</span>
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Connection API Modal overlay */}
      {showConnectorModal && (
        <div className="fixed inset-0 bg-background/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="bg-surface-container-highest border border-outline-variant rounded-xl p-6 max-w-md w-full text-left space-y-4 shadow-2xl">
            <div className="flex justify-between items-center border-b border-outline-variant/30 pb-2">
              <h3 className="font-bold text-sm text-on-surface flex items-center gap-2">
                <span className="material-symbols-outlined text-secondary">api</span>
                External Data Connectors
              </h3>
              <button onClick={() => setShowConnectorModal(false)} className="text-on-surface-variant hover:text-on-surface outline-none cursor-pointer">
                <span className="material-symbols-outlined text-base">close</span>
              </button>
            </div>
            
            <p className="text-xs text-on-surface-variant leading-relaxed font-sans">Link your RAG pipeline directly to central cloud platforms to run direct chunking loops on sync intervals.</p>
            
            <div className="space-y-2">
              <div className="flex items-center justify-between p-2 rounded bg-surface-container-low border border-outline-variant/20 select-none">
                <span className="font-bold text-xs text-on-surface">Notion API Integration</span>
                <button onClick={() => {
                  if (addToast) addToast("Notion API sync route established.", "success");
                  else alert("Notion synchronizer initialized successfully.");
                  setShowConnectorModal(false);
                }} className="px-2 py-1 bg-secondary text-on-secondary rounded text-[10px] font-bold font-mono cursor-pointer outline-none hover:brightness-110 active:scale-95 transition-all">LINK API</button>
              </div>
              <div className="flex items-center justify-between p-2 rounded bg-surface-container-low border border-outline-variant/20 select-none">
                <span className="font-bold text-xs text-on-surface">Jira Software Tickets</span>
                <button onClick={() => {
                  if (addToast) addToast("Jira Webhook linked.", "success");
                  else alert("Jira trigger setup complete.");
                  setShowConnectorModal(false);
                }} className="px-2 py-1 bg-secondary text-on-secondary rounded text-[10px] font-bold font-mono cursor-pointer outline-none hover:brightness-110 active:scale-95 transition-all">LINK API</button>
              </div>
              <div className="flex items-center justify-between p-2 rounded bg-surface-container-low border border-outline-variant/20 select-none">
                <span className="font-bold text-xs text-on-surface">Slack Workspace Channels</span>
                <button onClick={() => {
                  if (addToast) addToast("Slack Bot App integration matched.", "success");
                  else alert("Slack authentication mapped.");
                  setShowConnectorModal(false);
                }} className="px-2 py-1 bg-secondary text-on-secondary rounded text-[10px] font-bold font-mono cursor-pointer outline-none hover:brightness-110 active:scale-95 transition-all">LINK API</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
