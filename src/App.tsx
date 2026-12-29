import { useEffect, lazy, Suspense, useRef, useState } from 'react';
import {
  ArrowLeft,
  BarChart3,
  BookOpen,
  Box,
  Briefcase,
  Calendar,
  ClipboardCheck,
  Code2,
  Compass,
  FileText,
  FolderGit2,
  Map,
  Menu,
  MessageCircle,
  PenLine,
  Settings2,
  Sparkles,
  X,
} from 'lucide-react';
import { DailyJournalView } from './components/DailyJournalView';
import { DiaryCover } from './components/DiaryCover';
import { SyncStatusBadge } from './components/SyncStatusBadge';
import { getDefaultJournalDate } from './data/dates';
import { useDialogA11y } from './hooks/useDialogA11y';
import { useJournal } from './hooks/useJournal';
import { AuthCallbackNotice, parseAuthCallbackStatus } from './lib/authRedirect';
import { NavTab } from './types/journal';

// Lazy-load secondary views so opening the Diary Cover & Daily Journal stays lightweight
const AICoachView = lazy(() =>
  import('./components/AICoachView').then((m) => ({ default: m.AICoachView }))
);
const AnalyticsView = lazy(() =>
  import('./components/AnalyticsView').then((m) => ({ default: m.AnalyticsView }))
);
const BlenderView = lazy(() =>
  import('./components/BlenderView').then((m) => ({ default: m.BlenderView }))
);
const CareerReadinessView = lazy(() =>
  import('./components/CareerReadinessView').then((m) => ({ default: m.CareerReadinessView }))
);
const CollegeTrainingDiaryView = lazy(() =>
  import('./components/CollegeTrainingDiaryView').then((m) => ({ default: m.CollegeTrainingDiaryView }))
);
const DatePickerModal = lazy(() =>
  import('./components/DatePickerModal').then((m) => ({ default: m.DatePickerModal }))
);
const DisciplineView = lazy(() =>
  import('./components/DisciplineView').then((m) => ({ default: m.DisciplineView }))
);
const DSATrackerView = lazy(() =>
  import('./components/DSATrackerView').then((m) => ({ default: m.DSATrackerView }))
);
const EnglishView = lazy(() =>
  import('./components/EnglishView').then((m) => ({ default: m.EnglishView }))
);
const FutureSelfView = lazy(() =>
  import('./components/FutureSelfView').then((m) => ({ default: m.FutureSelfView }))
);
const PracticeTestsView = lazy(() =>
  import('./components/PracticeTestsView').then((m) => ({ default: m.PracticeTestsView }))
);
const ProjectsView = lazy(() =>
  import('./components/ProjectsView').then((m) => ({ default: m.ProjectsView }))
);
const ReflectionView = lazy(() =>
  import('./components/ReflectionView').then((m) => ({ default: m.ReflectionView }))
);
const RoadmapView = lazy(() =>
  import('./components/RoadmapView').then((m) => ({ default: m.RoadmapView }))
);
const SyncSettingsView = lazy(() =>
  import('./components/SyncSettingsView').then((m) => ({ default: m.SyncSettingsView }))
);

function ViewLoadingFallback() {
  return (
    <div className="journal-sheet rounded-2xl px-6 py-10 text-center text-sm text-ink-muted animate-page-fade">
      Opening page…
    </div>
  );
}

interface MenuEntry {
  id: NavTab;
  label: string;
  hint: string;
  icon: typeof BookOpen;
}

const PRIMARY_NAV: { id: NavTab; label: string; shortLabel: string; icon: typeof BookOpen }[] = [
  { id: 'journal', label: 'My Diary', shortLabel: 'Diary', icon: BookOpen },
  { id: 'analytics', label: 'My Growth', shortLabel: 'Growth', icon: BarChart3 },
  { id: 'future', label: 'My Future Self', shortLabel: 'Future', icon: Compass },
  { id: 'discipline', label: 'My Discipline', shortLabel: 'Discipline', icon: ClipboardCheck },
  { id: 'reflection', label: 'My Reflection', shortLabel: 'Reflect', icon: PenLine },
];

