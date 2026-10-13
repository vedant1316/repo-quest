import React from 'react';
import { Modal } from './Modal';
import { ArrowRight, ShieldCheck, Network, Cpu, FileText, Check } from 'lucide-react';

export function HelpModal({ isOpen, onClose }) {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title="RepoQuest Architecture & User Guide" maxWidth="max-w-2xl">
      <div className="space-y-6 text-sm text-txt-muted">
        <div>
          <h3 className="text-sm font-semibold text-txt mb-2 flex items-center gap-2">
            <Cpu className="w-4 h-4 text-accent" />
            Core Philosophy: Deterministic Static Analysis
          </h3>
          <p className="leading-relaxed">
            RepoQuest analyses public Python repositories without executing or importing repository code.
            Python’s built-in <code className="text-xs font-mono text-accent bg-bg-raised px-1.5 py-0.5 rounded">ast</code> module
            inspects import statements purely as static syntax data.
          </p>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-txt mb-2 flex items-center gap-2">
            <Network className="w-4 h-4 text-accent" />
            Dependency Graph Edge Convention
          </h3>
          <div className="p-3 bg-bg-raised/70 border border-border rounded-lg text-xs font-mono space-y-1">
            <div className="text-txt font-semibold flex items-center gap-2">
              <span>Source Node (Importing File)</span>
              <ArrowRight className="w-3.5 h-3.5 text-accent" />
              <span>Target Node (Imported Project File)</span>
            </div>
            <p className="text-txt-muted font-sans text-xs pt-1">
              Example: If <code className="text-accent">main.py</code> executes <code className="text-accent">from core.engine import WorkflowEngine</code>,
              the directed edge points from <code className="text-accent">main.py</code> to <code className="text-accent">core/engine.py</code>.
            </p>
          </div>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-txt mb-2 flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-status-success" />
            Security & Zero Code Execution (Rule R-14)
          </h3>
          <ul className="space-y-1.5 list-disc list-inside text-xs">
            <li>Never executes repository modules or dependencies.</li>
            <li>Enforces a 100-file repository ceiling and 50 KB per-file size cap in Version 1.0.</li>
            <li>Treats all repository code, README files, and comments as untrusted data.</li>
            <li>Stores recent history exclusively in browser <code className="font-mono text-txt">localStorage</code> (no cloud accounts or database).</li>
          </ul>
        </div>

        <div className="pt-2 border-t border-border flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-accent hover:bg-accent-hover text-bg font-semibold text-xs rounded-lg transition-colors"
          >
            Got it
          </button>
        </div>
      </div>
    </Modal>
  );
}
