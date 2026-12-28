import { DSAPracticeItem, LearningResource } from '../../types/journal';

export interface CoreDaySpec {
  theme: string;
  objective: string;
  subtopics: string[];
  theory: string[];
  exercise: string[];
  dsa: DSAPracticeItem[];
  projectAssignment: string;
  resources: LearningResource[];
  revisionQuestions: string[];
  githubTask: string;
  definitionOfDone: string[];
}
