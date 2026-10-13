import React from 'react';
import { Compass, History, HelpCircle } from 'lucide-react';
import { Button } from './Button';

function GithubIcon({ className = 'w-3.5 h-3.5' }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
      <path d="M9 18c-4.51 2-5-2-7-2" />
    </svg>
  );
}

export function Navbar({ onGoHome, onToggleHistory, onOpenHelp, historyCount = 0 }) {
  return (
    <header className="sticky top-0 z-40 w-full border-b border-border bg-bg/95 backdrop-blur supports-[backdrop-filter]:bg-bg/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between gap-4">
        {/* Brand / Logo */}
        <div className="flex items-center gap-3">
          <button
            onClick={onGoHome}
            className="flex items-center gap-2.5 text-left group focus:outline-none focus:ring-2 focus:ring-accent rounded-lg p-1 transition-transform active:scale-95"
            aria-label="RepoQuest home"
          >
            <div className="w-8 h-8 rounded-lg bg-accent/15 border border-accent/40 flex items-center justify-center text-accent group-hover:bg-accent/25 transition-colors shadow-sm">
              <Compass className="w-5 h-5 text-accent" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-base tracking-tight text-txt group-hover:text-accent-hover transition-colors">
                  RepoQuest
                </span>
                <span className="text-[10px] font-semibold uppercase tracking-wider px-1.5 py-0.5 rounded bg-bg-raised text-txt-muted border border-border">
                  1.0 MVP
                </span>
              </div>
            </div>
          </button>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={onToggleHistory}
            className="text-xs"
            aria-label="Recent repositories history"
          >
            <History className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Recent</span>
            {historyCount > 0 && (
              <span className="ml-1 px-1.5 py-0.2 rounded-full text-[10px] bg-accent/20 text-accent font-semibold">
                {historyCount}
              </span>
            )}
          </Button>

          <Button
            variant="ghost"
            size="sm"
            onClick={onOpenHelp}
            className="text-xs"
            aria-label="Keyboard shortcuts and documentation"
          >
            <HelpCircle className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Guide</span>
          </Button>

          <a
            href="https://github.com/vedant1316/repo-quest"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1.5 rounded-lg text-txt-muted hover:text-txt bg-bg-surface hover:bg-bg-raised border border-border transition-colors focus:outline-none focus:ring-2 focus:ring-accent"
            aria-label="View RepoQuest on GitHub"
          >
            <GithubIcon className="w-3.5 h-3.5" />
            <span className="hidden md:inline">GitHub</span>
          </a>
        </div>
      </div>
    </header>
  );
}
