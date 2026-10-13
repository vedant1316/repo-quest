import React, { useState, useEffect } from 'react';
import {
  Compass,
  FileCode,
  Network,
  Sparkles,
  ArrowRight,
  AlertTriangle,
  RotateCcw,
  Shield,
  Layers,
  Code2,
  Download
} from 'lucide-react';
import { Navbar } from '../components/common/Navbar';
import { UrlForm } from '../components/repository/UrlForm';
import { RepoHeader } from '../components/repository/RepoHeader';
import { FileTree } from '../components/explorer/FileTree';
import { SourceViewer } from '../components/explorer/SourceViewer';
import { GraphCanvas } from '../components/graph/GraphCanvas';
import { AiPanel } from '../components/explanations/AiPanel';
import { ExportModal } from '../components/exports/ExportModal';
import { HistoryDrawer } from '../components/repository/HistoryDrawer';
import { HelpModal } from '../components/common/HelpModal';
import { StatusBadge } from '../components/common/StatusBadge';
import { Button } from '../components/common/Button';
import { repositoryApi } from '../services/repositoryApi';
import {
  getRecentRepositories,
  saveRecentRepository,
  clearRecentRepositories,
} from '../utils/storage';

export function App() {
  // Main Application State: 'idle' | 'loading' | 'ready' | 'partial' | 'failed'
  const [appState, setAppState] = useState('idle');
  const [loadingStep, setLoadingStep] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  // Active Analysis Payload
  const [analysis, setAnalysis] = useState(null);
  const [selectedFilePath, setSelectedFilePath] = useState('main.py');

  // Mobile viewport active tab: 'files' | 'graph' | 'ai'
  const [mobileTab, setMobileTab] = useState('graph');

  // Modals & Drawers
  const [isExportOpen, setIsExportOpen] = useState(false);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [isHelpOpen, setIsHelpOpen] = useState(false);

  // Local storage history
  const [history, setHistory] = useState([]);

  useEffect(() => {
    setHistory(getRecentRepositories());
  }, []);

  const handleAnalyze = async (url, forcedState = 'ready') => {
    setAppState('loading');
    setErrorMessage('');

    try {
      setLoadingStep('Resolving GitHub repository metadata...');
      await new Promise((r) => setTimeout(r, 400));

      setLoadingStep('Retrieving repository tree & eligible Python files...');
      await new Promise((r) => setTimeout(r, 400));

      setLoadingStep('Statically parsing Python AST imports (Rules R-14 & R-21)...');
      await new Promise((r) => setTimeout(r, 400));

      setLoadingStep('Constructing canonical file dependency graph...');
      const result = await repositoryApi.analyze(url, null, forcedState);

      setAnalysis(result);
      setAppState(result.status); // 'ready' or 'partial'

      // Default selected file: first entry point or first file
      const defaultFile =
        result.files.find((f) => f.is_entry_point) || result.files[0];
      if (defaultFile) {
        setSelectedFilePath(defaultFile.path);
      }

      // Save to recent repositories
      const updated = saveRecentRepository({
        repository_url: url,
        repository_name: result.repository.repository_id,
        description: result.repository.description,
      });
      setHistory(updated);
    } catch (err) {
      setAppState('failed');
      setErrorMessage(
        err.message || 'An unexpected error occurred while analyzing the repository.'
      );
    }
  };

  const handleResetToHome = () => {
    setAppState('idle');
    setAnalysis(null);
    setErrorMessage('');
  };

  const handleClearHistory = () => {
    const updated = clearRecentRepositories();
    setHistory(updated);
  };

  const selectedFile =
    analysis?.files.find((f) => f.path === selectedFilePath) || null;

  return (
    <div className="min-h-screen bg-bg text-txt flex flex-col font-sans selection:bg-accent/30 selection:text-txt">
      {/* Top Navigation */}
      <Navbar
        onGoHome={handleResetToHome}
        onToggleHistory={() => setIsHistoryOpen(true)}
        onOpenHelp={() => setIsHelpOpen(true)}
        historyCount={history.length}
      />

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col">
        {/* ==================================================================== */}
        {/* STATE 1: IDLE / LANDING VIEW                                         */}
        {/* ==================================================================== */}
        {appState === 'idle' && (
          <div className="flex-1 flex flex-col items-center justify-center px-4 sm:px-6 py-12 md:py-20 max-w-5xl mx-auto w-full text-center">
            {/* Hero Brand Header */}
            <div className="space-y-4 max-w-2xl mb-8">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-accent/15 border border-accent/30 text-accent text-xs font-semibold">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Python-First Architecture Explorer</span>
              </div>

              <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-txt tracking-tight leading-tight">
                Understand unfamiliar codebases with{' '}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-accent to-accent-hover">
                  clarity and confidence.
                </span>
              </h1>

              <p className="text-sm sm:text-base text-txt-muted leading-relaxed">
                Paste a public GitHub repository. RepoQuest statically maps internal file dependencies,
                visualizes modular relationships, and generates evidence-grounded AI documentation.
              </p>
            </div>

            {/* URL Submission Form */}
            <UrlForm onSubmit={handleAnalyze} loading={false} />

            {/* Core Capability Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 w-full mt-14 text-left">
              <div className="p-4.5 bg-bg-surface border border-border rounded-xl shadow-sm space-y-2">
                <div className="w-8 h-8 rounded-lg bg-status-success/15 border border-status-success/30 flex items-center justify-center text-status-success">
                  <Shield className="w-4 h-4" />
                </div>
                <h2 className="text-sm font-semibold text-txt">
                  Zero Code Execution
                </h2>
                <p className="text-xs text-txt-muted leading-relaxed">
                  Safely analyzes imports via Python’s static <code className="text-accent font-mono">ast</code> parser. No untrusted repository code is ever run or imported.
                </p>
              </div>

              <div className="p-4.5 bg-bg-surface border border-border rounded-xl shadow-sm space-y-2">
                <div className="w-8 h-8 rounded-lg bg-accent/15 border border-accent/30 flex items-center justify-center text-accent">
                  <Network className="w-4 h-4" />
                </div>
                <h2 className="text-sm font-semibold text-txt">
                  Directed Import Graph
                </h2>
                <p className="text-xs text-txt-muted leading-relaxed">
                  Clear edge direction convention: <code className="text-txt font-mono">source = importing file</code> → <code className="text-txt font-mono">target = imported file</code>.
                </p>
              </div>

              <div className="p-4.5 bg-bg-surface border border-border rounded-xl shadow-sm space-y-2">
                <div className="w-8 h-8 rounded-lg bg-status-info/15 border border-status-info/30 flex items-center justify-center text-status-info">
                  <FileCode className="w-4 h-4" />
                </div>
                <h2 className="text-sm font-semibold text-txt">
                  Downloadable Reports
                </h2>
                <p className="text-xs text-txt-muted leading-relaxed">
                  Export interactive graphs as PNG/SVG and comprehensive architecture reports as PDF/Markdown.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* ==================================================================== */}
        {/* STATE 2: LOADING PROGRESS                                            */}
        {/* ==================================================================== */}
        {appState === 'loading' && (
          <div className="flex-1 flex flex-col items-center justify-center p-8 max-w-md mx-auto text-center space-y-6">
            <div className="relative">
              <div className="w-16 h-16 rounded-2xl bg-accent/10 border border-accent/30 flex items-center justify-center text-accent animate-pulse">
                <Compass className="w-8 h-8 animate-spin" />
              </div>
            </div>

            <div className="space-y-2">
              <h3 className="text-base font-semibold text-txt">Analyzing Codebase</h3>
              <p className="text-xs text-accent font-medium animate-pulse">
                {loadingStep}
              </p>
            </div>

            <div className="w-full bg-bg-surface rounded-full h-1.5 overflow-hidden border border-border">
              <div className="h-full bg-accent animate-pulse w-3/4 rounded-full" />
            </div>

            <p className="text-[11px] text-txt-muted max-w-xs">
              Filtering files, inspecting AST grammar, and extracting deterministic import edges...
            </p>
          </div>
        )}

        {/* ==================================================================== */}
        {/* STATE 3: FAILED ERROR STATE                                          */}
        {/* ==================================================================== */}
        {appState === 'failed' && (
          <div className="flex-1 flex flex-col items-center justify-center p-8 max-w-lg mx-auto text-center space-y-6">
            <div className="w-14 h-14 rounded-2xl bg-status-error/15 border border-status-error/40 flex items-center justify-center text-status-error">
              <AlertTriangle className="w-7 h-7" />
            </div>

            <div className="space-y-2">
              <h2 className="text-lg font-bold text-txt">Analysis Unsuccessful</h2>
              <p className="text-xs text-status-error bg-status-error/10 border border-status-error/20 p-3 rounded-lg leading-relaxed">
                {errorMessage}
              </p>
            </div>

            <div className="p-3 bg-bg-surface border border-border rounded-lg text-xs text-txt-muted text-left space-y-1">
              <span className="font-semibold text-txt block">Possible causes:</span>
              <ul className="list-disc list-inside text-[11px] space-y-0.5">
                <li>Repository is private or cannot be found on GitHub.</li>
                <li>Repository contains no eligible Python source files.</li>
                <li>Repository exceeds the 100-file or 1 MB source ceiling in Version 1.0.</li>
                <li>GitHub API rate limit exceeded.</li>
              </ul>
            </div>

            <div className="flex items-center gap-3">
              <Button
                variant="primary"
                onClick={handleResetToHome}
                icon={RotateCcw}
              >
                Try Another Repository
              </Button>
            </div>
          </div>
        )}

        {/* ==================================================================== */}
        {/* STATE 4 & 5: READY & PARTIAL WORKSPACE VIEW                          */}
        {/* ==================================================================== */}
        {(appState === 'ready' || appState === 'partial') && analysis && (
          <div className="flex-1 flex flex-col h-[calc(100vh-3.5rem)] overflow-hidden">
            {/* Workspace Header */}
            <RepoHeader
              analysis={analysis}
              onReset={handleResetToHome}
              onOpenExport={() => setIsExportOpen(true)}
            />

            {/* Partial Status Warning Banner (if partial state) */}
            {appState === 'partial' && (
              <div className="bg-status-warning/10 border-b border-status-warning/30 px-4 py-2 text-xs text-status-warning flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 flex-shrink-0" />
                  <span className="font-medium">
                    Analysis Completed with Limitations: {analysis.warnings?.[0]}
                  </span>
                </div>
                <span className="text-[11px] underline cursor-pointer" onClick={() => setIsHelpOpen(true)}>
                  Learn more
                </span>
              </div>
            )}

            {/* Mobile Viewport Tab Switcher (< lg screens) */}
            <div className="lg:hidden border-b border-border bg-bg-surface px-4 py-2 flex items-center gap-1">
              <button
                onClick={() => setMobileTab('files')}
                className={`flex-1 py-1.5 text-xs font-semibold rounded-md transition-colors ${
                  mobileTab === 'files'
                    ? 'bg-accent text-bg shadow-sm'
                    : 'text-txt-muted hover:text-txt bg-bg'
                }`}
              >
                Files & Code
              </button>
              <button
                onClick={() => setMobileTab('graph')}
                className={`flex-1 py-1.5 text-xs font-semibold rounded-md transition-colors ${
                  mobileTab === 'graph'
                    ? 'bg-accent text-bg shadow-sm'
                    : 'text-txt-muted hover:text-txt bg-bg'
                }`}
              >
                Graph View
              </button>
              <button
                onClick={() => setMobileTab('ai')}
                className={`flex-1 py-1.5 text-xs font-semibold rounded-md transition-colors ${
                  mobileTab === 'ai'
                    ? 'bg-accent text-bg shadow-sm'
                    : 'text-txt-muted hover:text-txt bg-bg'
                }`}
              >
                AI Insights
              </button>
            </div>

            {/* Desktop 3-Panel Workspace Layout (Desktop: Side-by-side | Mobile: Tab-gated) */}
            <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 overflow-hidden">
              {/* Panel 1: File Explorer & Source Viewer (Col 1-3 on desktop) */}
              <div
                className={`lg:col-span-3 flex flex-col h-full border-r border-border overflow-hidden ${
                  mobileTab === 'files' ? 'flex' : 'hidden lg:flex'
                }`}
              >
                {/* File Tree on top half */}
                <div className="h-1/2 min-h-[220px] overflow-hidden border-b border-border">
                  <FileTree
                    files={analysis.files}
                    selectedFilePath={selectedFilePath}
                    onSelectFile={(path) => {
                      setSelectedFilePath(path);
                      if (window.innerWidth < 1024) {
                        setMobileTab('files');
                      }
                    }}
                  />
                </div>

                {/* Source Code Viewer on bottom half */}
                <div className="h-1/2 min-h-[220px] overflow-hidden">
                  <SourceViewer file={selectedFile} />
                </div>
              </div>

              {/* Panel 2: Interactive Dependency Graph (Col 4-8 on desktop) */}
              <div
                className={`lg:col-span-5 flex flex-col h-full overflow-hidden ${
                  mobileTab === 'graph' ? 'flex' : 'hidden lg:flex'
                }`}
              >
                <GraphCanvas
                  graph={analysis.graph}
                  selectedFilePath={selectedFilePath}
                  onSelectFile={(path) => {
                    setSelectedFilePath(path);
                    if (window.innerWidth < 1024) {
                      setMobileTab('files'); // On mobile, jump to source code view
                    }
                  }}
                />
              </div>

              {/* Panel 3: Grounded AI Explanation Panel (Col 9-12 on desktop) */}
              <div
                className={`lg:col-span-4 flex flex-col h-full overflow-hidden ${
                  mobileTab === 'ai' ? 'flex' : 'hidden lg:flex'
                }`}
              >
                <AiPanel
                  explanation={analysis.ai_explanation}
                  selectedFile={selectedFile}
                  onSelectFile={(path) => {
                    setSelectedFilePath(path);
                    if (window.innerWidth < 1024) {
                      setMobileTab('files');
                    }
                  }}
                />
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Export Modal */}
      <ExportModal
        isOpen={isExportOpen}
        onClose={() => setIsExportOpen(false)}
        repositoryName={analysis?.repository.repository_id || 'repository'}
      />

      {/* Recent History Drawer */}
      <HistoryDrawer
        isOpen={isHistoryOpen}
        onClose={() => setIsHistoryOpen(false)}
        history={history}
        onSelectRepo={(url) => handleAnalyze(url, 'ready')}
        onClearHistory={handleClearHistory}
      />

      {/* Architecture & Help Guide Modal */}
      <HelpModal
        isOpen={isHelpOpen}
        onClose={() => setIsHelpOpen(false)}
      />
    </div>
  );
}
