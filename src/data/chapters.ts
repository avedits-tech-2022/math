import { CbseUnit, ChapterData } from '../types';
import { CHAPTERS_PART_1 } from './chaptersPart1';
import { CHAPTERS_PART_2 } from './chaptersPart2';

export const CBSE_UNITS: CbseUnit[] = [
  {
    id: 'calculus',
    roman: 'Unit III',
    name: 'Calculus',
    weightage: 35,
    chapterIds: ['ch5-continuity', 'ch6-aod', 'ch7-integrals', 'ch8-aoi', 'ch9-diffeq'],
  },
  {
    id: 'vectors-3d',
    roman: 'Unit IV',
    name: 'Vectors & 3D Geometry',
    weightage: 14,
    chapterIds: ['ch10-vectors', 'ch11-3d'],
  },
  {
    id: 'algebra',
    roman: 'Unit II',
    name: 'Algebra',
    weightage: 10,
    chapterIds: ['ch3-matrices', 'ch4-determinants'],
  },
  {
    id: 'relations-itf',
    roman: 'Unit I',
    name: 'Relations, Functions & ITF',
    weightage: 8,
    chapterIds: ['ch1-relations', 'ch2-itf'],
  },
  {
    id: 'probability',
    roman: 'Unit VI',
    name: 'Probability',
    weightage: 8,
    chapterIds: ['ch13-probability'],
  },
  {
    id: 'lpp',
    roman: 'Unit V',
    name: 'Linear Programming',
    weightage: 5,
    chapterIds: ['ch12-lpp'],
  },
];

export const ALL_CHAPTERS: ChapterData[] = [...CHAPTERS_PART_1, ...CHAPTERS_PART_2];

export function getChapterById(id: string): ChapterData {
  return ALL_CHAPTERS.find((c) => c.id === id) ?? ALL_CHAPTERS[0];
}

export function getUnitById(id: string): CbseUnit {
  return CBSE_UNITS.find((u) => u.id === id) ?? CBSE_UNITS[0];
}
