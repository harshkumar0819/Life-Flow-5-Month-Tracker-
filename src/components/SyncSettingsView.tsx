import { useRef, useState } from 'react';
import { User } from '@supabase/supabase-js';
import {
  AlertTriangle,
  Cloud,
  CloudOff,
  Download,
  Eye,
  EyeOff,
  LogOut,
  Monitor,
  RefreshCw,
  RotateCcw,
  ShieldCheck,
  Upload,
  WifiOff,
} from 'lucide-react';
import { formatAuthErrorMessage, getAuthRedirectUrl } from '../lib/authRedirect';
import { exportJournalJson } from '../lib/storage';
import { getSupabaseClient } from '../lib/supabase';
import { JournalState, SyncStatus } from '../types/journal';

interface SyncSettingsViewProps {
  state: JournalState;
  user: User | null;
  syncStatus: SyncStatus;
  syncError: string | null;
  lastSyncedAt: string | null;
  isSupabaseConfigured: boolean;
  supabaseConfigIssue: string | null;
  onSyncNow: () => Promise<void>;
  onUpdatePreferences: (patch: Partial<JournalState['preferences']>) => void;
  onImportJson: (raw: unknown) => void;
  onResetAll: () => void;
  previewWidth?: number | null;
  onSetPreviewWidth?: (width: number | null) => void;
}

interface PreviewPreset {
  width: number;
  height: number;
  label: string;
}

const PREVIEW_PRESETS: PreviewPreset[] = [
  { width: 360, height: 800, label: '360 × 800 · Small mobile' },
  { width: 390, height: 844, label: '390 × 844 · Mobile' },
  { width: 440, height: 956, label: '440 × 956 · Large mobile' },
  { width: 768, height: 1024, label: '768 × 1024 · Tablet' },
  { width: 1024, height: 768, label: '1024 × 768 · Small laptop' },
  { width: 1366, height: 768, label: '1366 × 768 · Laptop' },
  { width: 1920, height: 1080, label: '1920 × 1080 · Desktop' },
];

const STATUS_LABEL: Record<SyncStatus, string> = {
  local: 'Local-only mode',
  idle: 'Ready · Not signed in',
  offline: 'Offline (changes cached locally)',
  syncing: 'Syncing…',
  synced: 'Synced',
  error: 'Sync Error',
};