const MENU_ENTRIES: MenuEntry[] = [
  { id: 'journal', label: 'My Diary', hint: 'Today’s complete study page', icon: BookOpen },
  { id: 'analytics', label: 'My Growth', hint: 'Daily, weekly & monthly charts', icon: BarChart3 },
  { id: 'future', label: 'My Future Self', hint: 'Personal goals & vision journal', icon: Sparkles },
  { id: 'discipline', label: 'My Discipline', hint: 'Streaks, consistency & milestones', icon: ClipboardCheck },
  { id: 'reflection', label: 'My Reflection', hint: 'Saved notes & evening reflections', icon: BookOpen },
  { id: 'college', label: 'College Training Diary', hint: 'Printable 1-page daily report (A4 PDF)', icon: FileText },
  { id: 'career', label: 'Career Readiness', hint: 'DSA 13 topics, CS core & job tracker', icon: Briefcase },
  { id: 'practice', label: 'Practice & Tests', hint: 'Quizzes, weekly tests & platforms', icon: ClipboardCheck },
  { id: 'roadmap', label: 'Roadmap', hint: '5 months & 19 weekly goals', icon: Map },
  { id: 'projects', label: 'Projects', hint: '5 real portfolio builds', icon: FolderGit2 },
  { id: 'dsa', label: 'DSA Tracker', hint: 'Solved problems & mistakes log', icon: Code2 },
  { id: 'english', label: 'English', hint: 'Word bank, phrases & mocks', icon: MessageCircle },
  { id: 'blender', label: 'Blender 3D', hint: 'Milestones to animated short', icon: Box },
  { id: 'coach', label: 'AI Help', hint: 'Ask ChatGPT, Claude or Gemini freely', icon: Sparkles },
  { id: 'sync', label: 'Sync & Backup', hint: 'Supabase cloud & JSON export', icon: Settings2 },
];

