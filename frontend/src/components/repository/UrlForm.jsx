import React, { useState } from 'react';
import { Search, Sparkles, AlertCircle, ArrowRight, Check } from 'lucide-react';
import { Button } from '../common/Button';
import { validateGitHubUrl } from '../../utils/urlValidator';

export function UrlForm({ onSubmit, loading, initialUrl = '' }) {
  const [url, setUrl] = useState(initialUrl);
  const [validationError, setValidationError] = useState(null);
  const [touched, setTouched] = useState(false);

  const handleInputChange = (e) => {
    const val = e.target.value;
    setUrl(val);
    if (touched) {
      const res = validateGitHubUrl(val);
      setValidationError(res.isValid ? null : res.error);
    }
  };

  const handleBlur = () => {
    setTouched(true);
    if (url.trim()) {
      const res = validateGitHubUrl(url);
      setValidationError(res.isValid ? null : res.error);
    } else {
      setValidationError(null);
    }
  };

  const handleSubmit = (e, forcedState = 'ready') => {
    if (e) e.preventDefault();
    setTouched(true);

    const res = validateGitHubUrl(url);
    if (!res.isValid) {
      setValidationError(res.error);
      return;
    }

    setValidationError(null);
    onSubmit(res.cleanUrl, forcedState);
  };

  const handleQuickSelect = (sampleUrl, forcedState = 'ready') => {
    setUrl(sampleUrl);
    setValidationError(null);
    onSubmit(sampleUrl, forcedState);
  };

  return (
    <div className="w-full max-w-3xl mx-auto">
      <form onSubmit={(e) => handleSubmit(e, 'ready')} className="space-y-4">
        {/* Main Input Bar */}
        <div className="relative">
          <label htmlFor="repo-url-input" className="sr-only">
            Public GitHub repository URL
          </label>
          <div className="relative flex items-center">
            <div className="absolute left-4 pointer-events-none text-txt-muted">
              <Search className="w-5 h-5 text-accent" />
            </div>
            <input
              id="repo-url-input"
              type="text"
              value={url}
              onChange={handleInputChange}
              onBlur={handleBlur}
              placeholder="https://github.com/owner/repository"
              disabled={loading}
              className={`w-full pl-12 pr-32 py-3.5 bg-bg-surface border rounded-xl text-sm text-txt placeholder:text-txt-muted/60 focus:outline-none focus:ring-2 focus:ring-accent focus:border-transparent transition-all shadow-lg ${
                validationError
                  ? 'border-status-error/60 focus:ring-status-error/40'
                  : 'border-border-strong hover:border-accent/40'
              }`}
            />
            <div className="absolute right-2">
              <Button
                type="submit"
                variant="primary"
                size="md"
                loading={loading}
                className="font-semibold"
              >
                <span>Analyze</span>
                <ArrowRight className="w-4 h-4 ml-1" />
              </Button>
            </div>
          </div>

          {/* Validation Feedback */}
          {validationError && (
            <div
              id="url-error"
              className="mt-2 flex items-center gap-2 text-xs text-status-error animate-in fade-in duration-150"
              role="alert"
            >
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{validationError}</span>
            </div>
          )}
        </div>

        {/* Prototype Quick Samples & States */}
        <div className="pt-2 flex flex-wrap items-center justify-between gap-3 text-xs text-txt-muted">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-medium text-txt">Try sample:</span>
            <button
              type="button"
              onClick={() => handleQuickSelect('https://github.com/octocat/hello-python', 'ready')}
              disabled={loading}
              className="px-2.5 py-1 rounded-md bg-bg-surface hover:bg-bg-raised border border-border hover:border-accent text-txt transition-colors focus:outline-none focus:ring-1 focus:ring-accent"
            >
              Standard (Ready)
            </button>
            <button
              type="button"
              onClick={() => handleQuickSelect('https://github.com/octocat/hello-python', 'partial')}
              disabled={loading}
              className="px-2.5 py-1 rounded-md bg-bg-surface hover:bg-bg-raised border border-status-warning/40 hover:border-status-warning text-status-warning transition-colors focus:outline-none focus:ring-1 focus:ring-accent"
            >
              Partial State
            </button>
            <button
              type="button"
              onClick={() => handleQuickSelect('https://github.com/invalid/nonexistent-repo', 'failed')}
              disabled={loading}
              className="px-2.5 py-1 rounded-md bg-bg-surface hover:bg-bg-raised border border-status-error/40 hover:border-status-error text-status-error transition-colors focus:outline-none focus:ring-1 focus:ring-accent"
            >
              Failure State
            </button>
          </div>
          <span className="text-[11px] text-txt-muted/80">
            Public Python repositories only (Max 100 files in V1.0)
          </span>
        </div>
      </form>
    </div>
  );
}
