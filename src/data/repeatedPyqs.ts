import { ChapterData, PyqWalkthrough } from '../types';
import { PRIMARY_PYQ_META_PART_1, EXTRA_PYQS_PART_1 } from './repeatedPyqsPart1';
import { PRIMARY_PYQ_META_PART_2, EXTRA_PYQS_PART_2 } from './repeatedPyqsPart2';

const PRIMARY_PYQ_META: Record<string, { archetypeTitle: string; frequencyTag: string }> = {
  ...PRIMARY_PYQ_META_PART_1,
  ...PRIMARY_PYQ_META_PART_2,
};

const EXTRA_PYQS_BY_CHAPTER: Record<string, PyqWalkthrough[]> = {
  ...EXTRA_PYQS_PART_1,
  ...EXTRA_PYQS_PART_2,
};

/**
 * Returns the full ordered list of repeatedly asked CBSE Board PYQ walkthroughs
 * for a chapter (existing primary PYQ enriched with archetype metadata + all extra archetypes).
 */
export function getChapterPyqWalkthroughs(chapter: ChapterData): PyqWalkthrough[] {
  const primaryMeta = PRIMARY_PYQ_META[chapter.id] ?? {
    archetypeTitle: `${chapter.shortTitle} Core Board Archetype`,
    frequencyTag: `Most Repeated · ${chapter.pyq.totalMarks}M`,
  };

  const primaryPyq: PyqWalkthrough = {
    ...chapter.pyq,
    id: chapter.pyq.id ?? `${chapter.id}-pyq-primary`,
    archetypeTitle: chapter.pyq.archetypeTitle ?? primaryMeta.archetypeTitle,
    frequencyTag: chapter.pyq.frequencyTag ?? primaryMeta.frequencyTag,
  };

  const extras = EXTRA_PYQS_BY_CHAPTER[chapter.id] ?? [];
  return [primaryPyq, ...extras];
}
