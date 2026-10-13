import React, { useState } from 'react';
import { Copy, Check, FileCode, Code2 } from 'lucide-react';

export function SourceViewer({ file }) {
  const [copied, setCopied] = useState(false);

  if (!file) {
    return (
      <div className="h-full flex items-center justify-center p-8 text-center text-txt-muted text-xs bg-bg">
        Select a file from the explorer to view its source code.
      </div>
    );
  }

  const handleCopy = () => {
    if (file.source) {
      navigator.clipboard.writeText(file.source);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const lines = (file.source || '').split('\n');

  return (
    <div className="flex flex-col h-full bg-bg border-t lg:border-t-0 border-border overflow-hidden">
      {/* File Header Bar */}
      <div className="px-4 py-2 border-b border-border bg-bg-surface flex items-center justify-between text-xs">
        <div className="flex items-center gap-2 truncate">
          <FileCode className="w-4 h-4 text-accent flex-shrink-0" />
          <span className="font-mono text-txt font-semibold truncate">{file.path}</span>
          <span className="text-[11px] text-txt-muted hidden sm:inline">
            ({lines.length} lines • {(file.size_bytes / 1024).toFixed(1)} KB)
          </span>
        </div>

        <div className="flex items-center gap-2 flex-shrink-0">
          <span className="text-[10px] font-mono uppercase bg-bg-raised text-txt-muted px-1.5 py-0.5 rounded border border-border">
            Python 3
          </span>
          <button
            onClick={handleCopy}
            className="p-1.5 rounded hover:bg-bg-raised text-txt-muted hover:text-txt transition-colors flex items-center gap-1 text-[11px]"
            title="Copy source code"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-status-success" />
                <span className="text-status-success">Copied</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>Copy</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Code Container */}
      <div className="flex-1 overflow-auto font-mono text-xs p-4 bg-bg leading-relaxed selection:bg-accent/30 selection:text-txt">
        <div className="min-w-full inline-block">
          {lines.map((line, idx) => (
            <div key={idx} className="flex hover:bg-bg-raised/40 rounded px-1 group">
              <span className="w-10 pr-4 text-right text-txt-muted/40 select-none flex-shrink-0 text-[11px]">
                {idx + 1}
              </span>
              <span className="text-txt/90 whitespace-pre">
                {line || ' '}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