export function SyncSettingsView({
  state,
  user,
  syncStatus,
  syncError,
  lastSyncedAt,
  isSupabaseConfigured,
  supabaseConfigIssue,
  onSyncNow,
  onUpdatePreferences,
  onImportJson,
  onResetAll,
  previewWidth = null,
  onSetPreviewWidth,
}: SyncSettingsViewProps) {
  const [customWidthInput, setCustomWidthInput] = useState('');
  const [previewError, setPreviewError] = useState<string | null>(null);
  const isInsidePreviewFrame =
    typeof window !== 'undefined' && window.self !== window.top;
  const [authMode, setAuthMode] = useState<'signin' | 'signup'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [authMessage, setAuthMessage] = useState<string | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);
  const [canResendConfirmation, setCanResendConfirmation] = useState(false);
  const [authBusy, setAuthBusy] = useState(false);
  const [resendBusy, setResendBusy] = useState(false);
  const [backupNotice, setBackupNotice] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const hasLocalData =
    Object.keys(state.completedTasks).length > 0 ||
    Object.keys(state.dayEntries).length > 0 ||
    state.dsaProblems.length > 0 ||
    state.englishVocab.length > 0;

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const supabase = getSupabaseClient();
    if (!supabase) return;

    const cleanEmail = email.trim();
    setAuthMessage(null);
    setAuthError(null);

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setAuthError('Please enter a valid email address.');
      return;
    }
    if (password.length < 6) {
      setAuthError('Password must be at least 6 characters.');
      return;
    }
    if (authMode === 'signup' && password !== confirmPassword) {
      setAuthError('Passwords do not match. Please re-enter both passwords carefully.');
      return;
    }

    setAuthBusy(true);
    try {
      const emailRedirectTo = getAuthRedirectUrl();
      if (authMode === 'signup') {
        const { data, error } = await supabase.auth.signUp({
          email: cleanEmail,
          password,
          options: { emailRedirectTo },
        });
        if (error) {
          setAuthError(formatAuthErrorMessage(error.message));
          if (error.message.toLowerCase().includes('already')) {
            setCanResendConfirmation(false);
          }
        } else if (data.session) {
          setAuthMessage('Account created and signed in! Syncing your diary with Supabase now.');
          setPassword('');
          setConfirmPassword('');
          setCanResendConfirmation(false);
        } else {
          setAuthMessage(
            `Account created! Check ${cleanEmail} for your confirmation link. It will redirect right back to this diary.`
          );
          setCanResendConfirmation(true);
        }
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email: cleanEmail,
          password,
        });
        if (error) {
          setAuthError(formatAuthErrorMessage(error.message));
          if (error.message.toLowerCase().includes('not confirmed')) {
            setCanResendConfirmation(true);
          }
        } else {
          setAuthMessage('Signed in — syncing your journal with Supabase now.');
          setPassword('');
          setCanResendConfirmation(false);
        }
      }
    } catch (err) {
      setAuthError(
        formatAuthErrorMessage(
          err instanceof Error
            ? err.message
            : 'Network error — unable to reach Supabase authentication.'
        )
      );
    } finally {
      setAuthBusy(false);
    }
  };

  const handleResendConfirmation = async () => {
    const supabase = getSupabaseClient();
    const cleanEmail = email.trim();
    if (!supabase) return;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setAuthError('Enter your email address first so we can resend the confirmation link.');
      return;
    }

    setResendBusy(true);
    setAuthError(null);
    setAuthMessage(null);
    try {
      const { error } = await supabase.auth.resend({
        type: 'signup',
        email: cleanEmail,
        options: { emailRedirectTo: getAuthRedirectUrl() },
      });
      if (error) {
        setAuthError(formatAuthErrorMessage(error.message));
      } else {
        setAuthMessage(
          `Confirmation email sent to ${cleanEmail}. Check your inbox and spam folder, then tap the link.`
        );
      }
    } catch (err) {
      setAuthError(
        formatAuthErrorMessage(
          err instanceof Error ? err.message : 'Could not resend confirmation email.'
        )
      );
    } finally {
      setResendBusy(false);
    }
  };

  const handleSignOut = async () => {
    const supabase = getSupabaseClient();
    if (!supabase) return;
    try {
      const { error } = await supabase.auth.signOut();
      if (error) {
        setAuthMessage(error.message);
        return;
      }
      setAuthMessage('Signed out. Your cached local copy stays safely on this device.');
    } catch (err) {
      setAuthMessage(err instanceof Error ? err.message : 'Could not sign out right now.');
    }
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        onImportJson(parsed);
        setBackupNotice('Backup imported and saved.');
      } catch {
        setBackupNotice('Could not read that file — please select a valid JSON backup.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleReset = () => {
    if (window.confirm('Reset all local journal progress, notes, DSA logs, and trackers? Export a JSON backup first if you want to keep a copy.')) {
      onResetAll();
      setBackupNotice('Local journal has been reset.');
    }
  };

  return (
    <div className="space-y-5 animate-page-fade">
      <section className="journal-sheet min-w-0 rounded-2xl px-4 py-5 sm:px-8 sm:py-6 space-y-7">
        <header className="border-b border-beige pb-5">
          <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-sage">
            Cloud Sync, Backup &amp; Preferences
          </p>
          <h1 className="mt-1 font-serif text-3xl text-ink">Sync &amp; Settings</h1>
          <p className="mt-1 text-sm text-ink-soft">
            Local-first caching keeps every page instant. Connect Supabase PostgreSQL with Row Level Security for real cross-device sync.
          </p>
        </header>

        {/* Cloud Sync Section */}
        <div className="rounded-2xl border border-beige bg-paper/55 p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              {syncStatus === 'offline' ? (
                <WifiOff className="h-4 w-4 text-terracotta" />
              ) : isSupabaseConfigured ? (
                <Cloud className="h-4 w-4 text-sage" />
              ) : (
                <CloudOff className="h-4 w-4 text-ink-muted" />
              )}
              <h2 className="font-serif text-xl text-ink">Cloud Sync (Supabase)</h2>
            </div>
            <span
              className={`rounded-full border px-2.5 py-0.5 font-mono text-[11px] ${
                syncStatus === 'synced'
                  ? 'border-sage/35 bg-sage-soft text-sage-dark'
                  : syncStatus === 'error' || syncStatus === 'offline'
                    ? 'border-terracotta/30 bg-terracotta-soft text-terracotta'
                    : 'border-beige bg-sheet text-ink-soft'
              }`}
            >
              {STATUS_LABEL[syncStatus]}
            </span>
          </div>

          {!isSupabaseConfigured ? (
            <div className="mt-4 space-y-3 text-xs leading-relaxed text-ink-soft">
              {supabaseConfigIssue && (
                <div className="flex items-start gap-2.5 rounded-xl border border-terracotta/35 bg-terracotta-soft px-4 py-3 text-ink">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-terracotta" />
                  <div>
                    <strong className="font-semibold">Configuration issue in `.env.local`:</strong>
                    <div className="mt-0.5">{supabaseConfigIssue}</div>
                  </div>
                </div>
              )}

              <div className="rounded-xl border border-terracotta/25 bg-terracotta-soft/55 px-4 py-3 text-ink">
                <strong>Honest status:</strong> Cloud sync is not active yet, so this browser is running in{' '}
                <strong>Local-only mode</strong>. Your diary saves automatically in{' '}
                <code className="font-mono text-[11px]">localStorage</code> and{' '}
                <strong>does not sync across devices</strong> until valid Supabase settings are added.
              </div>

              <ol className="list-decimal space-y-1 pl-5 text-ink-soft">
                <li>Create a free project at supabase.com and run <code className="font-mono">supabase/schema.sql</code> in the SQL Editor.</li>
                <li>Open <strong>Project Settings → API</strong> and copy your bare <strong>Project URL</strong> (<code className="font-mono">https://&lt;id&gt;.supabase.co</code>) and public <strong>anon / publishable key</strong>.</li>
                <li>Paste them into <code className="font-mono">.env.local</code> (never use the <code className="font-mono">service_role</code> / secret key!), then restart the dev server or rebuild.</li>
              </ol>
            </div>
          ) : user ? (
            <div className="mt-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-sage/30 bg-sage-soft/50 px-4 py-3 text-xs">
                <div>
                  <div className="flex items-center gap-1.5 font-medium text-ink">
                    <ShieldCheck className="h-3.5 w-3.5 text-sage" />
                    <span>Signed in as {user.email}</span>
                  </div>
                  <div className="mt-0.5 text-ink-muted">
                    {syncStatus === 'offline'
                      ? 'Offline right now — edits are cached locally and will sync when you reconnect.'
                      : lastSyncedAt
                        ? `Last synced: ${new Date(lastSyncedAt).toLocaleString()}`
                        : 'Protected by Row Level Security (only your account can access your data).'}
                  </div>
                  <div className="mt-1 font-mono text-[10.5px] text-ink-muted">
                    ID: {user.id.slice(0, 8)}… · {Object.keys(state.completedTasks).length} completed tasks cached
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onSyncNow()}
                    disabled={syncStatus === 'syncing' || syncStatus === 'offline'}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-sage px-3 py-1.5 text-xs font-medium text-white hover:bg-sage-dark disabled:opacity-60"
                  >
                    <RefreshCw className={`h-3.5 w-3.5 ${syncStatus === 'syncing' ? 'animate-spin' : ''}`} />
                    Sync now
                  </button>
                  <button
                    type="button"
                    onClick={handleSignOut}
                    className="inline-flex items-center gap-1 rounded-lg border border-beige-strong bg-sheet px-3 py-1.5 text-xs text-ink-soft hover:text-ink"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    Sign out
                  </button>
                </div>
              </div>
              {syncError && (
                <div className="rounded-lg border border-terracotta/30 bg-terracotta-soft px-3 py-2 text-xs text-terracotta">
                  <strong>Sync Error:</strong> {syncError}
                </div>
              )}
            </div>
          ) : (
            <div className="mt-4 space-y-4">
              {hasLocalData && (
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-beige-strong bg-sheet px-4 py-3 text-xs text-ink-soft">
                  <span>
                    You already have local journal data saved on this device. <strong>Export a backup</strong> before your first cloud sync for extra safety.
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      exportJournalJson(state);
                      setBackupNotice('Backup exported before cloud sign-in.');
                    }}
                    className="inline-flex items-center gap-1 rounded-lg border border-sage/35 bg-sage-soft px-2.5 py-1 text-[11px] font-medium text-sage-dark hover:bg-sage hover:text-white"
                  >
                    <Download className="h-3 w-3" /> Export backup
                  </button>
                </div>
              )}

              <form onSubmit={handleAuthSubmit} noValidate className="max-w-md space-y-3">
                <div className="inline-flex rounded-lg border border-beige bg-sheet p-0.5 text-xs">
                  <button
                    type="button"
                    onClick={() => {
                      setAuthMode('signin');
                      setAuthError(null);
                      setAuthMessage(null);
                    }}
                    className={`rounded-md px-3 py-1.5 font-medium ${authMode === 'signin' ? 'bg-sage-dark text-white' : 'text-ink-muted'}`}
                  >
                    Sign in
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setAuthMode('signup');
                      setAuthError(null);
                      setAuthMessage(null);
                    }}
                    className={`rounded-md px-3 py-1.5 font-medium ${authMode === 'signup' ? 'bg-sage-dark text-white' : 'text-ink-muted'}`}
                  >
                    Create account
                  </button>
                </div>
                <input
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Email address"
                  required
                  className="w-full rounded-lg border border-beige bg-sheet px-3 py-2 text-sm text-ink focus:border-sage focus:outline-none"
                />
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    autoComplete={authMode === 'signin' ? 'current-password' : 'new-password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Password (min 6 characters)"
                    minLength={6}
                    required
                    className="w-full rounded-lg border border-beige bg-sheet py-2 pl-3 pr-11 text-sm text-ink focus:border-sage focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    aria-pressed={showPassword}
                    className="absolute inset-y-0 right-0 flex w-10 items-center justify-center rounded-r-lg text-ink-muted hover:text-ink focus:outline-none focus:ring-2 focus:ring-sage"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>

                {authMode === 'signup' && (
                  <div className="relative">
                    <input
                      type={showConfirmPassword ? 'text' : 'password'}
                      autoComplete="new-password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Confirm password"
                      minLength={6}
                      required
                      className="w-full rounded-lg border border-beige bg-sheet py-2 pl-3 pr-11 text-sm text-ink focus:border-sage focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword((prev) => !prev)}
                      aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
                      aria-pressed={showConfirmPassword}
                      className="absolute inset-y-0 right-0 flex w-10 items-center justify-center rounded-r-lg text-ink-muted hover:text-ink focus:outline-none focus:ring-2 focus:ring-sage"
                    >
                      {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                )}

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="submit"
                    disabled={authBusy || syncStatus === 'offline'}
                    className="min-h-[38px] rounded-full bg-sage-dark px-5 py-2 text-xs font-semibold text-white hover:bg-sage disabled:opacity-60"
                  >
                    {authBusy ? 'Please wait…' : authMode === 'signin' ? 'Sign in & sync' : 'Create account'}
                  </button>
                  {(canResendConfirmation || authMode === 'signup') && (
                    <button
                      type="button"
                      onClick={() => void handleResendConfirmation()}
                      disabled={resendBusy || syncStatus === 'offline'}
                      className="min-h-[38px] rounded-full border border-beige-strong bg-sheet px-3.5 py-2 text-xs font-medium text-ink-soft hover:border-sage hover:text-sage-dark disabled:opacity-60"
                    >
                      {resendBusy ? 'Sending…' : 'Resend confirmation email'}
                    </button>
                  )}
                </div>

                {authError && (
                  <p role="alert" className="rounded-lg border border-terracotta/35 bg-terracotta-soft px-3 py-2 text-xs text-terracotta">
                    {authError}
                  </p>
                )}
                {authMessage && (
                  <p role="status" className="rounded-lg border border-sage/35 bg-sage-soft px-3 py-2 text-xs text-sage-dark">
                    {authMessage}
                  </p>
                )}
              </form>
            </div>
          )}
        </div>

        {/* Journal Preferences */}
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block rounded-xl border border-beige bg-sheet p-4">
            <span className="font-mono text-[11px] uppercase tracking-wider text-ink-muted">
              Journal Owner Name (optional)
            </span>
            <input
              type="text"
              value={state.preferences.ownerName}
              onChange={(e) => onUpdatePreferences({ ownerName: e.target.value })}
              placeholder="e.g., Guru"
              className="mt-2 w-full rounded-lg border border-beige bg-paper/60 px-3 py-2 text-sm text-ink focus:border-sage focus:outline-none"
            />
          </label>

          <label className="block rounded-xl border border-beige bg-sheet p-4">
            <span className="font-mono text-[11px] uppercase tracking-wider text-ink-muted">
              Daily Study Limit (minutes)
            </span>
            <input
              type="number"
              min={60}
              max={600}
              step={15}
              value={state.preferences.dailyLimitMinutes}
              onChange={(e) =>
                onUpdatePreferences({
                  dailyLimitMinutes: Math.max(60, Math.min(600, Number(e.target.value) || 330)),
                })
              }
              className="mt-2 w-full rounded-lg border border-beige bg-paper/60 px-3 py-2 font-mono text-sm text-ink focus:border-sage focus:outline-none"
            />
            <span className="mt-1 block text-[11px] text-ink-muted">
              Default: 330 min (5h 30m) · Planned blocks: 310m (5h 10m)
            </span>
          </label>
        </div>

        {/* Local Backup & Reset */}
        <div className="rounded-xl border border-beige bg-sheet p-5">
          <h2 className="font-serif text-xl text-ink">Manual Backup &amp; Portability</h2>
          <p className="mt-1 text-xs text-ink-muted">
            Export your entire journal to a JSON file anytime — including completed tasks, study time, notes, doubts, DSA logs, English, Blender, and all 5 projects.
          </p>
          <div className="mt-4 flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => {
                exportJournalJson(state);
                setBackupNotice('JSON backup downloaded.');
              }}
              className="inline-flex items-center gap-1.5 rounded-lg border border-beige-strong bg-paper px-3.5 py-2 text-xs font-medium text-ink hover:border-sage/50 hover:text-sage-dark"
            >
              <Download className="h-3.5 w-3.5" />
              Export JSON backup
            </button>

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 rounded-lg border border-beige-strong bg-paper px-3.5 py-2 text-xs font-medium text-ink hover:border-sage/50 hover:text-sage-dark"
            >
              <Upload className="h-3.5 w-3.5" />
              Import JSON backup
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              onChange={handleImportFile}
              className="hidden"
            />

            <button
              type="button"
              onClick={handleReset}
              className="ml-auto inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs text-terracotta hover:bg-terracotta-soft"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset local data
            </button>
          </div>
          {backupNotice && <p className="mt-2.5 text-xs text-sage-dark">{backupNotice}</p>}
        </div>

        {/* Responsive Preview / Testing Feature */}
        {onSetPreviewWidth && !isInsidePreviewFrame && (
          <div className="rounded-xl border border-[#c5d7e3] bg-pastel-blue/35 p-4 sm:p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Monitor className="h-4.5 w-4.5 text-pastel-blue-ink" />
                <h2 className="font-serif text-xl text-ink">Responsive Preview</h2>
              </div>
              <span className="rounded-full border border-[#c5d7e3] bg-sheet px-3 py-1 font-mono text-xs text-pastel-blue-ink">
                Current:{' '}
                {previewWidth
                  ? (() => {
                      const match = PREVIEW_PRESETS.find((p) => p.width === previewWidth);
                      return match ? `${match.width} × ${match.height}px` : `${previewWidth}px`;
                    })()
                  : 'Normal screen'}
              </span>
            </div>

            <p className="text-xs leading-relaxed text-ink-soft">
              Testing tool only — opens your journal inside a resizable preview frame so real responsive breakpoints trigger without changing your browser zoom or affecting normal usage.
            </p>

            <div className="flex flex-wrap gap-2">
              {PREVIEW_PRESETS.map((preset) => {
                const active = previewWidth === preset.width;
                return (
                  <button
                    key={preset.width}
                    type="button"
                    onClick={() => {
                      setPreviewError(null);
                      onSetPreviewWidth(preset.width);
                    }}
                    className={`min-h-[38px] rounded-full border px-3 py-1.5 text-xs font-medium transition ${
                      active
                        ? 'border-sage bg-sage text-white'
                        : 'border-beige bg-sheet text-ink-soft hover:border-sage hover:text-sage-dark'
                    }`}
                  >
                    {preset.label}
                  </button>
                );
              })}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                const parsed = Number(customWidthInput);
                if (!Number.isFinite(parsed) || parsed < 280 || parsed > 2560) {
                  setPreviewError('Enter a width between 280px and 2560px.');
                  return;
                }
                setPreviewError(null);
                onSetPreviewWidth(Math.round(parsed));
              }}
              className="flex flex-wrap items-center gap-2 pt-1"
            >
              <input
                type="number"
                min={280}
                max={2560}
                value={customWidthInput}
                onChange={(e) => setCustomWidthInput(e.target.value)}
                placeholder="Custom width (px)"
                aria-label="Custom preview width in pixels"
                className="w-40 rounded-lg border border-beige bg-sheet px-3 py-1.5 font-mono text-xs text-ink focus:border-sage focus:outline-none"
              />
              <button
                type="submit"
                className="rounded-lg bg-sage px-3.5 py-1.5 text-xs font-medium text-white hover:bg-sage-dark"
              >
                Apply
              </button>
              <button
                type="button"
                onClick={() => {
                  setPreviewError(null);
                  setCustomWidthInput('');
                  onSetPreviewWidth(null);
                }}
                className="rounded-lg border border-beige-strong bg-sheet px-3.5 py-1.5 text-xs font-medium text-ink hover:border-sage"
              >
                Reset
              </button>
            </form>
            {previewError && <p className="text-xs text-terracotta">{previewError}</p>}
          </div>
        )}
      </section>
    </div>
  );
}