export function App() {
  const journal = useJournal();
  const [activeTab, setActiveTab] = useState<NavTab>(() =>
    typeof window !== 'undefined' && window.location.hash === '#growth' ? 'analytics' : 'journal'
  );
  const [showCover, setShowCover] = useState(false);
  const [activeDate, setActiveDate] = useState<string>(() => getDefaultJournalDate());
  const [calendarOpen, setCalendarOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [previewWidth, setPreviewWidth] = useState<number | null>(null);
  const [previewCustomInput, setPreviewCustomInput] = useState('');
  const [authNotice, setAuthNotice] = useState<AuthCallbackNotice | null>(null);
  const menuDrawerRef = useRef<HTMLElement>(null);
  const menuCloseBtnRef = useRef<HTMLButtonElement>(null);
  const isInsidePreviewFrame =
    typeof window !== 'undefined' && window.self !== window.top;

  // Detect Supabase email confirmation / auth redirect outcome cleanly
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const notice = parseAuthCallbackStatus(window.location.search, window.location.hash);
    if (!notice) return;
    setAuthNotice(notice);
    // Clean URL params/hash after giving Supabase client a tick to consume the session token
    const timer = window.setTimeout(() => {
      if (window.location.search || window.location.hash) {
        window.history.replaceState(null, '', window.location.pathname);
      }
    }, 600);
    return () => window.clearTimeout(timer);
  }, []);

  useDialogA11y({
    open: menuOpen,
    onClose: () => setMenuOpen(false),
    containerRef: menuDrawerRef,
    initialFocusRef: menuCloseBtnRef,
  });

  const handleSelectDate = (date: string) => {
    setActiveDate(date);
    setShowCover(false);
    setActiveTab('journal');
    journal.updatePreferences({ lastOpenedDate: date });
  };

  const handleOpenDiary = (date?: string) => {
    if (date) {
      setActiveDate(date);
      journal.updatePreferences({ lastOpenedDate: date });
    }
    setShowCover(false);
    setActiveTab('journal');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNavigate = (tab: NavTab) => {
    setActiveTab(tab);
    if (tab === 'journal') {
      setShowCover(false);
    }
    if (tab === 'analytics') {
      setShowCover(false);
      window.location.hash = 'growth';
    } else if (window.location.hash === '#growth') {
      window.history.replaceState(null, '', window.location.pathname + window.location.search);
    }
    setMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const owner = journal.state.preferences.ownerName.trim();

  // Optional Responsive Preview frame (activates real CSS breakpoints without changing browser zoom)
  if (previewWidth !== null && !isInsidePreviewFrame) {
    const presets: { w: number; h: number }[] = [
      { w: 360, h: 800 },
      { w: 390, h: 844 },
      { w: 440, h: 956 },
      { w: 768, h: 1024 },
      { w: 1024, h: 768 },
      { w: 1366, h: 768 },
      { w: 1920, h: 1080 },
    ];
    const activePreset = presets.find((p) => p.w === previewWidth);
    const frameHeight = activePreset ? activePreset.h : 844;
    return (
      <div className="min-h-screen w-full bg-[#dfd6c6] flex flex-col">
        <div className="sticky top-0 z-50 border-b border-beige-strong bg-sheet px-3 py-2.5 shadow-sm">
          <div className="mx-auto flex max-w-[1280px] flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="rounded-full border border-[#c5d7e3] bg-pastel-blue px-2.5 py-1 font-mono text-[11px] font-semibold text-pastel-blue-ink">
                Responsive Preview: {previewWidth} × {frameHeight}px
              </span>
              {presets.map((p) => (
                <button
                  key={p.w}
                  type="button"
                  onClick={() => setPreviewWidth(p.w)}
                  className={`min-h-[34px] rounded-full border px-2.5 py-1 font-mono text-[11px] transition ${
                    previewWidth === p.w
                      ? 'border-sage bg-sage-dark text-white'
                      : 'border-beige bg-paper text-ink-soft hover:border-sage'
                  }`}
                >
                  {p.w}px
                </button>
              ))}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                const val = Number(previewCustomInput);
                if (Number.isFinite(val) && val >= 280 && val <= 2560) {
                  setPreviewWidth(Math.round(val));
                }
              }}
              className="flex flex-wrap items-center gap-1.5"
            >
              <input
                type="number"
                min={280}
                max={2560}
                value={previewCustomInput}
                onChange={(e) => setPreviewCustomInput(e.target.value)}
                placeholder="px"
                aria-label="Custom preview width"
                className="w-16 rounded border border-beige bg-paper px-2 py-1 font-mono text-[11px] text-ink"
              />
              <button
                type="submit"
                className="rounded border border-beige-strong bg-paper px-2.5 py-1 text-[11px] font-medium text-ink hover:border-sage"
              >
                Apply
              </button>
              <button
                type="button"
                onClick={() => {
                  setPreviewWidth(null);
                  setPreviewCustomInput('');
                }}
                className="rounded bg-sage px-3 py-1 text-[11px] font-medium text-white hover:bg-sage-dark"
              >
                Reset
              </button>
            </form>
          </div>
        </div>

        <div className="flex flex-1 justify-center p-3 sm:p-5">
          <div
            className="max-h-[calc(100vh-88px)] min-h-[520px] max-w-full overflow-hidden rounded-xl border border-beige-strong bg-paper shadow-xl transition-[width] duration-200"
            style={{ width: `${previewWidth}px`, height: `${frameHeight}px` }}
          >
            <iframe
              title={`Responsive preview at ${previewWidth}px`}
              src={window.location.href}
              className="h-full w-full border-0 bg-paper"
            />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full max-w-full overflow-x-clip flex flex-col">
      {/* Minimal Book Masthead — No Heavy Dashboard Tabs */}
      <header className="sticky top-0 z-30 w-full border-b border-beige bg-paper">
        <div className="mx-auto flex w-full max-w-[1000px] lg:max-w-[1080px] xl:max-w-[1140px] items-center justify-between gap-2 px-3 py-2.5 sm:px-6">
          <button
            type="button"
            onClick={() => {
              setActiveTab('journal');
              setShowCover(true);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="flex min-w-0 items-center gap-2 text-left"
            title="Show Diary Cover"
          >
            <img
              src="/icon.svg"
              alt=""
              className="h-7 w-7 shrink-0 rounded-md"
            />
            <span className="truncate font-serif text-[16px] tracking-tight text-ink sm:text-[17px]">
              The Discipline Diary
              <span className="ml-1.5 hidden font-mono text-[10px] tracking-[0.16em] text-ink-muted sm:inline">
                {owner ? `${owner} · 2027` : '2027'}
              </span>
            </span>
          </button>

          <div className="flex items-center gap-1.5 sm:gap-2">
            <SyncStatusBadge
              status={journal.syncStatus}
              onClick={() => handleNavigate('sync')}
            />
            <button
              type="button"
              onClick={() => handleNavigate('coach')}
              className={`inline-flex min-h-[36px] items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-medium transition sm:px-3 ${
                activeTab === 'coach'
                  ? 'border-sage-dark bg-sage-dark text-white'
                  : 'border-dusty-blue bg-pastel-blue text-pastel-blue-ink hover:border-sage hover:text-sage-dark'
              }`}
              aria-label="Open AI Help"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">AI Help</span>
            </button>
            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full border border-beige bg-sheet px-2.5 py-1 text-[11px] font-medium text-ink-soft transition hover:border-sage/50 hover:text-ink sm:px-3"
              aria-label="Open journal index menu"
              aria-haspopup="dialog"
              aria-expanded={menuOpen}
              aria-controls="journal-index-drawer"
            >
              <Menu className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Index</span>
            </button>
          </div>
        </div>

        {/* Paper bookmark tabs for desktop navigation (mobile uses comfortable bottom tabs) */}
        <nav
          aria-label="Primary diary navigation"
          className="mx-auto hidden w-full max-w-[1000px] lg:max-w-[1080px] xl:max-w-[1140px] flex-wrap items-end gap-1 border-t border-beige/80 px-6 pt-2 md:flex"
        >
          {PRIMARY_NAV.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavigate(item.id)}
                className={`diary-tab inline-flex min-h-[36px] items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium ${
                  active
                    ? 'diary-tab-active font-semibold'
                    : 'text-ink-soft hover:bg-paper-deep hover:text-sage-dark'
                }`}
              >
                <Icon className="h-3.5 w-3.5" strokeWidth={active ? 2.2 : 1.7} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      </header>

      {/* Main Continuous Journal Column (extra bottom padding on mobile for bottom nav) */}
      <main
        className={`mx-auto w-full min-w-0 max-w-[1000px] lg:max-w-[1080px] xl:max-w-[1140px] flex-1 px-3 pb-24 sm:px-6 md:pb-8 ${
          activeTab === 'journal' ? 'pt-3 sm:pt-5' : 'pt-5 sm:pt-8'
        }`}
      >
        {authNotice && (
          <div
            role={authNotice.status === 'error' ? 'alert' : 'status'}
            className={`mb-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border px-4 py-3 text-xs leading-relaxed ${
              authNotice.status === 'confirmed'
                ? 'border-sage/35 bg-sage-soft text-sage-dark'
                : 'border-terracotta/35 bg-terracotta-soft text-terracotta'
            }`}
          >
            <span className="min-w-0 flex-1 font-medium">{authNotice.message}</span>
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => {
                  setAuthNotice(null);
                  handleNavigate('sync');
                }}
                className="rounded-full bg-sage-dark px-3.5 py-1.5 font-semibold text-white hover:bg-sage"
              >
                {authNotice.needsResend ? 'Open Sign In / Resend' : 'Open Sync & Backup'}
              </button>
              <button
                type="button"
                onClick={() => setAuthNotice(null)}
                className="rounded-full border border-beige-strong bg-sheet px-3 py-1.5 font-medium text-ink"
              >
                Dismiss
              </button>
            </div>
          </div>
        )}

        {activeTab !== 'journal' && (
          <div className="mb-4">
            <button
              type="button"
              onClick={() => handleNavigate('journal')}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-sage-dark transition hover:text-sage"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Back to Daily Diary</span>
            </button>
          </div>
        )}

        {activeTab === 'journal' && showCover && (
          <DiaryCover
            activeDate={activeDate}
            state={journal.state}
            onOpenDiary={handleOpenDiary}
            onOpenCalendar={() => setCalendarOpen(true)}
            onOpenGrowth={() => handleNavigate('analytics')}
            onUpdatePreferences={journal.updatePreferences}
          />
        )}

        {activeTab === 'journal' && !showCover && (
          <DailyJournalView
            activeDate={activeDate}
            state={journal.state}
            lastSavedLabel={journal.lastSavedLabel}
            onSelectDate={handleSelectDate}
            onOpenCalendar={() => setCalendarOpen(true)}
            onOpenCover={() => {
              setShowCover(true);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onToggleTask={journal.toggleTask}
            onToggleNotebookCheck={journal.toggleNotebookCheck}
            onUpdateDayEntry={journal.updateDayEntry}
            onAddRecordedMinutes={journal.addRecordedMinutes}
            onAddCustomTask={journal.addCustomTask}
            onRemoveCustomTask={journal.removeCustomTask}
            onUpdatePreferences={journal.updatePreferences}
            onNavigateTab={handleNavigate}
          />
        )}

        <Suspense fallback={<ViewLoadingFallback />}>
        {activeTab === 'future' && (
          <FutureSelfView
            futureSelf={journal.state.futureSelf}
            preferences={journal.state.preferences}
            onUpdateFutureSelf={journal.updateFutureSelf}
            onUpdatePreferences={journal.updatePreferences}
          />
        )}

        {activeTab === 'discipline' && (
          <DisciplineView
            activeDate={activeDate}
            state={journal.state}
            onSelectDate={handleSelectDate}
          />
        )}

        {activeTab === 'reflection' && (
          <ReflectionView
            activeDate={activeDate}
            state={journal.state}
            onSelectDate={(d) => {
              setActiveDate(d);
              journal.updatePreferences({ lastOpenedDate: d });
            }}
            onUpdateDayEntry={journal.updateDayEntry}
          />
        )}

        {activeTab === 'college' && (
          <CollegeTrainingDiaryView
            activeDate={activeDate}
            state={journal.state}
            lastSavedLabel={journal.lastSavedLabel}
            onSelectDate={(d) => {
              setActiveDate(d);
              journal.updatePreferences({ lastOpenedDate: d });
            }}
            onOpenCalendar={() => setCalendarOpen(true)}
            onUpdateDayEntry={journal.updateDayEntry}
          />
        )}

        {activeTab === 'career' && (
          <CareerReadinessView
            activeDate={activeDate}
            state={journal.state}
            onAddJob={journal.addJobApplication}
            onUpdateJob={journal.updateJobApplication}
            onDeleteJob={journal.deleteJobApplication}
            onToggleCheck={journal.toggleCareerCheck}
            onNavigateTab={handleNavigate}
          />
        )}

        {activeTab === 'practice' && (
          <PracticeTestsView
            activeDate={activeDate}
            state={journal.state}
            onSaveAssessment={journal.saveAssessment}
            onDeleteAssessment={journal.deleteAssessment}
            onSelectDate={handleSelectDate}
            onNavigateTab={handleNavigate}
          />
        )}

        {activeTab === 'roadmap' && (
          <RoadmapView
            state={journal.state}
            activeDate={activeDate}
            onSelectDate={handleSelectDate}
            onNavigateTab={handleNavigate}
          />
        )}

        {activeTab === 'dsa' && (
          <DSATrackerView
            activeDate={activeDate}
            state={journal.state}
            onAdd={journal.addDSAProblem}
            onUpdate={journal.updateDSAProblem}
            onDelete={journal.deleteDSAProblem}
          />
        )}

        {activeTab === 'english' && (
          <EnglishView
            activeDate={activeDate}
            state={journal.state}
            onAddVocab={journal.addVocab}
            onDeleteVocab={journal.deleteVocab}
            onAddPhrase={journal.addPhrase}
            onDeletePhrase={journal.deletePhrase}
            onUpdateWeekly={journal.updateWeeklyEnglish}
          />
        )}

        {activeTab === 'blender' && (
          <BlenderView
            state={journal.state}
            onToggleMilestone={journal.toggleBlenderMilestone}
            onUpdateMilestone={journal.updateBlenderMilestone}
            onAddMilestone={journal.addBlenderMilestone}
          />
        )}

        {activeTab === 'projects' && (
          <ProjectsView
            state={journal.state}
            onUpdateProject={journal.updateProject}
            onSelectDate={handleSelectDate}
            onNavigateTab={handleNavigate}
          />
        )}

        {activeTab === 'analytics' && (
          <AnalyticsView
            activeDate={activeDate}
            state={journal.state}
            onSelectDate={handleSelectDate}
            onNavigateTab={handleNavigate}
          />
        )}

        {activeTab === 'coach' && (
          <AICoachView
            activeDate={activeDate}
            state={journal.state}
            onUpdatePreferences={journal.updatePreferences}
          />
        )}

        {activeTab === 'sync' && (
          <SyncSettingsView
            state={journal.state}
            user={journal.user}
            syncStatus={journal.syncStatus}
            syncError={journal.syncError}
            lastSyncedAt={journal.lastSyncedAt}
            isSupabaseConfigured={journal.isSupabaseConfigured}
            supabaseConfigIssue={journal.supabaseConfigIssue}
            onSyncNow={() => journal.syncNow()}
            onUpdatePreferences={journal.updatePreferences}
            onImportJson={journal.importStateJson}
            onResetAll={journal.resetAllData}
            previewWidth={previewWidth}
            onSetPreviewWidth={setPreviewWidth}
          />
        )}
        </Suspense>
      </main>

      {/* Quiet Paper Index Drawer (Secondary Navigation) */}
      {menuOpen && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-ink/25 backdrop-blur-[2px]"
          onClick={() => setMenuOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="journal-index-title"
        >
          <aside
            id="journal-index-drawer"
            ref={menuDrawerRef}
            tabIndex={-1}
            className="safe-bottom flex h-full w-full max-w-xs flex-col border-l border-beige bg-sheet focus:outline-none animate-page-fade"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-beige px-5 py-4">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-sage-dark">
                  Table of Contents
                </p>
                <h2 id="journal-index-title" className="font-serif text-xl text-ink">
                  Journal Index
                </h2>
              </div>
              <button
                ref={menuCloseBtnRef}
                type="button"
                onClick={() => setMenuOpen(false)}
                className="rounded-full p-2 text-ink-muted hover:bg-paper-deep hover:text-ink focus:outline-none focus:ring-2 focus:ring-sage"
                aria-label="Close journal index menu"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-4 py-4">
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  setCalendarOpen(true);
                }}
                className="mb-4 flex w-full items-center gap-3 rounded-lg border border-beige bg-paper/75 px-3.5 py-2.5 text-left text-xs transition hover:border-sage/45"
              >
                <Calendar className="h-4 w-4 text-sage" />
                <div>
                  <div className="font-medium text-ink">132-Day Calendar</div>
                  <div className="text-[11px] text-ink-muted">Jump directly to any date</div>
                </div>
              </button>

              <nav className="divide-y divide-beige/70">
                {MENU_ENTRIES.map((item) => {
                  const Icon = item.icon;
                  const active = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleNavigate(item.id)}
                      className={`flex w-full items-center gap-3 px-2 py-3 text-left transition ${
                        active ? 'text-sage-dark' : 'text-ink hover:text-sage-dark'
                      }`}
                    >
                      <Icon className="h-4 w-4 shrink-0" strokeWidth={active ? 2.2 : 1.7} />
                      <div className="min-w-0 flex-1">
                        <div className="font-serif text-base leading-tight">
                          {item.label}
                          {active && (
                            <span className="ml-2 font-mono text-[10px] uppercase text-sage">
                              • open
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] text-ink-muted">{item.hint}</div>
                      </div>
                    </button>
                  );
                })}
              </nav>
            </div>

            <div className="border-t border-beige px-5 py-3 font-mono text-[10px] text-ink-muted">
              4 Jan – 15 May 2027 · 132 Days
            </div>
          </aside>
        </div>
      )}

      {/* 132-Day Interactive Calendar Modal */}
      {calendarOpen && (
        <Suspense fallback={null}>
          <DatePickerModal
            open={calendarOpen}
            activeDate={activeDate}
            state={journal.state}
            onSelect={(d) => {
              if (activeTab === 'college' || activeTab === 'reflection') {
                setActiveDate(d);
                journal.updatePreferences({ lastOpenedDate: d });
              } else {
                handleSelectDate(d);
              }
            }}
            onClose={() => setCalendarOpen(false)}
          />
        </Suspense>
      )}

      {/* Quiet Book Colophon Footer (shown on secondary pages; diary page has its own book footer) */}
      {activeTab !== 'journal' && (
        <footer className="py-6 text-center text-[11px] text-ink-muted">
          <span className="font-serif italic">The Discipline Diary – 2027</span>
          <span className="mx-2">·</span>
          <span className="font-mono">4 Jan – 15 May 2027</span>
        </footer>
      )}

      {/* Comfortable Mobile Bottom Navigation (hidden on md+ desktop) */}
      <nav
        aria-label="Mobile diary navigation"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-beige bg-sheet md:hidden"
        style={{ paddingBottom: 'max(0.25rem, env(safe-area-inset-bottom))' }}
      >
        <div className="mx-auto grid max-w-[520px] grid-cols-5 px-1 pt-1">
          {PRIMARY_NAV.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavigate(item.id)}
                className={`flex min-h-[52px] flex-col items-center justify-center gap-0.5 rounded-xl px-1 py-1 text-[10.5px] font-medium transition ${
                  active ? 'text-sage-dark' : 'text-ink-muted hover:text-ink'
                }`}
              >
                <span
                  className={`flex h-7 w-10 items-center justify-center rounded-full transition ${
                    active ? 'bg-sage-soft' : ''
                  }`}
                >
                  <Icon className="h-4 w-4" strokeWidth={active ? 2.2 : 1.7} />
                </span>
                <span className="truncate">{item.shortLabel}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}

export default App;
