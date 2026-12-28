import { useState } from 'react';
import { ArrowRight, Check, ExternalLink, GitCommitHorizontal, Plus, Trash2 } from 'lucide-react';
import { getMonthPlans, PROJECT_DEFINITIONS, WEEK_GOALS } from '../data/curriculum';
import { formatShortDate } from '../data/dates';
import { getProjectProgress } from '../lib/analytics';
import { generateId } from '../lib/storage';
import { JournalState, NavTab, ProjectChecklistItem, ProjectState } from '../types/journal';

interface ProjectsViewProps {
  state: JournalState;
  onUpdateProject: (projectId: string, updater: (current: ProjectState) => ProjectState) => void;
  onSelectDate: (date: string) => void;
  onNavigateTab: (tab: NavTab) => void;
}

type ListField = 'deliverables' | 'features' | 'tests';

export function ProjectsView({
  state,
  onUpdateProject,
  onSelectDate,
  onNavigateTab,
}: ProjectsViewProps) {
  const [selectedId, setSelectedId] = useState(PROJECT_DEFINITIONS[0].id);
  const [showDailyPlan, setShowDailyPlan] = useState(true);
  const [newItemText, setNewItemText] = useState<Record<ListField, string>>({
    deliverables: '',
    features: '',
    tests: '',
  });
  const [newBugTitle, setNewBugTitle] = useState('');

  const def = PROJECT_DEFINITIONS.find((p) => p.id === selectedId) ?? PROJECT_DEFINITIONS[0];
  const project = state.projects[def.id];
  const progress = getProjectProgress(project);
  const monthPlans = getMonthPlans(def.monthIndex);
  const weekGoals = WEEK_GOALS.filter((w) => w.monthIndex === def.monthIndex);
  const completedDailyProjectTasks = monthPlans.filter((p) =>
    Boolean(state.completedTasks[`${p.date}:project`])
  ).length;
  const completedGithubMilestones = monthPlans.filter((p) =>
    Boolean(state.completedTasks[`${p.date}:github`])
  ).length;

  const toggleItem = (field: ListField, itemId: string) => {
    onUpdateProject(def.id, (curr) => ({
      ...curr,
      [field]: curr[field].map((i) =>
        i.id === itemId ? { ...i, completed: !i.completed } : i
      ),
    }));
  };

  const addItem = (field: ListField) => {
    const text = newItemText[field].trim();
    if (!text) return;
    const item: ProjectChecklistItem = {
      id: generateId(field),
      text,
      completed: false,
    };
    onUpdateProject(def.id, (curr) => ({
      ...curr,
      [field]: [...curr[field], item],
    }));
    setNewItemText((prev) => ({ ...prev, [field]: '' }));
  };

  const removeItem = (field: ListField, itemId: string) => {
    onUpdateProject(def.id, (curr) => ({
      ...curr,
      [field]: curr[field].filter((i) => i.id !== itemId),
    }));
  };

  const addBug = (e: React.FormEvent) => {
    e.preventDefault();
    const title = newBugTitle.trim();
    if (!title) return;
    onUpdateProject(def.id, (curr) => ({
      ...curr,
      bugs: [{ id: generateId('bug'), title, status: 'open' }, ...curr.bugs],
    }));
    setNewBugTitle('');
  };

  const toggleBug = (bugId: string) => {
    onUpdateProject(def.id, (curr) => ({
      ...curr,
      bugs: curr.bugs.map((b) =>
        b.id === bugId ? { ...b, status: b.status === 'open' ? 'fixed' : 'open' } : b
      ),
    }));
  };

  const removeBug = (bugId: string) => {
    onUpdateProject(def.id, (curr) => ({
      ...curr,
      bugs: curr.bugs.filter((b) => b.id !== bugId),
    }));
  };

  const sections: { field: ListField; title: string; placeholder: string }[] = [
    { field: 'deliverables', title: 'Deliverables', placeholder: 'Add deliverable...' },
    { field: 'features', title: 'Features', placeholder: 'Add feature...' },
    { field: 'tests', title: 'Testing Checklist', placeholder: 'Add test case...' },
  ];

  return (
    <div className="space-y-5 animate-page-fade">
      <section className="journal-sheet min-w-0 rounded-2xl px-4 py-5 sm:px-8 sm:py-6">
        <header className="border-b border-beige pb-5">
          <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-sage">
            Portfolio Builds
          </p>
          <h1 className="mt-1 font-serif text-3xl text-ink">Real Project Tracker</h1>
          <p className="mt-1 text-sm text-ink-soft">
            Track real deliverables, features, bugs, tests, GitHub commits, README, screenshots &amp; deployment.
          </p>
        </header>

        {/* Project Selector — wraps cleanly vertically/grid with zero horizontal scrolling */}
        <div className="mt-5 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-5">
          {PROJECT_DEFINITIONS.map((p) => {
            const pProg = getProjectProgress(state.projects[p.id]);
            const active = p.id === selectedId;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => setSelectedId(p.id)}
                className={`min-w-0 rounded-xl border px-3.5 py-2.5 text-left transition ${
                  active
                    ? 'border-sage bg-sage text-white shadow-sm'
                    : 'border-beige bg-paper/70 text-ink-soft hover:border-beige-strong hover:text-ink'
                }`}
              >
                <div className={`font-mono text-[10px] ${active ? 'text-white/80' : 'text-ink-muted'}`}>
                  Month {p.monthIndex} · {pProg.percent}%
                </div>
                <div className="mt-0.5 break-words text-xs font-medium">{p.title}</div>
              </button>
            );
          })}
        </div>

        {/* Selected Project Detail */}
        <div className="mt-6 space-y-6">
          <div className="flex flex-col gap-3 rounded-xl border border-beige bg-paper/55 p-4 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <span className="font-mono text-[11px] uppercase tracking-wider text-sage-dark">
                Objective · Month {def.monthIndex}
              </span>
              <h2 className="mt-1 font-serif text-2xl text-ink">{def.title}</h2>
              <p className="mt-1 max-w-2xl text-sm leading-relaxed text-ink-soft">{def.description}</p>
              <div className="mt-2.5 flex flex-wrap items-center gap-2">
                {def.stack.split('·').map((tech) => (
                  <span
                    key={tech.trim()}
                    className="rounded-full border border-beige bg-sheet px-2.5 py-0.5 font-mono text-[10px] text-ink-soft"
                  >
                    {tech.trim()}
                  </span>
                ))}
              </div>
            </div>
            <div className="shrink-0 sm:text-right">
              <div className="font-mono text-2xl font-medium text-ink">{progress.percent}%</div>
              <div className="text-[11px] text-ink-muted">
                {progress.completed} / {progress.total} checklist items
              </div>
              <div className="mt-1 font-mono text-[10px] text-sage-dark">
                {completedDailyProjectTasks}/{monthPlans.length} daily tasks · {completedGithubMilestones}/{monthPlans.length} commits
              </div>
            </div>
          </div>

          {/* Polish & Publishing Toggles */}
          <div className="grid gap-3 sm:grid-cols-3">
            {[
              { key: 'readmeDone' as const, label: 'README written' },
              { key: 'screenshotsDone' as const, label: 'Screenshots / Demo' },
              { key: 'deployedDone' as const, label: 'Deployed live' },
            ].map((flag) => {
              const checked = project[flag.key];
              return (
                <button
                  key={flag.key}
                  type="button"
                  onClick={() =>
                    onUpdateProject(def.id, (curr) => ({ ...curr, [flag.key]: !curr[flag.key] }))
                  }
                  className={`flex items-center gap-2.5 rounded-xl border px-3.5 py-3 text-xs font-medium transition ${
                    checked
                      ? 'border-sage/40 bg-sage-soft text-sage-dark'
                      : 'border-beige bg-sheet text-ink-soft hover:border-beige-strong'
                  }`}
                >
                  <span
                    className={`flex h-4.5 w-4.5 items-center justify-center rounded border ${
                      checked ? 'border-sage bg-sage text-white' : 'border-beige-strong bg-sheet'
                    }`}
                  >
                    {checked && <Check className="h-3 w-3" strokeWidth={2.5} />}
                  </span>
                  <span>{flag.label}</span>
                </button>
              );
            })}
          </div>

          {/* Links & Commits */}
          <div className="grid gap-3 sm:grid-cols-3 rounded-xl border border-beige bg-paper/45 p-4">
            <label className="block">
              <span className="mb-1 flex items-center gap-1 text-[11px] text-ink-muted">
                GitHub Repo URL
                {project.githubUrl && (
                  <a href={project.githubUrl} target="_blank" rel="noreferrer" className="text-sage">
                    <ExternalLink className="h-3 w-3" />
                  </a>
                )}
              </span>
              <input
                type="url"
                value={project.githubUrl}
                onChange={(e) =>
                  onUpdateProject(def.id, (curr) => ({ ...curr, githubUrl: e.target.value }))
                }
                placeholder="https://github.com/..."
                className="w-full rounded-lg border border-beige bg-sheet px-3 py-1.5 text-xs text-ink focus:border-sage focus:outline-none"
              />
            </label>
            <label className="block">
              <span className="mb-1 flex items-center gap-1 text-[11px] text-ink-muted">
                Live Deployment URL
                {project.deploymentUrl && (
                  <a href={project.deploymentUrl} target="_blank" rel="noreferrer" className="text-sage">
                    <ExternalLink className="h-3 w-3" />
                  </a>
                )}
              </span>
              <input
                type="url"
                value={project.deploymentUrl}
                onChange={(e) =>
                  onUpdateProject(def.id, (curr) => ({ ...curr, deploymentUrl: e.target.value }))
                }
                placeholder="https://..."
                className="w-full rounded-lg border border-beige bg-sheet px-3 py-1.5 text-xs text-ink focus:border-sage focus:outline-none"
              />
            </label>
            <label className="block">
              <span className="mb-1 block text-[11px] text-ink-muted">GitHub Commits Recorded</span>
              <input
                type="number"
                min={0}
                value={project.commitsCount}
                onChange={(e) =>
                  onUpdateProject(def.id, (curr) => ({
                    ...curr,
                    commitsCount: Math.max(0, Number(e.target.value) || 0),
                  }))
                }
                className="w-full rounded-lg border border-beige bg-sheet px-3 py-1.5 font-mono text-xs text-ink focus:border-sage focus:outline-none"
              />
            </label>
          </div>

          {/* Deliverables, Features, Testing */}
          <div className="grid gap-4 lg:grid-cols-3">
            {sections.map((sec) => (
              <div key={sec.field} className="rounded-xl border border-beige bg-sheet p-4 flex flex-col">
                <div className="mb-2.5 flex items-center justify-between">
                  <h3 className="font-serif text-lg text-ink">{sec.title}</h3>
                  <span className="font-mono text-[11px] text-ink-muted">
                    {project[sec.field].filter((i) => i.completed).length}/{project[sec.field].length}
                  </span>
                </div>
                <ul className="space-y-2 flex-1">
                  {project[sec.field].map((item) => (
                    <li key={item.id} className="group flex items-start gap-2 text-xs">
                      <button
                        type="button"
                        onClick={() => toggleItem(sec.field, item.id)}
                        className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded border transition ${
                          item.completed
                            ? 'border-sage bg-sage text-white'
                            : 'border-beige-strong bg-sheet hover:border-sage'
                        }`}
                      >
                        {item.completed && <Check className="h-2.5 w-2.5" strokeWidth={3} />}
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleItem(sec.field, item.id)}
                        className={`flex-1 text-left leading-relaxed ${
                          item.completed ? 'text-ink-muted line-through' : 'text-ink'
                        }`}
                      >
                        {item.text}
                      </button>
                      <button
                        type="button"
                        onClick={() => removeItem(sec.field, item.id)}
                        className="opacity-0 text-ink-muted hover:text-terracotta group-hover:opacity-100"
                        aria-label="Remove item"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    </li>
                  ))}
                </ul>
                <div className="mt-3 flex gap-1.5 border-t border-beige/70 pt-3">
                  <input
                    type="text"
                    value={newItemText[sec.field]}
                    onChange={(e) =>
                      setNewItemText((prev) => ({ ...prev, [sec.field]: e.target.value }))
                    }
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        addItem(sec.field);
                      }
                    }}
                    placeholder={sec.placeholder}
                    className="min-w-0 flex-1 rounded-lg border border-beige bg-paper/60 px-2.5 py-1.5 text-xs focus:border-sage focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => addItem(sec.field)}
                    className="rounded-lg border border-beige bg-paper px-2 py-1.5 text-ink-soft hover:border-sage/40 hover:text-sage-dark"
                    aria-label={`Add ${sec.title}`}
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Bugs Log */}
          <div className="rounded-xl border border-beige bg-sheet p-4">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <h3 className="font-serif text-lg text-ink">
                Bugs &amp; Fixes ({project.bugs.filter((b) => b.status === 'open').length} open)
              </h3>
              <form onSubmit={addBug} className="flex gap-1.5 w-full sm:w-auto">
                <input
                  type="text"
                  value={newBugTitle}
                  onChange={(e) => setNewBugTitle(e.target.value)}
                  placeholder="Log a bug to squash..."
                  className="min-w-0 flex-1 sm:w-64 rounded-lg border border-beige bg-paper/60 px-3 py-1.5 text-xs focus:border-sage focus:outline-none"
                />
                <button
                  type="submit"
                  className="rounded-lg bg-sage px-3 py-1.5 text-xs font-medium text-white hover:bg-sage-dark"
                >
                  Log
                </button>
              </form>
            </div>
            {project.bugs.length === 0 ? (
              <p className="text-xs text-ink-muted">No bugs logged yet — nice and tidy.</p>
            ) : (
              <ul className="space-y-1.5">
                {project.bugs.map((bug) => (
                  <li
                    key={bug.id}
                    className="flex items-center justify-between gap-2 rounded-lg border border-beige/70 bg-paper/45 px-3 py-2 text-xs"
                  >
                    <button
                      type="button"
                      onClick={() => toggleBug(bug.id)}
                      className="flex items-center gap-2 text-left"
                    >
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-medium ${
                          bug.status === 'fixed'
                            ? 'bg-sage-soft text-sage-dark'
                            : 'bg-terracotta-soft text-terracotta'
                        }`}
                      >
                        {bug.status === 'fixed' ? 'Fixed' : 'Open'}
                      </span>
                      <span className={bug.status === 'fixed' ? 'line-through text-ink-muted' : 'text-ink'}>
                        {bug.title}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => removeBug(bug.id)}
                      className="text-ink-muted hover:text-terracotta"
                      aria-label="Delete bug"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Weekly Milestones & Final Completion Criteria */}
          <div className="grid gap-4 md:grid-cols-2">
            <div className="rounded-xl border border-beige bg-sheet p-4">
              <h3 className="font-serif text-lg text-ink">Weekly Milestones</h3>
              <ul className="mt-2.5 space-y-2 text-xs">
                {weekGoals.map((wg) => (
                  <li key={wg.weekNumber} className="border-b border-beige/60 pb-2 last:border-0 last:pb-0">
                    <div className="font-mono text-[10px] text-sage-dark">
                      Week {wg.weekNumber} · {wg.dateRangeLabel}
                    </div>
                    <div className="font-medium text-ink">{wg.deliverable}</div>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-xl border border-sage/30 bg-sage-soft/45 p-4">
              <h3 className="font-serif text-lg text-ink">Final Completion Criteria</h3>
              <ul className="mt-2.5 space-y-1.5 text-xs text-ink-soft">
                <li>{project.readmeDone ? '✓' : '○'} Polished README with setup &amp; architecture diagram</li>
                <li>{project.screenshotsDone ? '✓' : '○'} Working demo screenshots / short walkthrough</li>
                <li>{project.deployedDone ? '✓' : '○'} Published Release or live deployment URL</li>
                <li>{project.tests.every((t) => t.completed) && project.tests.length > 0 ? '✓' : '○'} All testing requirements verified</li>
                <li>{project.bugs.filter((b) => b.status === 'open').length === 0 ? '✓' : '○'} Zero open blocking bugs</li>
                <li>{project.commitsCount >= 5 ? '✓' : '○'} Meaningful GitHub commit history ({project.commitsCount} logged)</li>
              </ul>
            </div>
          </div>

          {/* Daily Development Tasks & GitHub Milestones (from 132-Day Curriculum) */}
          <div className="rounded-xl border border-beige bg-sheet p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="font-serif text-lg text-ink">
                  Daily Development Tasks &amp; GitHub Milestones
                </h3>
                <p className="text-xs text-ink-muted">
                  Month {def.monthIndex} schedule ({completedDailyProjectTasks}/{monthPlans.length} build tasks · {completedGithubMilestones}/{monthPlans.length} GitHub milestones done).
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowDailyPlan((v) => !v)}
                className="rounded-lg border border-beige bg-paper px-3 py-1 text-xs text-ink-soft hover:border-sage/40 hover:text-sage-dark"
              >
                {showDailyPlan ? 'Collapse' : 'Show all days'}
              </button>
            </div>

            {showDailyPlan && (
              <div className="mt-3 max-h-80 space-y-2 overflow-y-auto pr-1">
                {monthPlans.map((mp) => {
                  const projDone = Boolean(state.completedTasks[`${mp.date}:project`]);
                  const ghDone = Boolean(state.completedTasks[`${mp.date}:github`]);
                  return (
                    <button
                      key={mp.date}
                      type="button"
                      onClick={() => {
                        onSelectDate(mp.date);
                        onNavigateTab('journal');
                      }}
                      className={`flex w-full items-start justify-between gap-3 rounded-lg border px-3 py-2.5 text-left text-xs transition hover:border-sage/45 ${
                        projDone && ghDone
                          ? 'border-sage/30 bg-sage-soft/40'
                          : 'border-beige/80 bg-paper/45'
                      }`}
                    >
                      <div className="min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-2 font-mono text-[10px]">
                          <span className="font-semibold text-sage-dark">
                            Day {mp.dayNumber} · {formatShortDate(mp.date)}
                          </span>
                          <span className={projDone ? 'text-sage-dark' : 'text-ink-muted'}>
                            [{projDone ? '✓ Build' : 'Build'}]
                          </span>
                          <span className={ghDone ? 'text-sage-dark' : 'text-ink-muted'}>
                            [{ghDone ? '✓ GitHub' : 'GitHub'}]
                          </span>
                        </div>
                        <p className="text-ink leading-snug">{mp.projectAssignment}</p>
                        <p className="flex items-center gap-1 text-[11px] text-ink-muted">
                          <GitCommitHorizontal className="h-3 w-3 shrink-0" />
                          <span>{mp.githubTask}</span>
                        </p>
                      </div>
                      <ArrowRight className="mt-1 h-3.5 w-3.5 shrink-0 text-ink-muted" />
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Architecture & Commit Notes */}
          <div>
            <label className="mb-1.5 block font-mono text-[11px] uppercase tracking-wider text-ink-muted">
              Architecture notes &amp; recent commit summary
            </label>
            <textarea
              rows={3}
              value={project.notes}
              onChange={(e) =>
                onUpdateProject(def.id, (curr) => ({ ...curr, notes: e.target.value }))
              }
              placeholder="Write key design decisions, trade-offs, or next sprint notes..."
              className="w-full rounded-xl border border-beige bg-paper/55 px-4 py-2.5 text-sm text-ink placeholder:text-ink-muted focus:border-sage focus:outline-none"
            />
          </div>
        </div>
      </section>
    </div>
  );
}
