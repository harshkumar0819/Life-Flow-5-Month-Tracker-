import { useState } from 'react';
import { Check, ClipboardCheck, ExternalLink, Trash2 } from 'lucide-react';
import { getDayPlan, WEEK_GOALS } from '../data/curriculum';
import { formatShortDate } from '../data/dates';
import { MONTHLY_ASSESSMENTS, PRACTICE_PLATFORMS } from '../data/practice';
import { AssessmentRecord, JournalState, NavTab } from '../types/journal';

interface PracticeTestsViewProps {
  activeDate: string;
  state: JournalState;
  onSaveAssessment: (record: AssessmentRecord) => void;
  onDeleteAssessment: (id: string) => void;
  onSelectDate: (date: string) => void;
  onNavigateTab: (tab: NavTab) => void;
}

export function PracticeTestsView({
  activeDate,
  state,
  onSaveAssessment,
  onDeleteAssessment,
  onSelectDate,
  onNavigateTab,
}: PracticeTestsViewProps) {
  const [tab, setTab] = useState<'daily' | 'weekly' | 'monthly' | 'platforms' | 'history'>('daily');
  const plan = getDayPlan(activeDate);
  const assessments = state.assessments ?? {};

  const dailyKey = `daily:${activeDate}`;
  const [dailyChecks, setDailyChecks] = useState<Record<number, boolean>>({});
  const [dailyScore, setDailyScore] = useState<number>(assessments[dailyKey]?.score ?? 0);
  const [weeklyDraftScore, setWeeklyDraftScore] = useState<Record<number, number>>({});
  const [monthlyDraftScore, setMonthlyDraftScore] = useState<Record<number, number>>({});
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  const flashNotice = (msg: string) => {
    setSavedNotice(msg);
    window.setTimeout(() => setSavedNotice(null), 2200);
  };

  const historyList = Object.values(assessments).sort((a, b) =>
    b.completedAt.localeCompare(a.completedAt)
  );
  const avgScore =
    historyList.length === 0
      ? 0
      : Math.round(historyList.reduce((s, r) => s + r.score, 0) / historyList.length);

  const handleSaveDailyQuiz = () => {
    const totalQ = plan.revisionQuestions.length;
    const answeredCount = plan.revisionQuestions.filter((_, i) => dailyChecks[i]).length;
    const computed = totalQ === 0 ? dailyScore : Math.round((answeredCount / totalQ) * 100);
    const finalScore = dailyScore > 0 ? dailyScore : computed;

    onSaveAssessment({
      id: dailyKey,
      kind: 'daily',
      label: `Day ${plan.dayNumber} Quiz · ${formatShortDate(activeDate)}`,
      score: Math.min(100, Math.max(0, finalScore)),
      notes: `${answeredCount}/${totalQ} questions answered aloud`,
      completedAt: new Date().toISOString(),
    });
    flashNotice(`Saved Day ${plan.dayNumber} quiz score (${finalScore}%).`);
  };

  return (
    <div className="space-y-5 animate-page-fade">
      <section className="journal-sheet min-w-0 rounded-xl px-4 py-5 sm:px-8 sm:py-6">
        <header className="border-b border-beige pb-5">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-sage-dark">
                Active Recall &amp; Proof of Skill
              </p>
              <h1 className="mt-1 font-serif text-3xl text-ink">Practice &amp; Tests</h1>
              <p className="mt-1 text-sm text-ink-soft">
                Daily quizzes, weekly revision tests, monthly practical assessments, and free practice platforms.
              </p>
            </div>
            <div className="rounded-lg border border-beige bg-paper/75 px-3.5 py-2 text-right">
              <div className="font-mono text-lg font-medium text-ink">
                {historyList.length} saved
              </div>
              <div className="text-[11px] text-ink-muted">
                {historyList.length > 0 ? `Avg score: ${avgScore}%` : 'No fake scores'}
              </div>
            </div>
          </div>
        </header>

        {/* Sub-navigation */}
        <div className="mt-5 flex flex-wrap gap-1.5 border-b border-beige/70 pb-3">
          {[
            { id: 'daily' as const, label: `Day ${plan.dayNumber} Quiz` },
            { id: 'weekly' as const, label: 'Weekly Tests (19)' },
            { id: 'monthly' as const, label: 'Monthly Practicals (5)' },
            { id: 'platforms' as const, label: 'Where to Practice' },
            { id: 'history' as const, label: `Score History (${historyList.length})` },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`rounded-full border px-3 py-1.5 text-xs font-medium transition ${
                tab === item.id
                  ? 'border-sage bg-sage text-white'
                  : 'border-beige bg-paper text-ink-soft hover:border-sage/40 hover:text-ink'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {savedNotice && (
          <div className="mt-4 rounded-lg border border-sage/35 bg-sage-soft px-3.5 py-2 text-xs text-sage-dark">
            {savedNotice}
          </div>
        )}

        {/* Daily Self-Assessment */}
        {tab === 'daily' && (
          <div className="mt-5 space-y-5">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <div>
                <h2 className="font-serif text-xl text-ink">
                  Day {plan.dayNumber} Self-Assessment · {plan.theme}
                </h2>
                <p className="text-xs text-ink-muted">
                  Answer each question aloud in plain English before marking it checked.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  onSelectDate(activeDate);
                  onNavigateTab('journal');
                }}
                className="text-xs text-sage-dark underline underline-offset-4"
              >
                Open Page {plan.dayNumber}
              </button>
            </div>

            <div className="divide-y divide-beige/80 rounded-lg border border-beige bg-paper/45">
              {plan.revisionQuestions.map((q, idx) => {
                const checked = Boolean(dailyChecks[idx]);
                return (
                  <button
                    key={q}
                    type="button"
                    onClick={() =>
                      setDailyChecks((prev) => ({ ...prev, [idx]: !prev[idx] }))
                    }
                    className="flex w-full items-start gap-3 px-4 py-3 text-left transition hover:bg-sheet"
                  >
                    <span
                      className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded border ${
                        checked
                          ? 'border-sage bg-sage text-white'
                          : 'border-beige-strong bg-sheet'
                      }`}
                    >
                      {checked && <Check className="h-3 w-3" strokeWidth={2.6} />}
                    </span>
                    <span className="text-sm leading-relaxed text-ink">{q}</span>
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-beige bg-sheet p-4">
              <div className="flex flex-wrap items-center gap-2 text-xs text-ink-soft">
                <ClipboardCheck className="h-4 w-4 text-sage" />
                <span>Self-score override (optional):</span>
                <input
                  type="number"
                  min={0}
                  max={100}
                  value={dailyScore}
                  onChange={(e) => setDailyScore(Number(e.target.value))}
                  className="w-16 rounded border border-beige bg-paper px-2 py-1 font-mono text-xs text-ink"
                />
                <span>%</span>
              </div>
              <button
                type="button"
                onClick={handleSaveDailyQuiz}
                className="rounded-md bg-sage px-4 py-2 text-xs font-medium text-white hover:bg-sage-dark"
              >
                Save Daily Quiz Score
              </button>
            </div>
          </div>
        )}

        {/* Weekly Revision Tests */}
        {tab === 'weekly' && (
          <div className="mt-5 space-y-2.5">
            {WEEK_GOALS.map((wg) => {
              const id = `week:${wg.weekNumber}`;
              const saved = assessments[id];
              const scoreVal = weeklyDraftScore[wg.weekNumber] ?? saved?.score ?? 80;
              return (
                <div
                  key={wg.weekNumber}
                  className={`rounded-lg border p-4 ${
                    saved ? 'border-sage/40 bg-sage-soft/35' : 'border-beige bg-paper/45'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <div className="font-mono text-[11px] text-sage-dark">
                        Week {wg.weekNumber} · {wg.dateRangeLabel}
                      </div>
                      <h3 className="font-serif text-lg text-ink">{wg.title}</h3>
                      <p className="text-xs text-ink-soft">Test deliverable: {wg.deliverable}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        min={0}
                        max={100}
                        value={scoreVal}
                        onChange={(e) =>
                          setWeeklyDraftScore((prev) => ({
                            ...prev,
                            [wg.weekNumber]: Math.min(100, Math.max(0, Number(e.target.value) || 0)),
                          }))
                        }
                        aria-label={`Week ${wg.weekNumber} score`}
                        className="w-16 rounded border border-beige bg-sheet px-2 py-1 font-mono text-xs text-ink"
                      />
                      <span className="text-xs text-ink-muted">%</span>
                      <button
                        type="button"
                        onClick={() => {
                          onSaveAssessment({
                            id,
                            kind: 'weekly',
                            label: `Week ${wg.weekNumber} Test · ${wg.title}`,
                            score: scoreVal,
                            completedAt: new Date().toISOString(),
                          });
                          flashNotice(`Saved Week ${wg.weekNumber} test (${scoreVal}%).`);
                        }}
                        className="rounded border border-sage/40 bg-sheet px-3 py-1.5 text-xs font-medium text-sage-dark hover:bg-sage hover:text-white"
                      >
                        {saved ? 'Update' : 'Save'}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Monthly Practical Assessments */}
        {tab === 'monthly' && (
          <div className="mt-5 space-y-4">
            {MONTHLY_ASSESSMENTS.map((ma) => {
              const id = `month:${ma.monthIndex}`;
              const saved = assessments[id];
              const scoreVal = monthlyDraftScore[ma.monthIndex] ?? saved?.score ?? 85;
              return (
                <div
                  key={ma.monthIndex}
                  className={`rounded-lg border p-5 space-y-3 ${
                    saved ? 'border-sage/40 bg-sage-soft/35' : 'border-beige bg-paper/45'
                  }`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <span className="font-mono text-[11px] uppercase tracking-wider text-sage-dark">
                        Month {ma.monthIndex}
                      </span>
                      <h3 className="font-serif text-xl text-ink">{ma.title}</h3>
                    </div>
                    {saved && (
                      <span className="rounded-full bg-sage px-2.5 py-0.5 font-mono text-[11px] text-white">
                        {saved.score}%
                      </span>
                    )}
                  </div>
                  <p className="text-xs leading-relaxed text-ink-soft">
                    <strong className="font-medium text-ink">Practical challenge:</strong>{' '}
                    {ma.practicalPrompt}
                  </p>
                  <ul className="list-disc space-y-1 pl-5 text-xs text-ink-soft">
                    {ma.passingCriteria.map((c) => (
                      <li key={c}>{c}</li>
                    ))}
                  </ul>
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <input
                      type="number"
                      min={0}
                      max={100}
                      value={scoreVal}
                      onChange={(e) =>
                        setMonthlyDraftScore((prev) => ({
                          ...prev,
                          [ma.monthIndex]: Math.min(100, Math.max(0, Number(e.target.value) || 0)),
                        }))
                      }
                      aria-label={`Month ${ma.monthIndex} practical score`}
                      className="w-16 rounded border border-beige bg-sheet px-2 py-1 font-mono text-xs text-ink"
                    />
                    <span className="text-xs text-ink-muted">%</span>
                    <button
                      type="button"
                      onClick={() => {
                        onSaveAssessment({
                          id,
                          kind: 'monthly',
                          label: ma.title,
                          score: scoreVal,
                          completedAt: new Date().toISOString(),
                        });
                        flashNotice(`Saved Month ${ma.monthIndex} assessment (${scoreVal}%).`);
                      }}
                      className="rounded bg-sage px-3.5 py-1.5 text-xs font-medium text-white hover:bg-sage-dark"
                    >
                      {saved ? 'Update Score' : 'Record Practical Score'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Free Practice Platforms */}
        {tab === 'platforms' && (
          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            {PRACTICE_PLATFORMS.map((p) => (
              <a
                key={p.id}
                href={p.url}
                target="_blank"
                rel="noreferrer"
                className="flex flex-col justify-between rounded-lg border border-beige bg-paper/55 p-4 transition hover:border-sage/50 hover:bg-sheet"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[10px] uppercase tracking-wider text-olive">
                      {p.category}
                    </span>
                    <ExternalLink className="h-3.5 w-3.5 text-ink-muted" />
                  </div>
                  <h3 className="mt-1 font-serif text-lg text-ink">{p.name}</h3>
                  <p className="mt-1 text-xs leading-relaxed text-ink-soft">{p.whatToDo}</p>
                </div>
              </a>
            ))}
          </div>
        )}

        {/* Score History */}
        {tab === 'history' && (
          <div className="mt-5">
            {historyList.length === 0 ? (
              <p className="rounded-lg border border-dashed border-beige-strong bg-paper/40 py-8 text-center text-xs text-ink-muted">
                No assessments saved yet. Complete a daily quiz, weekly test, or monthly practical to start your score history.
              </p>
            ) : (
              <div className="divide-y divide-beige rounded-lg border border-beige bg-sheet">
                {historyList.map((rec) => (
                  <div key={rec.id} className="flex items-center justify-between gap-3 px-4 py-3 text-xs">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="rounded bg-paper-deep px-1.5 py-0.5 font-mono text-[10px] uppercase text-ink-muted">
                          {rec.kind}
                        </span>
                        <span className="font-medium text-ink">{rec.label}</span>
                      </div>
                      <div className="mt-0.5 text-[11px] text-ink-muted">
                        {rec.completedAt.slice(0, 10)}
                        {rec.notes ? ` · ${rec.notes}` : ''}
                      </div>
                    </div>
                    <div className="flex items-center gap-2.5">
                      <span className="font-mono text-sm font-semibold text-sage-dark">
                        {rec.score}%
                      </span>
                      <button
                        type="button"
                        onClick={() => onDeleteAssessment(rec.id)}
                        className="rounded p-1 text-ink-muted hover:text-terracotta"
                        aria-label="Delete assessment record"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </section>
    </div>
  );
}
