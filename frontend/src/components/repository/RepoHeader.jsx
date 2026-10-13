import React from 'react';
import { ExternalLink, GitBranch, GitCommit, FileCode, Clock, Download, ArrowLeft, AlertCircle } from 'lucide-react';
import { StatusBadge } from '../common/StatusBadge';
import { Button } from '../common/Button';

export function RepoHeader({ analysis, onReset, onOpenExport }) {
  const { repository, coverage, status, is_test_fixture, fixture_label } = analysis;

  return (
    <div className="w-full bg-bg-surface border-b border-border">
      {/* Test Fixture Notice Banner */}
      {is_test_fixture && (
        <div className="bg-accent/10 border-b border-accent/20 px-4 py-1.5 text-xs text-accent flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="font-semibold uppercase tracking-wider text-[10px] px-1.5 py-0.5 rounded bg-accent/20">
              Prototype Note
            </span>
            <span>{fixture_label || 'DEVELOPMENT TEST FIXTURE (Phase 1 Frontend)'}</span>
          </div>
          <span className="text-[11px] text-txt-muted hidden sm:inline">
            Deterministic static analysis • Zero code execution
          </span>
        </div>
      )}

      {/* Main Header Strip */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        {/* Left: Identity and Stats */}
        <div className="flex items-start sm:items-center gap-3 flex-wrap">
          <Button
            variant="ghost"
            size="sm"
            onClick={onReset}
            className="text-txt-muted hover:text-txt p-1.5"
            aria-label="Back to search"
          >
            <ArrowLeft className="w-4 h-4" />
          </Button>

          <div>
            <div className="flex items-center gap-2.5 flex-wrap">
              <h1 className="text-base sm:text-lg font-bold text-txt tracking-tight">
                {repository.owner}/<span className="text-accent">{repository.name}</span>
              </h1>
              <a
                href={repository.html_url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-txt-muted hover:text-accent transition-colors p-1"
                aria-label={`Open ${repository.repository_id} on GitHub`}
              >
                <ExternalLink className="w-4 h-4" />
              </a>
              <StatusBadge status={status} />
            </div>

            <p className="text-xs text-txt-muted mt-0.5 line-clamp-1 max-w-xl">
              {repository.description}
            </p>
          </div>
        </div>

        {/* Right: Meta pills & Actions */}
        <div className="flex items-center gap-2 sm:gap-3 flex-wrap">
          <div className="hidden lg:flex items-center gap-3 text-xs text-txt-muted bg-bg-raised px-3 py-1.5 rounded-lg border border-border">
            <span className="flex items-center gap-1.5">
              <GitBranch className="w-3.5 h-3.5 text-accent" />
              {repository.default_branch}
            </span>
            <span className="w-1 h-1 rounded-full bg-border" />
            <span className="flex items-center gap-1.5 font-mono">
              <GitCommit className="w-3.5 h-3.5 text-txt-muted" />
              {repository.analysed_revision?.slice(0, 7)}
            </span>
            <span className="w-1 h-1 rounded-full bg-border" />
            <span className="flex items-center gap-1.5">
              <FileCode className="w-3.5 h-3.5 text-status-success" />
              {coverage.python_files_analysed} Python files
            </span>
          </div>

          <Button
            variant="secondary"
            size="sm"
            onClick={onOpenExport}
            className="text-xs"
          >
            <Download className="w-3.5 h-3.5 text-accent" />
            <span>Export</span>
          </Button>
        </div>
      </div>
    </div>
  );
}
