import { BlenderDailyDrill } from '../../types/journal';
import { BLENDER_LESSONS_PART_1, BlenderDayLesson } from './blenderLessonsPart1';
import { BLENDER_LESSONS_PART_2 } from './blenderLessonsPart2';

export type { BlenderDayLesson } from './blenderLessonsPart1';

export interface RichBlenderLesson extends BlenderDayLesson {
  phase: string;
  resourceTitle: string;
  resourceUrl: string;
}

interface StageMeta {
  phase: string;
  startDay: number;
  endDay: number;
  resourceTitle: string;
  resourceUrl: string;
}

const STAGE_META: StageMeta[] = [
  { phase: 'Stage 1 · Beginner Fundamentals', startDay: 1, endDay: 18, resourceTitle: 'Blender Official Fundamentals Manual', resourceUrl: 'https://docs.blender.org/manual/en/latest/getting_started/index.html' },
  { phase: 'Stage 2 · Modelling a Cozy Scene', startDay: 19, endDay: 40, resourceTitle: 'Blender Modelling Docs', resourceUrl: 'https://docs.blender.org/manual/en/latest/modeling/index.html' },
  { phase: 'Stage 3 · Materials, UVs & Textures', startDay: 41, endDay: 62, resourceTitle: 'Blender Shader Nodes & UV Docs', resourceUrl: 'https://docs.blender.org/manual/en/latest/render/shader_nodes/index.html' },
  { phase: 'Stage 4 · Lighting & Look Development', startDay: 63, endDay: 80, resourceTitle: 'Blender Lighting & Cycles Docs', resourceUrl: 'https://docs.blender.org/manual/en/latest/render/lights/index.html' },
  { phase: 'Stage 5 · Camera Movement & Cinematography', startDay: 81, endDay: 94, resourceTitle: 'Blender Camera & Depth of Field Docs', resourceUrl: 'https://docs.blender.org/manual/en/latest/render/cameras.html' },
  { phase: 'Stage 6 · Rigging & Character Setup', startDay: 95, endDay: 108, resourceTitle: 'Blender Armatures & Rigging Docs', resourceUrl: 'https://docs.blender.org/manual/en/latest/animation/armatures/index.html' },
  { phase: 'Stage 7 · Character Animation Principles', startDay: 109, endDay: 122, resourceTitle: 'Blender Graph Editor & Animation Docs', resourceUrl: 'https://docs.blender.org/manual/en/latest/editors/graph_editor/index.html' },
  { phase: 'Stage 8 · Rendering, Compositing & Final Short', startDay: 123, endDay: 132, resourceTitle: 'Blender Compositing & Video Output Docs', resourceUrl: 'https://docs.blender.org/manual/en/latest/compositing/index.html' },
];

const ALL_BLENDER_LESSONS: Record<number, BlenderDayLesson> = {
  ...BLENDER_LESSONS_PART_1,
  ...BLENDER_LESSONS_PART_2,
};

/** Returns the exact unique, Ryzen-5/16GB/AMD-friendly Blender lesson for Day 1..132. */
export function getRichBlenderLesson(dayNumber: number): RichBlenderLesson {
  const stage =
    STAGE_META.find((s) => dayNumber >= s.startDay && dayNumber <= s.endDay) ??
    STAGE_META[STAGE_META.length - 1];
  const entry = ALL_BLENDER_LESSONS[dayNumber] ?? ALL_BLENDER_LESSONS[1];
  return {
    phase: stage.phase,
    resourceTitle: stage.resourceTitle,
    resourceUrl: stage.resourceUrl,
    ...entry,
  };
}

/** Backward-compatible summary drill used by DayPlan & existing views. */
export function getBlenderDailyDrill(dayNumber: number): BlenderDailyDrill {
  const rich = getRichBlenderLesson(dayNumber);
  return {
    phase: rich.phase,
    task: rich.task,
    deliverable: rich.deliverable,
    resourceTitle: rich.resourceTitle,
    resourceUrl: rich.resourceUrl,
  };
}
