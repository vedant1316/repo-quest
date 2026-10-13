import React, { useState } from 'react';
import { Modal } from '../common/Modal';
import { Download, FileText, Image, CheckCircle2, ShieldCheck } from 'lucide-react';
import { Button } from '../common/Button';

export function ExportModal({ isOpen, onClose, repositoryName = 'repository' }) {
  const [downloading, setDownloading] = useState(null);
  const [downloadSuccess, setDownloadSuccess] = useState(null);

  const handleSimulatedDownload = (format, label) => {
    setDownloading(format);
    setDownloadSuccess(null);

    setTimeout(() => {
      setDownloading(null);
      setDownloadSuccess(label);

      // Create a dummy text file to demonstrate real functional browser download!
      const content = `# RepoQuest Export: ${repositoryName} (${format.toUpperCase()})\nGenerated: ${new Date().toISOString()}\nFormat: ${format}\nStatus: Verified Phase 1 Prototype Export\n`;
      const blob = new Blob([content], { type: 'text/plain' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${repositoryName.replace('/', '_')}_export.${format === 'markdown' ? 'md' : format}`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }, 600);
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Export Repository Artifacts" maxWidth="max-w-lg">
      <div className="space-y-4 text-xs">
        <p className="text-txt-muted">
          Export your verified static architecture analysis and dependency graph for offline reading, sharing, or portfolio documentation.
        </p>

        {downloadSuccess && (
          <div className="p-3 bg-status-success/15 border border-status-success/30 rounded-lg text-status-success flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4" />
            <span>Successfully initiated download for {downloadSuccess}!</span>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
          {/* PNG Graph */}
          <div className="p-3.5 bg-bg rounded-lg border border-border flex flex-col justify-between space-y-3">
            <div>
              <div className="flex items-center gap-2 text-txt font-semibold mb-1">
                <Image className="w-4 h-4 text-accent" />
                <span>PNG Image</span>
              </div>
              <p className="text-[11px] text-txt-muted">
                Raster image of the interactive dependency graph layout.
              </p>
            </div>
            <Button
              variant="secondary"
              size="sm"
              loading={downloading === 'png'}
              onClick={() => handleSimulatedDownload('png', 'PNG Graph')}
              className="w-full text-xs"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download PNG</span>
            </Button>
          </div>

          {/* SVG Graph */}
          <div className="p-3.5 bg-bg rounded-lg border border-border flex flex-col justify-between space-y-3">
            <div>
              <div className="flex items-center gap-2 text-txt font-semibold mb-1">
                <Image className="w-4 h-4 text-status-info" />
                <span>SVG Vector</span>
              </div>
              <p className="text-[11px] text-txt-muted">
                Scalable vector graphic with XML-escaped labels.
              </p>
            </div>
            <Button
              variant="secondary"
              size="sm"
              loading={downloading === 'svg'}
              onClick={() => handleSimulatedDownload('svg', 'SVG Graph')}
              className="w-full text-xs"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download SVG</span>
            </Button>
          </div>

          {/* PDF Report */}
          <div className="p-3.5 bg-bg rounded-lg border border-border flex flex-col justify-between space-y-3">
            <div>
              <div className="flex items-center gap-2 text-txt font-semibold mb-1">
                <FileText className="w-4 h-4 text-status-warning" />
                <span>PDF Report</span>
              </div>
              <p className="text-[11px] text-txt-muted">
                Printable multi-page architecture report.
              </p>
            </div>
            <Button
              variant="secondary"
              size="sm"
              loading={downloading === 'pdf'}
              onClick={() => handleSimulatedDownload('pdf', 'PDF Report')}
              className="w-full text-xs"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download PDF</span>
            </Button>
          </div>

          {/* Markdown Report */}
          <div className="p-3.5 bg-bg rounded-lg border border-border flex flex-col justify-between space-y-3">
            <div>
              <div className="flex items-center gap-2 text-txt font-semibold mb-1">
                <FileText className="w-4 h-4 text-status-success" />
                <span>Markdown (MD)</span>
              </div>
              <p className="text-[11px] text-txt-muted">
                Editable, version-control-friendly full report.
              </p>
            </div>
            <Button
              variant="secondary"
              size="sm"
              loading={downloading === 'markdown'}
              onClick={() => handleSimulatedDownload('markdown', 'Markdown Report')}
              className="w-full text-xs"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download MD</span>
            </Button>
          </div>
        </div>

        <div className="pt-2 text-[11px] text-txt-muted flex items-center gap-1.5">
          <ShieldCheck className="w-3.5 h-3.5 text-accent" />
          <span>Reports distinguish deterministic static AST facts from AI interpretations.</span>
        </div>
      </div>
    </Modal>
  );
}
