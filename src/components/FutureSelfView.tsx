import { FutureSelfJournal, JournalPreferences } from '../types/journal';

interface FutureSelfViewProps {
  futureSelf: FutureSelfJournal | undefined;
  preferences: JournalPreferences;
  onUpdateFutureSelf: (patch: Partial<FutureSelfJournal>) => void;
  onUpdatePreferences: (patch: Partial<JournalPreferences>) => void;
}

export function FutureSelfView({
  futureSelf,
  preferences,
  onUpdateFutureSelf,
  onUpdatePreferences,
}: FutureSelfViewProps) {
  const fs = futureSelf ?? {};
  const mainGoal = preferences.mainGoal ?? '';

  return (
    <div className="mx-auto w-full min-w-0 max-w-[820px] animate-page-fade">
      <article className="notebook-book rounded-2xl px-5 py-6 sm:px-9 sm:py-8 space-y-6">
        <header className="border-b border-beige pb-5 space-y-1.5">
          <p className="font-mono text-[10.5px] uppercase tracking-[0.18em] text-sage-dark">
            The Discipline Diary – 2027 · Personal Letter &amp; Vision
          </p>
          <h1 className="font-hand text-4xl font-bold text-[#39443a] sm:text-5xl">
            My Future Self
          </h1>
          <p className="text-sm leading-relaxed text-ink-soft">
            Write calmly in your own words. Every sentence saves automatically and syncs alongside your diary.
          </p>
        </header>

        <div className="space-y-6">
          <label className="block space-y-1.5">
            <span className="font-hand text-2xl font-semibold text-sage-dark">
              My main goal for 2027
            </span>
            <input
              type="text"
              value={mainGoal}
              onChange={(e) => onUpdatePreferences({ mainGoal: e.target.value })}
              placeholder="Become a calm, independent Python Backend, DSA, Cloud & AI Engineer…"
              className="diary-line-input w-full pb-1.5 text-[15px] text-ink placeholder:text-ink-muted/60"
            />
          </label>

          <label className="block space-y-1.5">
            <span className="font-hand text-2xl font-semibold text-[#5f4d3b]">
              Why I chose to study every day
            </span>
            <textarea
              rows={3}
              value={fs.whyStudying ?? ''}
              onChange={(e) => onUpdateFutureSelf({ whyStudying: e.target.value })}
              placeholder="Who and what am I building this discipline for? What changes if I stay honest for 132 days?"
              className="ruled-paper w-full resize-y bg-transparent text-[15px] text-ink placeholder:text-ink-muted/60 focus:outline-none"
            />
          </label>

          <label className="block space-y-1.5">
            <span className="font-hand text-2xl font-semibold text-pastel-blue-ink">
              My career ambition &amp; target skills
            </span>
            <textarea
              rows={3}
              value={fs.careerAmbition ?? ''}
              onChange={(e) => onUpdateFutureSelf({ careerAmbition: e.target.value })}
              placeholder="The roles I am preparing for, projects I want to ship, and skills I want to explain calmly…"
              className="ruled-paper w-full resize-y bg-transparent text-[15px] text-ink placeholder:text-ink-muted/60 focus:outline-none"
            />
          </label>

          <label className="block space-y-1.5">
            <span className="font-hand text-2xl font-semibold text-sage-dark">
              Who I want to be on 15 May 2027
            </span>
            <textarea
              rows={3}
              value={fs.oneYearVision ?? ''}
              onChange={(e) => onUpdateFutureSelf({ oneYearVision: e.target.value })}
              placeholder="Picture opening your laptop on Day 132 — what feels calmer, stronger, and clearer?"
              className="ruled-paper w-full resize-y bg-transparent text-[15px] text-ink placeholder:text-ink-muted/60 focus:outline-none"
            />
          </label>

          <label className="block space-y-1.5">
            <span className="font-hand text-2xl font-semibold text-terracotta">
              Daily habits I am protecting
            </span>
            <textarea
              rows={3}
              value={fs.habitsToBuild ?? ''}
              onChange={(e) => onUpdateFutureSelf({ habitsToBuild: e.target.value })}
              placeholder="Example: Start before scrolling, trace DSA on paper first, speak English aloud for 2 minutes…"
              className="ruled-paper w-full resize-y bg-transparent text-[15px] text-ink placeholder:text-ink-muted/60 focus:outline-none"
            />
          </label>

          <div className="rounded-xl border border-sage/25 bg-[#eff3ea] p-4 sm:p-5 space-y-2">
            <label className="block space-y-1.5">
              <span className="font-hand text-2xl font-semibold text-[#39443a]">
                Progress reflection letter to my future self
              </span>
              <textarea
                rows={4}
                value={fs.progressLetter ?? ''}
                onChange={(e) => onUpdateFutureSelf({ progressLetter: e.target.value })}
                placeholder="Write a quiet encouraging note for days when energy feels low…"
                className="ruled-paper w-full resize-y bg-transparent text-[15px] text-ink placeholder:text-ink-muted/60 focus:outline-none"
              />
            </label>
            {fs.updatedAt && (
              <p className="font-mono text-[10.5px] text-ink-muted">
                Last saved: {new Date(fs.updatedAt).toLocaleString()}
              </p>
            )}
          </div>
        </div>
      </article>
    </div>
  );
}
