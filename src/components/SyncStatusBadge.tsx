import { Cloud, CloudOff, Loader2, RefreshCw, AlertCircle, WifiOff } from 'lucide-react';
import { SyncStatus } from '../types/journal';

interface SyncStatusBadgeProps {
  status: SyncStatus;
  onClick?: () => void;
}

export function SyncStatusBadge({ status, onClick }: SyncStatusBadgeProps) {
  const config: Record<
    SyncStatus,
    { label: string; icon: typeof Cloud; className: string }
  > = {
    local: {
      label: 'Local only',
      icon: CloudOff,
      className: 'bg-paper-deep text-ink-soft border-beige-strong/70',
    },
    idle: {
      label: 'Sign in to sync',
      icon: Cloud,
      className: 'bg-paper-deep text-ink-soft border-beige-strong/70',
    },
    offline: {
      label: 'Offline',
      icon: WifiOff,
      className: 'bg-paper-deep text-terracotta border-terracotta/30',
    },
    syncing: {
      label: 'Syncing…',
      icon: Loader2,
      className: 'bg-sage-soft text-sage-dark border-sage/25',
    },
    synced: {
      label: 'Synced',
      icon: RefreshCw,
      className: 'bg-sage-soft text-sage-dark border-sage/30',
    },
    error: {
      label: 'Sync Error',
      icon: AlertCircle,
      className: 'bg-terracotta-soft text-terracotta border-terracotta/35',
    },
  };

  const { label, icon: Icon, className } = config[status];

  return (
    <button
      type="button"
      onClick={onClick}
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium transition hover:opacity-85 ${className}`}
      title="Open sync & backup settings"
    >
      <Icon className={`h-3 w-3 ${status === 'syncing' ? 'animate-spin' : ''}`} />
      <span>{label}</span>
    </button>
  );
}
