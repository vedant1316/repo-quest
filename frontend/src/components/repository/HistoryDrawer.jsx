import React from 'react';
import { History, X, Trash2, ArrowRight, ExternalLink } from 'lucide-react';
import { Button } from '../common/Button';

export function HistoryDrawer({ isOpen, onClose, history = [], onSelectRepo, onClearHistory }) {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 overflow-hidden bg-black/60 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="history-title"
    >
      <div className="fixed inset-0" onClick={onClose} aria-hidden="true" />
      <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-md bg-bg-surface border-l border-border shadow-2xl flex flex-col">
          {/* Header */}
          <div className="p-4 border-b border-border flex items-center justify-between bg-bg-raised/40">
            <div className="flex items-center gap-2 text-txt">
              <History className="w-4 h-4 text-accent" />
              <h2 id="history-title" className="text-sm font-semibold">
                Recent Repositories
              </h2>
            </div>
            <button
              onClick={onClose}
              className="p-1 rounded-md text-txt-muted hover:text-txt hover:bg-bg-raised transition-colors"
              aria-label="Close history"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* List Content */}
          <div className="flex-1 overflow-y-auto p-4 space-y-2.5">
            {history.length === 0 ? (
              <div className="text-center py-12 text-txt-muted space-y-2">
                <History className="w-8 h-8 mx-auto text-txt-muted/40 stroke-1" />
                <p className="text-xs">No recently analyzed repositories.</p>
                <p className="text-[11px] text-txt-muted/70">
                  Repositories you analyze are stored locally in your browser.
                </p>
              </div>
            ) : (
              history.map((item, idx) => (
                <div
                  key={`${item.repository_url}-${idx}`}
                  className="p-3 bg-bg rounded-lg border border-border hover:border-border-strong transition-all flex items-start justify-between gap-3 group"
                >
                  <div className="min-w-0 flex-1">
                    <button
                      onClick={() => {
                        onSelectRepo(item.repository_url);
                        onClose();
                      }}
                      className="text-left font-semibold text-xs text-txt hover:text-accent transition-colors block truncate w-full"
                    >
                      {item.repository_name}
                    </button>
                    <p className="text-[11px] text-txt-muted line-clamp-1 mt-0.5">
                      {item.description}
                    </p>
                    <span className="text-[10px] text-txt-muted/60 mt-1 block font-mono">
                      {new Date(item.last_opened_at).toLocaleDateString()}
                    </span>
                  </div>

                  <button
                    onClick={() => {
                      onSelectRepo(item.repository_url);
                      onClose();
                    }}
                    className="p-1.5 rounded bg-bg-raised text-txt-muted group-hover:text-accent hover:bg-accent/20 transition-colors"
                    aria-label={`Open ${item.repository_name}`}
                  >
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              ))
            )}
          </div>

          {/* Footer Actions */}
          {history.length > 0 && (
            <div className="p-4 border-t border-border bg-bg-raised/20 flex items-center justify-between">
              <span className="text-[11px] text-txt-muted">
                {history.length} {history.length === 1 ? 'entry' : 'entries'} stored locally
              </span>
              <Button
                variant="danger"
                size="sm"
                onClick={onClearHistory}
                className="text-xs"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Clear</span>
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
