import React, { useState } from 'react';
import { Sparkles, FileText, CheckCircle2, AlertCircle, Shield, ChevronRight, Layers, ExternalLink } from 'lucide-react';

export function AiPanel({ explanation, selectedFile, onSelectFile }) {
  const [activeTab, setActiveTab] = useState('overview'); // 'overview' | 'selected_file'

  const {
    summary = 'No summary generated yet.',
    architecture_overview = [],
    grounding_citations = [],
    model = 'Grounded AST Model',
    provider_status = 'mock_ready',
  } = explanation || {};

  return (
    <div className="flex flex-col h-full bg-bg-surface border-l border-border">
      {/* Header with scope toggle */}
      <div className="p-3 border-b border-border bg-bg-raised/40 space-y-2.5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-txt">
            <Sparkles className="w-4 h-4 text-accent" />
            <span>AI Architecture Insight</span>
          </div>
          <span className="text-[10px] px-2 py-0.5 rounded-full bg-accent/15 text-accent border border-accent/30 font-medium">
            Grounded Explanations
          </span>
        </div>

        {/* Tab switcher: Repository Overview vs Selected File */}
        <div className="flex rounded-lg p-0.5 bg-bg border border-border text-xs">
          <button
            onClick={() => setActiveTab('overview')}
            className={`flex-1 py-1.5 px-3 rounded-md font-medium transition-all ${
              activeTab === 'overview'
                ? 'bg-bg-surface text-txt shadow-sm border border-border'
                : 'text-txt-muted hover:text-txt'
            }`}
          >
            Repository Overview
          </button>
          <button
            onClick={() => setActiveTab('selected_file')}
            className={`flex-1 py-1.5 px-3 rounded-md font-medium transition-all ${
              activeTab === 'selected_file'
                ? 'bg-bg-surface text-txt shadow-sm border border-border'
                : 'text-txt-muted hover:text-txt'
            }`}
          >
            Selected File {selectedFile ? `(${selectedFile.name})` : ''}
          </button>
        </div>
      </div>

      {/* Body Content */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 text-xs leading-relaxed text-txt-muted">
        {activeTab === 'overview' ? (
          <>
            {/* Executive Summary */}
            <div className="space-y-2">
              <h3 className="font-semibold text-txt text-xs uppercase tracking-wider flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-accent" />
                Structural Summary
              </h3>
              <p className="p-3 bg-bg rounded-lg border border-border text-txt/90">
                {summary}
              </p>
            </div>

            {/* Architecture Modules */}
            {architecture_overview.length > 0 && (
              <div className="space-y-2">
                <h3 className="font-semibold text-txt text-xs uppercase tracking-wider">
                  Discovered Module Boundaries
                </h3>
                <div className="space-y-2">
                  {architecture_overview.map((mod, i) => (
                    <div
                      key={i}
                      className="p-3 bg-bg rounded-lg border border-border hover:border-border-strong transition-colors"
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-semibold text-txt text-xs">
                          {mod.component}
                        </span>
                        <div className="flex gap-1">
                          {mod.files.map((f) => (
                            <button
                              key={f}
                              onClick={() => onSelectFile && onSelectFile(f)}
                              className="text-[10px] font-mono text-accent hover:underline bg-accent/10 px-1 py-0.5 rounded"
                            >
                              {f.split('/').pop()}
                            </button>
                          ))}
                        </div>
                      </div>
                      <p className="text-[11px] text-txt-muted">
                        {mod.description}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Grounding Citations */}
            {grounding_citations.length > 0 && (
              <div className="space-y-1.5">
                <h3 className="font-semibold text-txt text-xs uppercase tracking-wider flex items-center gap-1.5">
                  <Shield className="w-3.5 h-3.5 text-status-success" />
                  Evidence Grounding Citations
                </h3>
                <div className="flex flex-wrap gap-1.5">
                  {grounding_citations.map((cite) => (
                    <span
                      key={cite}
                      className="font-mono text-[10px] px-2 py-0.5 rounded bg-bg-raised text-txt border border-border"
                    >
                      {cite}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </>
        ) : (
          /* Selected File View */
          <div className="space-y-3">
            {selectedFile ? (
              <>
                <div className="p-3 bg-bg rounded-lg border border-border space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="font-mono font-bold text-txt text-xs">
                      {selectedFile.path}
                    </span>
                    {selectedFile.is_entry_point && (
                      <span className="text-[9px] uppercase px-1.5 py-0.5 rounded bg-status-warning/20 text-status-warning font-semibold">
                        Entry Point
                      </span>
                    )}
                  </div>
                  <p className="text-txt/90 text-xs">
                    {selectedFile.is_entry_point
                      ? 'Identified as the primary execution entry point. Bootstraps configuration and triggers workflow orchestration.'
                      : `Module participating in internal import routing with ${(selectedFile.imports || []).length} direct imports.`}
                  </p>
                </div>

                <div className="space-y-1.5">
                  <h4 className="font-semibold text-txt text-xs">Direct Module Imports:</h4>
                  <ul className="space-y-1 font-mono text-[11px]">
                    {(selectedFile.imports || []).map((imp, idx) => (
                      <li
                        key={idx}
                        className="px-2.5 py-1.5 rounded bg-bg border border-border flex items-center justify-between"
                      >
                        <span className="text-txt">{imp.name}</span>
                        <span className="text-[10px] text-txt-muted font-sans uppercase">
                          {imp.level > 0 ? 'Relative' : 'Absolute'}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              </>
            ) : (
              <div className="text-center py-10 text-txt-muted">
                Click a file in the explorer or node on the graph to view file-specific insights.
              </div>
            )}
          </div>
        )}
      </div>

      {/* Model Footnote & Safety Disclosure */}
      <div className="p-3 border-t border-border bg-bg-raised/30 text-[10px] text-txt-muted flex items-center justify-between">
        <span>Model: {model}</span>
        <span className="text-accent flex items-center gap-1">
          <CheckCircle2 className="w-3 h-3 text-status-success" />
          Evidence-backed
        </span>
      </div>
    </div>
  );
}
