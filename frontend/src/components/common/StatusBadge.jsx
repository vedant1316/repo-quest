import React from 'react';
import { CheckCircle2, AlertTriangle, XCircle, Loader2, Info } from 'lucide-react';

export function StatusBadge({ status, label, className = '' }) {
  const configs = {
    ready: {
      color: 'bg-status-success/10 text-status-success border-status-success/30',
      icon: CheckCircle2,
      defaultLabel: 'Analysis Ready',
    },
    partial: {
      color: 'bg-status-warning/10 text-status-warning border-status-warning/30',
      icon: AlertTriangle,
      defaultLabel: 'Partial Analysis',
    },
    failed: {
      color: 'bg-status-error/10 text-status-error border-status-error/30',
      icon: XCircle,
      defaultLabel: 'Analysis Failed',
    },
    loading: {
      color: 'bg-accent/10 text-accent border-accent/30',
      icon: Loader2,
      defaultLabel: 'Analyzing...',
      spin: true,
    },
    validating: {
      color: 'bg-status-info/10 text-status-info border-status-info/30',
      icon: Loader2,
      defaultLabel: 'Validating URL',
      spin: true,
    },
    idle: {
      color: 'bg-bg-raised text-txt-muted border-border',
      icon: Info,
      defaultLabel: 'Idle',
    },
  };

  const current = configs[status] || configs.idle;
  const Icon = current.icon;

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-full border ${current.color} ${className}`}
    >
      <Icon className={`w-3.5 h-3.5 ${current.spin ? 'animate-spin' : ''}`} />
      <span>{label || current.defaultLabel}</span>
    </span>
  );
}
