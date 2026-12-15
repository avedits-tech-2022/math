export type NavTab = 'teacher' | 'tuesday' | 'wednesday' | 'drill' | 'stepmarks';

export type UnitId =
  | 'relations-itf'
  | 'algebra'
  | 'calculus'
  | 'vectors-3d'
  | 'lpp'
  | 'probability';

export type VisualizerType =
  | 'relations'
  | 'itf'
  | 'matrices'
  | 'determinants'
  | 'continuity'
  | 'aod'
  | 'integrals'
  | 'aoi'
  | 'diffeq'
  | 'vectors'
  | 'geometry3d'
  | 'lpp'
  | 'probability';

export interface CbseUnit {
  id: UnitId;
  roman: string;
  name: string;
  weightage: number;
  chapterIds: string[];
}

export interface FormulaItem {
  label: string;
  latex: string;
  note: string;
}

export interface PyqStep {
  stepNumber: number;
  title: string;
  math: string;
  whyEnglish: string;
  whyTanglish: string;
  marks: number;
  markingTag: string;
}

export interface PyqWalkthrough {
  id?: string;
  archetypeTitle?: string;
  frequencyTag?: string;
  yearTag: string;
  totalMarks: number;
  questionText: string;
  givenTrigger: string;
  steps: PyqStep[];
}

export interface MiniCheckQuestion {
  id: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface ChapterData {
  id: string;
  number: number;
  title: string;
  shortTitle: string;
  unitId: UnitId;
  approxMarks: number;
  examPriority: 'Must-Score' | 'High-Yield' | 'Quick-Win';
  visualizer: VisualizerType;
  syllabusIn: string[];
  syllabusDeleted: string[];
  intuition: {
    hookTitle: string;
    englishAnalogy: string;
    englishCore: string;
    tanglishAnalogy: string;
    tanglishCore: string;
    openingMoveRule: string;
  };
  keyFormulas: FormulaItem[];
  pyq: PyqWalkthrough;
  miniCheck: MiniCheckQuestion[];
}

export interface SprintBlock {
  id: string;
  day: 'tuesday' | 'wednesday';
  timeRange: string;
  durationMinutes: number;
  title: string;
  marksLabel: string;
  marksValue: number;
  focusSummary: string;
  checklist: string[];
  targetChapterIds: string[];
  targetActionTab?: NavTab;
}

export interface DrillQuestion {
  id: string;
  number: number;
  unitId: UnitId;
  chapterId: string;
  chapterName: string;
  type: 'Opening Move' | 'Board MCQ' | 'Case Trigger';
  marksTag: string;
  question: string;
  options: string[];
  correctIndex: number;
  openingTrigger: string;
  solutionSteps: string[];
}

export interface StepMarkRubric {
  id: string;
  questionType: string;
  chapterId: string;
  chapterName: string;
  totalMarks: number;
  steps: {
    label: string;
    marks: number;
    tip: string;
  }[];
  rescueNote: string;
}

export type SumMarksCategory = '1M MCQ' | '2M' | '3M' | '4M/5M';

export interface PracticeSum {
  id: string;
  chapterId: string;
  sumNumber: number;
  marksCategory: SumMarksCategory;
  marksValue: number;
  topicTag: string;
  question: string;
  options?: string[];
  correctIndex?: number;
  openingHint: string;
  solutionSteps: string[];
  finalAnswer: string;
}

export type AiPyqFormat = 'mixed' | '5m-long' | '4m-case' | '3m-short' | '1m-mcq';
export type AiPyqDifficulty = 'board-standard' | 'tricky-pyq' | 'hots-exemplar';

export interface AiGeneratedPyq {
  id: string;
  chapterId: string;
  archetypeTitle: string;
  boardTag: string;
  marks: number;
  formatType: 'Long Answer' | 'Case Study' | 'Short Answer' | 'MCQ' | 'Assertion-Reason';
  difficulty: 'Board Standard' | 'Tricky PYQ' | 'HOTS / Exemplar';
  questionText: string;
  givenTrigger: string;
  openingMoveQuiz: {
    prompt: string;
    options: string[];
    correctIndex: number;
    explanation: string;
  };
  steps: PyqStep[];
  finalAnswer: string;
  examTrap: string;
  createdAt: number;
}

export interface UserProgress {
  completedChapters: string[];
  completedSprintBlocks: string[];
  miniCheckAnswers: Record<string, number>;
  drillAnswers: Record<string, number>;
  tanglishDefault: boolean;
  solvedPracticeSums: string[];
  practiceSumMcqAnswers: Record<string, number>;
  chapterSumCounts: Record<string, number>;
}

