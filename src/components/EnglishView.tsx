import { useState } from 'react';
import { Check, Plus, Trash2 } from 'lucide-react';
import { getTotalWeeks, WEEKLY_ENGLISH_PROMPTS } from '../data/curriculum';
import { JournalState, PhraseEntry, VocabEntry, WeeklyEnglishEntry } from '../types/journal';

interface EnglishViewProps {
  activeDate: string;
  state: JournalState;
  onAddVocab: (entry: Omit<VocabEntry, 'id'>) => void;
  onDeleteVocab: (id: string) => void;
  onAddPhrase: (entry: Omit<PhraseEntry, 'id'>) => void;
  onDeletePhrase: (id: string) => void;
  onUpdateWeekly: (weekNumber: number, patch: Partial<WeeklyEnglishEntry>) => void;
}

const DAILY_PROTOCOL = [
  { label: '5 vocabulary words', note: 'Meaning + one natural sentence' },
  { label: '10 practical phrases', note: 'Work, daily conversation, clarity' },
  { label: '15 minutes listening', note: 'Podcast, interview, or tech talk' },
  { label: '10–15 minutes speaking', note: 'Aloud, recorded, or shadowed' },
  { label: '5 minutes sentence formation', note: 'Write 5 clean personal sentences' },
];

export function EnglishView({
  activeDate,
  state,
  onAddVocab,
  onDeleteVocab,
  onAddPhrase,
  onDeletePhrase,
  onUpdateWeekly,
}: EnglishViewProps) {
  const [subTab, setSubTab] = useState<'vocab' | 'phrases' | 'weekly'>('vocab');

  const [word, setWord] = useState('');
  const [meaning, setMeaning] = useState('');
  const [example, setExample] = useState('');

  const [phrase, setPhrase] = useState('');
  const [context, setContext] = useState('');

  const totalWeeks = getTotalWeeks();

  const handleAddVocab = (e: React.FormEvent) => {
    e.preventDefault();
    if (!word.trim()) return;
    onAddVocab({
      date: activeDate,
      word: word.trim(),
      meaning: meaning.trim(),
      example: example.trim(),
    });
    setWord('');
    setMeaning('');
    setExample('');
  };

  const handleAddPhrase = (e: React.FormEvent) => {
    e.preventDefault();
    if (!phrase.trim()) return;
    onAddPhrase({
      date: activeDate,
      phrase: phrase.trim(),
      context: context.trim(),
    });
    setPhrase('');
    setContext('');
  };

  const completedSpeaking = Object.values(state.englishWeekly).filter((w) => w.speakingCompleted).length;
  const completedMocks = Object.values(state.englishWeekly).filter((w) => w.mockInterviewCompleted).length;

  return (
    <div className="space-y-5 animate-page-fade">
      <section className="journal-sheet min-w-0 rounded-2xl px-4 py-5 sm:px-8 sm:py-6">
        <header className="border-b border-beige pb-5">
          <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-sage">
            Daily Fluency Ritual
          </p>
          <h1 className="mt-1 font-serif text-3xl text-ink">English Communication</h1>
          <p className="mt-1 text-sm text-ink-soft">
            Steady, calm daily practice built around vocabulary, natural phrasing, speaking &amp; mock interviews.
          </p>
        </header>

        {/* Daily Template Strip */}
        <div className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-5">
          {DAILY_PROTOCOL.map((item) => (
            <div key={item.label} className="rounded-xl border border-beige bg-paper/65 px-3 py-2.5">
              <div className="text-xs font-medium text-ink">{item.label}</div>
              <div className="mt-0.5 text-[11px] text-ink-muted">{item.note}</div>
            </div>
          ))}
        </div>

        {/* Summary & Sub-tabs */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex rounded-xl border border-beige bg-paper p-1">
            {[
              { id: 'vocab' as const, label: `Vocabulary (${state.englishVocab.length})` },
              { id: 'phrases' as const, label: `Phrases (${state.englishPhrases.length})` },
              { id: 'weekly' as const, label: `Weekly & Mocks (${completedSpeaking}/${totalWeeks})` },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setSubTab(t.id)}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                  subTab === t.id
                    ? 'bg-sheet text-ink shadow-sm border border-beige'
                    : 'text-ink-muted hover:text-ink'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <span className="font-mono text-[11px] text-ink-muted">
            Mocks completed: {completedMocks} / {totalWeeks}
          </span>
        </div>

        {/* Vocabulary Tab */}
        {subTab === 'vocab' && (
          <div className="mt-5 space-y-4">
            <form onSubmit={handleAddVocab} className="rounded-xl border border-beige bg-paper/50 p-4 space-y-2.5">
              <div className="grid gap-2.5 sm:grid-cols-2">
                <input
                  type="text"
                  value={word}
                  onChange={(e) => setWord(e.target.value)}
                  placeholder="Word (e.g., articulate)"
                  className="rounded-lg border border-beige bg-sheet px-3 py-2 text-sm text-ink focus:border-sage focus:outline-none"
                  required
                />
                <input
                  type="text"
                  value={meaning}
                  onChange={(e) => setMeaning(e.target.value)}
                  placeholder="Simple meaning"
                  className="rounded-lg border border-beige bg-sheet px-3 py-2 text-sm text-ink focus:border-sage focus:outline-none"
                />
              </div>
              <div className="flex flex-col gap-2 sm:flex-row">
                <input
                  type="text"
                  value={example}
                  onChange={(e) => setExample(e.target.value)}
                  placeholder="One sentence using this word naturally..."
                  className="flex-1 rounded-lg border border-beige bg-sheet px-3 py-2 text-xs text-ink focus:border-sage focus:outline-none"
                />
                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-1 rounded-lg bg-sage px-4 py-2 text-xs font-medium text-white hover:bg-sage-dark"
                >
                  <Plus className="h-3.5 w-3.5" /> Add word
                </button>
              </div>
            </form>

            {state.englishVocab.length === 0 ? (
              <p className="rounded-xl border border-dashed border-beige-strong bg-paper/35 py-8 text-center text-xs text-ink-muted">
                Your personal word bank is ready — aim for 5 words each study day.
              </p>
            ) : (
              <div className="grid gap-2.5 sm:grid-cols-2">
                {state.englishVocab.map((v) => (
                  <div key={v.id} className="rounded-xl border border-beige bg-sheet p-3.5 flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex items-baseline gap-2">
                        <span className="font-serif text-lg text-ink">{v.word}</span>
                        <span className="font-mono text-[10px] text-ink-muted">{v.date}</span>
                      </div>
                      {v.meaning && <p className="mt-0.5 text-xs text-ink-soft">{v.meaning}</p>}
                      {v.example && (
                        <p className="mt-1 font-serif text-sm italic text-ink-muted">
                          &ldquo;{v.example}&rdquo;
                        </p>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => onDeleteVocab(v.id)}
                      className="rounded-md p-1 text-ink-muted hover:bg-terracotta-soft hover:text-terracotta"
                      aria-label="Delete word"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Phrases Tab */}
        {subTab === 'phrases' && (
          <div className="mt-5 space-y-4">
            <form onSubmit={handleAddPhrase} className="rounded-xl border border-beige bg-paper/50 p-4 space-y-2.5">
              <div className="flex flex-col gap-2.5 sm:flex-row">
                <input
                  type="text"
                  value={phrase}
                  onChange={(e) => setPhrase(e.target.value)}
                  placeholder="Practical phrase (e.g., Let me walk you through my approach.)"
                  className="flex-1 rounded-lg border border-beige bg-sheet px-3 py-2 text-sm text-ink focus:border-sage focus:outline-none"
                  required
                />
                <input
                  type="text"
                  value={context}
                  onChange={(e) => setContext(e.target.value)}
                  placeholder="Context (e.g., interview)"
                  className="sm:w-44 rounded-lg border border-beige bg-sheet px-3 py-2 text-xs text-ink focus:border-sage focus:outline-none"
                />
                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-1 rounded-lg bg-sage px-4 py-2 text-xs font-medium text-white hover:bg-sage-dark"
                >
                  <Plus className="h-3.5 w-3.5" /> Add
                </button>
              </div>
            </form>

            {state.englishPhrases.length === 0 ? (
              <p className="rounded-xl border border-dashed border-beige-strong bg-paper/35 py-8 text-center text-xs text-ink-muted">
                Save useful expressions here — aim for 10 practical phrases per day.
              </p>
            ) : (
              <div className="divide-y divide-beige/80 rounded-xl border border-beige bg-sheet">
                {state.englishPhrases.map((p) => (
                  <div key={p.id} className="flex items-start justify-between gap-3 px-4 py-3">
                    <div>
                      <p className="font-serif text-base text-ink">&ldquo;{p.phrase}&rdquo;</p>
                      <div className="mt-0.5 flex items-center gap-2 text-[11px] text-ink-muted">
                        {p.context && <span className="rounded-full bg-paper-deep px-2 py-0.5">{p.context}</span>}
                        <span className="font-mono">{p.date}</span>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onDeletePhrase(p.id)}
                      className="rounded-md p-1 text-ink-muted hover:bg-terracotta-soft hover:text-terracotta"
                      aria-label="Delete phrase"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Weekly Speaking & Mock Interviews Tab */}
        {subTab === 'weekly' && (
          <div className="mt-5 space-y-3">
            {Array.from({ length: totalWeeks }, (_, i) => i + 1).map((weekNum) => {
              const entry = state.englishWeekly[String(weekNum)] ?? {
                weekNumber: weekNum,
                speakingCompleted: false,
                mockInterviewCompleted: false,
                promptUsed: '',
                notes: '',
              };
              const prompt = WEEKLY_ENGLISH_PROMPTS[weekNum] ?? '';
              const isMockWeek = weekNum % 4 === 0 || weekNum === totalWeeks;

              return (
                <div
                  key={weekNum}
                  className={`rounded-xl border p-4 transition ${
                    entry.speakingCompleted && entry.mockInterviewCompleted
                      ? 'border-sage/35 bg-sage-soft/35'
                      : 'border-beige bg-sheet'
                  }`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-medium text-sage-dark">
                          Week {weekNum}
                        </span>
                        {isMockWeek && (
                          <span className="rounded-full bg-terracotta-soft px-2 py-0.5 text-[10px] font-medium text-terracotta">
                            Mock Interview Week
                          </span>
                        )}
                      </div>
                      <p className="mt-1 font-serif text-base text-ink">{prompt}</p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateWeekly(weekNum, { speakingCompleted: !entry.speakingCompleted })
                        }
                        className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-medium transition ${
                          entry.speakingCompleted
                            ? 'border-sage bg-sage text-white'
                            : 'border-beige bg-paper text-ink-soft hover:border-sage/40'
                        }`}
                      >
                        <Check className="h-3 w-3" />
                        Speaking
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateWeekly(weekNum, {
                            mockInterviewCompleted: !entry.mockInterviewCompleted,
                          })
                        }
                        className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-medium transition ${
                          entry.mockInterviewCompleted
                            ? 'border-sage bg-sage text-white'
                            : 'border-beige bg-paper text-ink-soft hover:border-sage/40'
                        }`}
                      >
                        <Check className="h-3 w-3" />
                        Mock Interview
                      </button>
                    </div>
                  </div>

                  <input
                    type="text"
                    value={entry.notes}
                    onChange={(e) => onUpdateWeekly(weekNum, { notes: e.target.value })}
                    placeholder="Feedback note: filler words to reduce, stronger phrasing, confidence..."
                    className="mt-3 w-full rounded-lg border border-beige/75 bg-paper/55 px-3 py-1.5 text-xs text-ink-soft placeholder:text-ink-muted focus:border-sage focus:outline-none"
                  />
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
