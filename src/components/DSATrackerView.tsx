import { useMemo, useState } from 'react';
import { ExternalLink, Plus, RotateCw, Search, Trash2 } from 'lucide-react';
import { DSA_TOPICS } from '../data/curriculum';
import { getDSASummary } from '../lib/analytics';
import { DSADifficulty, DSAProblem, DSAStatus, JournalState } from '../types/journal';

interface DSATrackerViewProps {
  activeDate: string;
  state: JournalState;
  onAdd: (problem: Omit<DSAProblem, 'id'>) => void;
  onUpdate: (id: string, patch: Partial<DSAProblem>) => void;
  onDelete: (id: string) => void;
}

const STATUS_BADGE: Record<DSAStatus, string> = {
  Solved: 'bg-sage-soft text-sage-dark border-sage/30',
  Attempted: 'bg-paper-deep text-ink-soft border-beige-strong',
  'Needs Revision': 'bg-terracotta-soft text-terracotta border-terracotta/30',
};

const DIFF_BADGE: Record<DSADifficulty, string> = {
  Easy: 'text-sage-dark',
  Medium: 'text-[#8C6B4F]',
  Hard: 'text-terracotta',
};

export function DSATrackerView({
  activeDate,
  state,
  onAdd,
  onUpdate,
  onDelete,
}: DSATrackerViewProps) {
  const summary = getDSASummary(state);

  const [title, setTitle] = useState('');
  const [topic, setTopic] = useState(DSA_TOPICS[1]);
  const [difficulty, setDifficulty] = useState<DSADifficulty>('Easy');
  const [status, setStatus] = useState<DSAStatus>('Solved');
  const [link, setLink] = useState('');
  const [mistakes, setMistakes] = useState('');

  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState<'ALL' | DSAStatus>('ALL');
  const [filterTopic, setFilterTopic] = useState<string>('ALL');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = title.trim();
    if (!clean) return;
    onAdd({
      title: clean,
      topic,
      difficulty,
      status,
      date: activeDate,
      link: link.trim() || undefined,
      mistakes: mistakes.trim(),
      revisions: 0,
    });
    setTitle('');
    setLink('');
    setMistakes('');
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return state.dsaProblems.filter((p) => {
      if (filterStatus !== 'ALL' && p.status !== filterStatus) return false;
      if (filterTopic !== 'ALL' && p.topic !== filterTopic) return false;
      if (q && !`${p.title} ${p.topic} ${p.mistakes}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [state.dsaProblems, search, filterStatus, filterTopic]);

  return (
    <div className="space-y-5 animate-page-fade">
      <section className="journal-sheet min-w-0 rounded-2xl px-4 py-5 sm:px-8 sm:py-6">
        <header className="border-b border-beige pb-5">
          <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-sage">
            Problem Solving Log
          </p>
          <h1 className="mt-1 font-serif text-3xl text-ink">DSA Tracker</h1>
          <p className="mt-1 text-sm text-ink-soft">
            Log every real problem you attempt, capture mistakes honestly, and schedule active revisions.
          </p>
        </header>

        {/* Honest Summary Strip */}
        <div className="mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          {[
            { label: 'Solved', value: summary.solved, sub: `E:${summary.byDifficulty.Easy} · M:${summary.byDifficulty.Medium} · H:${summary.byDifficulty.Hard}` },
            { label: 'Attempted', value: summary.attempted, sub: 'In progress' },
            { label: 'Needs Revision', value: summary.needsRevision, sub: 'Flagged for recall' },
            { label: 'Total Logged', value: summary.totalLogged, sub: 'Saved entries' },
          ].map((item) => (
            <div key={item.label} className="rounded-xl border border-beige bg-paper/60 px-3.5 py-3">
              <div className="text-[11px] text-ink-muted">{item.label}</div>
              <div className="mt-1 font-mono text-2xl font-medium text-ink">{item.value}</div>
              <div className="mt-0.5 font-mono text-[10px] text-ink-muted">{item.sub}</div>
            </div>
          ))}
        </div>

        {/* Log New Problem Form */}
        <form onSubmit={handleSubmit} className="mt-6 rounded-xl border border-beige bg-paper/55 p-4 space-y-3">
          <h2 className="font-serif text-lg text-ink">Log a problem</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Problem name (e.g., Two Sum)"
              className="rounded-lg border border-beige bg-sheet px-3 py-2 text-sm text-ink placeholder:text-ink-muted focus:border-sage focus:outline-none"
              required
            />
            <input
              type="url"
              value={link}
              onChange={(e) => setLink(e.target.value)}
              placeholder="Optional problem link (LeetCode, etc.)"
              className="rounded-lg border border-beige bg-sheet px-3 py-2 text-sm text-ink placeholder:text-ink-muted focus:border-sage focus:outline-none"
            />
          </div>
          <div className="grid gap-2.5 sm:grid-cols-3">
            <select
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              className="rounded-lg border border-beige bg-sheet px-3 py-2 text-xs text-ink focus:border-sage focus:outline-none"
            >
              {DSA_TOPICS.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
            <select
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value as DSADifficulty)}
              className="rounded-lg border border-beige bg-sheet px-3 py-2 text-xs text-ink focus:border-sage focus:outline-none"
            >
              <option value="Easy">Easy</option>
              <option value="Medium">Medium</option>
              <option value="Hard">Hard</option>
            </select>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as DSAStatus)}
              className="rounded-lg border border-beige bg-sheet px-3 py-2 text-xs text-ink focus:border-sage focus:outline-none"
            >
              <option value="Solved">Solved</option>
              <option value="Attempted">Attempted</option>
              <option value="Needs Revision">Needs Revision</option>
            </select>
          </div>
          <textarea
            rows={2}
            value={mistakes}
            onChange={(e) => setMistakes(e.target.value)}
            placeholder="Mistake, key intuition, or edge case to remember..."
            className="w-full rounded-lg border border-beige bg-sheet px-3 py-2 text-xs text-ink placeholder:text-ink-muted focus:border-sage focus:outline-none"
          />
          <div className="flex justify-end">
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-lg bg-sage px-4 py-2 text-xs font-medium text-white transition hover:bg-sage-dark"
            >
              <Plus className="h-3.5 w-3.5" />
              Save problem
            </button>
          </div>
        </form>

        {/* Filters */}
        <div className="mt-6 flex flex-wrap items-center gap-2">
          <div className="relative w-full min-w-0 sm:w-auto sm:flex-1">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-3.5 w-3.5 text-ink-muted" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search problems or mistakes..."
              className="w-full rounded-lg border border-beige bg-sheet pl-8 pr-3 py-2 text-xs text-ink placeholder:text-ink-muted focus:border-sage focus:outline-none"
            />
          </div>
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value as 'ALL' | DSAStatus)}
            className="rounded-lg border border-beige bg-sheet px-3 py-2 text-xs text-ink focus:border-sage focus:outline-none"
          >
            <option value="ALL">All statuses</option>
            <option value="Solved">Solved</option>
            <option value="Attempted">Attempted</option>
            <option value="Needs Revision">Needs Revision</option>
          </select>
          <select
            value={filterTopic}
            onChange={(e) => setFilterTopic(e.target.value)}
            className="rounded-lg border border-beige bg-sheet px-3 py-2 text-xs text-ink focus:border-sage focus:outline-none"
          >
            <option value="ALL">All topics</option>
            {DSA_TOPICS.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>

        {/* Logged Problems List */}
        <div className="mt-4 space-y-2.5">
          {filtered.length === 0 ? (
            <div className="rounded-xl border border-dashed border-beige-strong bg-paper/40 px-5 py-10 text-center">
              <p className="font-serif text-lg text-ink-soft">No problems logged here yet.</p>
              <p className="mt-1 text-xs text-ink-muted">
                Start with one honest entry above — every pattern adds up over 132 days.
              </p>
            </div>
          ) : (
            filtered.map((p) => (
              <div
                key={p.id}
                className="rounded-xl border border-beige bg-sheet p-4 transition hover:border-beige-strong"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-serif text-lg text-ink">{p.title}</span>
                      {p.link && (
                        <a
                          href={p.link}
                          target="_blank"
                          rel="noreferrer"
                          className="text-ink-muted hover:text-sage"
                          title="Open problem link"
                        >
                          <ExternalLink className="h-3.5 w-3.5" />
                        </a>
                      )}
                    </div>
                    <div className="mt-1 flex flex-wrap items-center gap-2 text-[11px]">
                      <span className="rounded-full bg-paper-deep px-2 py-0.5 text-ink-soft">
                        {p.topic}
                      </span>
                      <span className={`font-mono font-medium ${DIFF_BADGE[p.difficulty]}`}>
                        {p.difficulty}
                      </span>
                      <span className="font-mono text-ink-muted">{p.date}</span>
                      <span className="font-mono text-ink-muted">
                        · {p.revisions} rev{p.revisions === 1 ? '' : 's'}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <select
                      value={p.status}
                      onChange={(e) => onUpdate(p.id, { status: e.target.value as DSAStatus })}
                      className={`rounded-full border px-2.5 py-1 text-[11px] font-medium focus:outline-none ${STATUS_BADGE[p.status]}`}
                    >
                      <option value="Solved">Solved</option>
                      <option value="Attempted">Attempted</option>
                      <option value="Needs Revision">Needs Revision</option>
                    </select>
                    <button
                      type="button"
                      onClick={() =>
                        onUpdate(p.id, {
                          revisions: p.revisions + 1,
                          lastRevisedAt: activeDate,
                        })
                      }
                      className="inline-flex items-center gap-1 rounded-lg border border-beige bg-paper px-2 py-1 text-[11px] text-ink-soft transition hover:border-sage/40 hover:text-sage-dark"
                      title="Mark revised today"
                    >
                      <RotateCw className="h-3 w-3" />
                      <span>+1</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onDelete(p.id)}
                      className="rounded-lg p-1.5 text-ink-muted transition hover:bg-terracotta-soft hover:text-terracotta"
                      aria-label="Delete problem"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                <textarea
                  rows={2}
                  value={p.mistakes}
                  onChange={(e) => onUpdate(p.id, { mistakes: e.target.value })}
                  placeholder="Notes on mistakes, complexity, or pattern trigger..."
                  className="mt-3 w-full rounded-lg border border-beige/70 bg-paper/55 px-3 py-1.5 text-xs text-ink-soft placeholder:text-ink-muted focus:border-sage focus:outline-none"
                />
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
}
