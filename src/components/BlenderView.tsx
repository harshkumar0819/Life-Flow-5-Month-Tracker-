import { useState } from 'react';
import { Check, Plus } from 'lucide-react';
import { BLENDER_MILESTONES } from '../data/curriculum';
import { getBlenderMilestonesSummary, getSubjectProgress } from '../lib/analytics';
import { BlenderMilestone, JournalState } from '../types/journal';

interface BlenderViewProps {
  state: JournalState;
  onToggleMilestone: (id: string) => void;
  onUpdateMilestone: (id: string, patch: { notes?: string; referenceUrl?: string }) => void;
  onAddMilestone: (milestone: Omit<BlenderMilestone, 'id'>) => void;
}

const FOCUS_AREAS = [
  'Modelling',
  'Materials',
  'Textures',
  'Lighting',
  'Rigging',
  'Animation',
  'Camera Movement',
  'Rendering',
];

export function BlenderView({
  state,
  onToggleMilestone,
  onUpdateMilestone,
  onAddMilestone,
}: BlenderViewProps) {
  const milestoneSummary = getBlenderMilestonesSummary(state);
  const dailyBlender = getSubjectProgress(state).blender;
  const allMilestones = [...BLENDER_MILESTONES, ...state.blenderCustomMilestones];

  const [showAdd, setShowAdd] = useState(false);
  const [title, setTitle] = useState('');
  const [phase, setPhase] = useState('Personal Study');
  const [description, setDescription] = useState('');
  const [targetWeek, setTargetWeek] = useState(10);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    onAddMilestone({
      title: title.trim(),
      phase: phase.trim() || 'Personal Study',
      description: description.trim(),
      targetWeek: Math.max(1, Math.min(19, Number(targetWeek) || 10)),
    });
    setTitle('');
    setDescription('');
    setShowAdd(false);
  };

  return (
    <div className="space-y-5 animate-page-fade">
      <section className="journal-sheet min-w-0 rounded-2xl px-4 py-5 sm:px-8 sm:py-6">
        <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between border-b border-beige pb-5">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-terracotta">
              ~45 Minutes Daily Craft
            </p>
            <h1 className="mt-1 font-serif text-3xl text-ink">Blender Studio Log</h1>
            <p className="mt-1 text-sm text-ink-soft">
              A calm creative track moving from clean props to lighting, rigging, and a final animated short.
            </p>
          </div>
          <div className="flex gap-3">
            <div className="rounded-xl border border-beige bg-paper/70 px-3.5 py-2 text-right">
              <div className="font-mono text-lg font-medium text-ink">{milestoneSummary.percent}%</div>
              <div className="text-[10px] text-ink-muted">
                {milestoneSummary.completed}/{milestoneSummary.total} milestones
              </div>
            </div>
            <div className="rounded-xl border border-beige bg-paper/70 px-3.5 py-2 text-right">
              <div className="font-mono text-lg font-medium text-ink">{dailyBlender.percent}%</div>
              <div className="text-[10px] text-ink-muted">
                {dailyBlender.completed}/{dailyBlender.total} sessions
              </div>
            </div>
          </div>
        </header>

        {/* Core Skills Chips */}
        <div className="mt-5 flex flex-wrap gap-1.5">
          {FOCUS_AREAS.map((area) => (
            <span
              key={area}
              className="rounded-full border border-terracotta/25 bg-terracotta-soft/75 px-3 py-1 text-[11px] text-terracotta"
            >
              {area}
            </span>
          ))}
        </div>

        {/* Milestones Header */}
        <div className="mt-7 flex items-center justify-between">
          <h2 className="font-serif text-xl text-ink">Portfolio Milestones</h2>
          <button
            type="button"
            onClick={() => setShowAdd((v) => !v)}
            className="inline-flex items-center gap-1 rounded-lg border border-beige bg-paper px-3 py-1.5 text-xs text-ink-soft hover:border-sage/40 hover:text-sage-dark"
          >
            <Plus className="h-3.5 w-3.5" /> Add milestone
          </button>
        </div>

        {showAdd && (
          <form onSubmit={handleAdd} className="mt-3 rounded-xl border border-beige bg-paper/55 p-4 space-y-2.5">
            <div className="grid gap-2.5 sm:grid-cols-2">
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Milestone title"
                className="rounded-lg border border-beige bg-sheet px-3 py-2 text-sm text-ink focus:border-sage focus:outline-none"
                required
              />
              <input
                type="text"
                value={phase}
                onChange={(e) => setPhase(e.target.value)}
                placeholder="Phase (e.g., Lighting Study)"
                className="rounded-lg border border-beige bg-sheet px-3 py-2 text-sm text-ink focus:border-sage focus:outline-none"
              />
            </div>
            <div className="flex flex-col gap-2.5 sm:flex-row">
              <input
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Short description..."
                className="flex-1 rounded-lg border border-beige bg-sheet px-3 py-2 text-xs text-ink focus:border-sage focus:outline-none"
              />
              <label className="flex items-center gap-1.5 text-xs text-ink-muted">
                <span>Week</span>
                <input
                  type="number"
                  min={1}
                  max={19}
                  value={targetWeek}
                  onChange={(e) => setTargetWeek(Number(e.target.value))}
                  className="w-16 rounded-lg border border-beige bg-sheet px-2 py-2 font-mono text-xs text-ink"
                />
              </label>
              <button
                type="submit"
                className="rounded-lg bg-sage px-4 py-2 text-xs font-medium text-white hover:bg-sage-dark"
              >
                Save
              </button>
            </div>
          </form>
        )}

        <div className="mt-4 space-y-3">
          {allMilestones.map((m) => {
            const ms = state.blenderMilestones[m.id] ?? { completed: false, notes: '' };
            return (
              <div
                key={m.id}
                className={`rounded-xl border p-4 transition ${
                  ms.completed ? 'border-sage/35 bg-sage-soft/35' : 'border-beige bg-sheet'
                }`}
              >
                <div className="flex items-start gap-3">
                  <button
                    type="button"
                    onClick={() => onToggleMilestone(m.id)}
                    role="checkbox"
                    aria-checked={ms.completed}
                    className={`mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition ${
                      ms.completed
                        ? 'border-sage bg-sage text-white animate-check-pop'
                        : 'border-beige-strong bg-sheet hover:border-sage'
                    }`}
                  >
                    {ms.completed && <Check className="h-3.5 w-3.5" strokeWidth={2.5} />}
                  </button>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full bg-terracotta-soft px-2 py-0.5 text-[10px] font-medium text-terracotta">
                        {m.phase}
                      </span>
                      <span className="font-mono text-[11px] text-ink-muted">
                        Target: Week {m.targetWeek}
                      </span>
                    </div>
                    <h3
                      className={`mt-1 font-serif text-lg ${
                        ms.completed ? 'text-ink-muted line-through decoration-sage/50' : 'text-ink'
                      }`}
                    >
                      {m.title}
                    </h3>
                    {m.description && (
                      <p className="mt-0.5 text-xs leading-relaxed text-ink-soft">{m.description}</p>
                    )}

                    <div className="mt-3 grid gap-2 sm:grid-cols-2">
                      <input
                        type="text"
                        value={ms.notes}
                        onChange={(e) => onUpdateMilestone(m.id, { notes: e.target.value })}
                        placeholder="Notes, render settings, or lessons learned..."
                        className="rounded-lg border border-beige/75 bg-paper/60 px-3 py-1.5 text-xs text-ink-soft placeholder:text-ink-muted focus:border-sage focus:outline-none"
                      />
                      <input
                        type="url"
                        value={ms.referenceUrl ?? ''}
                        onChange={(e) => onUpdateMilestone(m.id, { referenceUrl: e.target.value })}
                        placeholder="Optional render / portfolio / reference link"
                        className="rounded-lg border border-beige/75 bg-paper/60 px-3 py-1.5 text-xs text-ink-soft placeholder:text-ink-muted focus:border-sage focus:outline-none"
                      />
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
