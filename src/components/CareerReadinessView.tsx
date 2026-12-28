import { useState } from 'react';
import { Briefcase, Check, ExternalLink, Plus, Trash2 } from 'lucide-react';
import {
  computeReadinessBenchmarks,
  CS_INTERVIEW_PACK,
  DSA_ROADMAP_13,
  FINAL_MONTH_JOB_PREP_ITEMS,
  REALISTIC_SCOPE_MAP,
  SYSTEM_DESIGN_DIAGRAM,
  SYSTEM_DESIGN_STEPS,
} from '../data/careerReadiness';
import { JobApplication, JournalState, NavTab } from '../types/journal';

interface CareerReadinessViewProps {
  activeDate: string;
  state: JournalState;
  onAddJob: (app: Omit<JobApplication, 'id'>) => void;
  onUpdateJob: (id: string, patch: Partial<JobApplication>) => void;
  onDeleteJob: (id: string) => void;
  onToggleCheck: (key: string) => void;
  onNavigateTab: (tab: NavTab) => void;
}

type SubTab = 'benchmarks' | 'dsa' | 'cs' | 'jobs';

export function CareerReadinessView({
  activeDate,
  state,
  onAddJob,
  onUpdateJob,
  onDeleteJob,
  onToggleCheck,
  onNavigateTab,
}: CareerReadinessViewProps) {
  const [tab, setTab] = useState<SubTab>('benchmarks');
  const [company, setCompany] = useState('');
  const [role, setRole] = useState('Python Backend Engineer / SDE');
  const [link, setLink] = useState('');
  const [notes, setNotes] = useState('');
  const [csFilter, setCsFilter] = useState<'ALL' | 'DBMS' | 'OS' | 'Networks' | 'OOP'>('ALL');

  const benchmarks = computeReadinessBenchmarks(state);
  const jobApps = state.jobApplications ?? [];
  const checklist = state.careerChecklist ?? {};
  const checklistDone = FINAL_MONTH_JOB_PREP_ITEMS.filter((i) => checklist[i.id]).length;

  const dsaCounts = (keywords: string[]) => {
    const matching = state.dsaProblems.filter((p) => {
      const hay = `${p.topic} ${p.title}`.toLowerCase();
      return keywords.some((kw) => hay.includes(kw));
    });
    return {
      solved: matching.filter((p) => p.status === 'Solved').length,
      attempted: matching.filter((p) => p.status === 'Attempted').length,
      revision: matching.filter((p) => p.status === 'Needs Revision').length,
    };
  };

  const handleAddJob = (e: React.FormEvent) => {
    e.preventDefault();
    if (!company.trim()) return;
    onAddJob({
      company: company.trim(),
      role: role.trim() || 'Software Engineer',
      dateApplied: activeDate,
      status: 'Applied',
      link: link.trim() || undefined,
      notes: notes.trim() || undefined,
    });
    setCompany('');
    setLink('');
    setNotes('');
  };

  const filteredCS =
    csFilter === 'ALL'
      ? CS_INTERVIEW_PACK
      : CS_INTERVIEW_PACK.filter((q) => q.subject === csFilter);

  return (
    <div className="space-y-5 animate-page-fade">
      <section className="journal-sheet min-w-0 rounded-2xl px-4 py-6 sm:px-8">
        <header className="border-b border-beige pb-5">
          <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-sage-dark">
            Product-Company Job Readiness · May 15, 2027
          </p>
          <h1 className="mt-1 font-hand text-4xl font-bold text-[#3d352e] sm:text-5xl">
            Career Readiness &amp; Interview Prep
          </h1>
          <p className="mt-1.5 text-sm leading-relaxed text-ink-soft">
            Honest, measurable progress built strictly from your saved work. Focus on demonstrable skills — never claim unmastered topics as advanced.
          </p>
        </header>

        {/* Tabs */}
        <div className="mt-5 flex flex-wrap gap-2 border-b border-beige/70 pb-3">
          {[
            { id: 'benchmarks' as const, label: 'Readiness & Scope' },
            { id: 'dsa' as const, label: 'DSA Roadmap (13 Topics)' },
            { id: 'cs' as const, label: 'CS Core & System Design' },
            { id: 'jobs' as const, label: `Job Prep & Tracker (${jobApps.length})` },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition ${
                tab === t.id
                  ? 'border-sage bg-sage text-white'
                  : 'border-beige bg-paper text-ink-soft hover:border-sage/50'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* TAB 1: Benchmarks + Honest Depth vs Foundation Scope */}
        {tab === 'benchmarks' && (
          <div className="mt-5 space-y-6">
            <div className="space-y-3">
              <h2 className="font-serif text-xl text-ink">
                10 Measurable Outcomes (May 15, 2027)
              </h2>
              <div className="grid gap-3 md:grid-cols-2">
                {benchmarks.map((b) => (
                  <div
                    key={b.id}
                    className="min-w-0 rounded-xl border border-beige bg-paper/55 p-3.5 space-y-1.5"
                  >
                    <div className="flex items-start justify-between gap-2 text-sm">
                      <span className="font-medium text-ink">{b.label}</span>
                      <span className="shrink-0 font-mono text-xs font-semibold text-sage-dark">
                        {b.percent}%
                      </span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-beige/75">
                      <div
                        className="h-full rounded-full bg-sage transition-all duration-300"
                        style={{ width: `${b.percent}%` }}
                      />
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-1 text-[11.5px] text-ink-muted">
                      <span>{b.currentText}</span>
                      <span className="font-medium text-ink-soft">{b.honestStatus}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-3">
              <h2 className="font-serif text-xl text-ink">
                Realistic 132-Day Depth Map (Deep vs. Foundation)
              </h2>
              <p className="text-sm text-ink-soft">
                Inside 5h 10m/day, trying to call every topic “advanced” leads to shallow cramming. Here is what deserves deep mastery vs. honest foundation level:
              </p>
              <div className="grid gap-3 lg:grid-cols-3">
                {REALISTIC_SCOPE_MAP.map((tier) => (
                  <div
                    key={tier.tier}
                    className={`min-w-0 rounded-xl border p-4 space-y-2 ${tier.accentClass}`}
                  >
                    <h3 className="font-serif text-lg font-semibold text-ink">{tier.tier}</h3>
                    <p className="text-xs leading-relaxed text-ink-soft">{tier.honestyNote}</p>
                    <ul className="list-disc space-y-1 pl-4 text-xs leading-relaxed text-ink">
                      {tier.skills.map((s) => (
                        <li key={s}>{s}</li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: 13-Topic Structured DSA Roadmap */}
        {tab === 'dsa' && (
          <div className="mt-5 space-y-4">
            <div className="flex flex-wrap items-end justify-between gap-2">
              <div>
                <h2 className="font-serif text-xl text-ink">
                  Structured DSA Roadmap (Target: 100–150 Understood Problems)
                </h2>
                <p className="text-xs text-ink-soft">
                  Counts pull live from your DSA Tracker. Quality &amp; cold re-solves beat copying 500 solutions.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigateTab('dsa')}
                className="rounded-full border border-sage/35 bg-sage-soft px-3.5 py-1.5 text-xs font-medium text-sage-dark hover:bg-sage hover:text-white"
              >
                Open DSA Tracker →
              </button>
            </div>

            <div className="divide-y divide-beige rounded-xl border border-beige bg-sheet">
              {DSA_ROADMAP_13.map((row, idx) => {
                const counts = dsaCounts(row.matchKeywords);
                return (
                  <div
                    key={row.topic}
                    className="grid gap-2 px-4 py-3 sm:grid-cols-[1.5fr_auto_auto] sm:items-center"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-ink">
                        {idx + 1}. {row.topic}
                      </p>
                      <p className="break-words text-xs text-ink-soft">{row.conceptCue}</p>
                    </div>
                    <span className="w-fit rounded-full border border-beige bg-paper px-2.5 py-0.5 text-[11px] font-medium text-ink-soft">
                      {row.depth} · Target {row.targetProblems}
                    </span>
                    <span className="font-mono text-xs text-sage-dark">
                      {counts.solved} solved · {counts.revision} rev
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB 3: CS Fundamentals + System Design */}
        {tab === 'cs' && (
          <div className="mt-5 space-y-6">
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-serif text-xl text-ink">
                  CS Fundamentals Interview Pack
                </h2>
                <div className="flex flex-wrap gap-1.5">
                  {(['ALL', 'DBMS', 'OS', 'Networks', 'OOP'] as const).map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setCsFilter(cat)}
                      className={`rounded-full border px-2.5 py-1 text-[11px] font-medium ${
                        csFilter === cat
                          ? 'border-sage bg-sage text-white'
                          : 'border-beige bg-paper text-ink-soft'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid gap-3 md:grid-cols-2">
                {filteredCS.map((card) => (
                  <div
                    key={card.question}
                    className="min-w-0 rounded-xl border border-beige bg-paper/55 p-4 space-y-1.5"
                  >
                    <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-sage-dark">
                      {card.subject}
                    </span>
                    <h3 className="text-sm font-semibold text-ink">{card.question}</h3>
                    <p className="text-xs leading-relaxed text-ink-soft">{card.answer}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-3 rounded-xl border border-[#c5d7e3] bg-pastel-blue/45 p-4 sm:p-5">
              <h2 className="font-serif text-xl text-pastel-blue-ink">
                System Design Foundations (Scalable Backend &amp; URL Shortener)
              </h2>
              <pre className="whitespace-pre-wrap break-words rounded-lg border border-beige bg-[#2a2722] p-4 font-mono text-xs leading-relaxed text-[#f5efe4]">
                {SYSTEM_DESIGN_DIAGRAM}
              </pre>
              <ul className="space-y-1.5 text-sm text-ink-soft">
                {SYSTEM_DESIGN_STEPS.map((s) => (
                  <li key={s} className="break-words">{s}</li>
                ))}
              </ul>
            </div>
          </div>
        )}

        {/* TAB 4: Final Month Job Prep Checklist & Job Application Tracker */}
        {tab === 'jobs' && (
          <div className="mt-5 space-y-6">
            <div className="space-y-3">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 className="font-serif text-xl text-ink">
                  Final-Month Job Preparation Checklist
                </h2>
                <span className="font-mono text-xs text-sage-dark">
                  {checklistDone} / {FINAL_MONTH_JOB_PREP_ITEMS.length} complete
                </span>
              </div>
              <div className="divide-y divide-beige rounded-xl border border-beige bg-sheet">
                {FINAL_MONTH_JOB_PREP_ITEMS.map((item) => {
                  const done = Boolean(checklist[item.id]);
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => onToggleCheck(item.id)}
                      className="flex w-full items-start gap-3 px-4 py-3 text-left transition hover:bg-paper/60"
                    >
                      <span
                        className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded border ${
                          done ? 'border-sage bg-sage text-white' : 'border-beige-strong bg-white'
                        }`}
                      >
                        {done && <Check className="h-3.5 w-3.5" strokeWidth={2.7} />}
                      </span>
                      <span className="min-w-0 flex-1 text-sm">
                        <span className={done ? 'line-through text-ink-muted' : 'text-ink'}>
                          {item.label}
                        </span>
                        <span className="ml-2 font-mono text-[10px] uppercase text-ink-muted">
                          {item.category}
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-3">
              <h2 className="flex items-center gap-2 font-serif text-xl text-ink">
                <Briefcase className="h-5 w-5 text-sage" />
                <span>Job Application Tracker</span>
              </h2>

              <form onSubmit={handleAddJob} className="grid gap-2.5 rounded-xl border border-beige bg-paper/60 p-4 sm:grid-cols-2">
                <input
                  type="text"
                  required
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  placeholder="Company name"
                  className="rounded-lg border border-beige bg-sheet px-3 py-2 text-sm text-ink focus:border-sage focus:outline-none"
                />
                <input
                  type="text"
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  placeholder="Role title"
                  className="rounded-lg border border-beige bg-sheet px-3 py-2 text-sm text-ink focus:border-sage focus:outline-none"
                />
                <input
                  type="url"
                  value={link}
                  onChange={(e) => setLink(e.target.value)}
                  placeholder="Job post link (optional)"
                  className="rounded-lg border border-beige bg-sheet px-3 py-2 text-sm text-ink focus:border-sage focus:outline-none"
                />
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Referral / notes (optional)"
                  className="rounded-lg border border-beige bg-sheet px-3 py-2 text-sm text-ink focus:border-sage focus:outline-none"
                />
                <button
                  type="submit"
                  className="inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-lg bg-sage px-4 py-2 text-sm font-medium text-white hover:bg-sage-dark sm:col-span-2 sm:w-fit"
                >
                  <Plus className="h-4 w-4" />
                  <span>Add Application</span>
                </button>
              </form>

              {jobApps.length === 0 ? (
                <p className="rounded-xl border border-dashed border-beige-strong py-7 text-center text-xs text-ink-muted">
                  No applications logged yet. Keep building your projects &amp; DSA first — add real applications here when ready.
                </p>
              ) : (
                <div className="divide-y divide-beige rounded-xl border border-beige bg-sheet">
                  {jobApps.map((app) => (
                    <div
                      key={app.id}
                      className="flex flex-col gap-2 px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-semibold text-sm text-ink">{app.company}</span>
                          <span className="text-xs text-ink-soft">{app.role}</span>
                          {app.link && (
                            <a
                              href={app.link}
                              target="_blank"
                              rel="noreferrer"
                              className="text-sage-dark hover:text-sage"
                              aria-label={`Open job posting for ${app.company}`}
                            >
                              <ExternalLink className="h-3.5 w-3.5" />
                            </a>
                          )}
                        </div>
                        <p className="text-[11px] text-ink-muted">
                          Applied {app.dateApplied}{app.notes ? ` · ${app.notes}` : ''}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <select
                          value={app.status}
                          onChange={(e) =>
                            onUpdateJob(app.id, {
                              status: e.target.value as JobApplication['status'],
                            })
                          }
                          aria-label={`Status for ${app.company}`}
                          className="rounded-full border border-beige bg-paper px-2.5 py-1 text-xs font-medium text-ink"
                        >
                          <option value="Applied">Applied</option>
                          <option value="OA">OA</option>
                          <option value="Interview">Interview</option>
                          <option value="Offer">Offer</option>
                          <option value="Rejected">Rejected</option>
                        </select>
                        <button
                          type="button"
                          onClick={() => onDeleteJob(app.id)}
                          aria-label={`Delete ${app.company} application`}
                          className="rounded p-1 text-ink-muted hover:text-terracotta"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
