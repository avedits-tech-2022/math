import { PracticeSum } from '../types';
import {
  generateCh1Sums,
  generateCh2Sums,
  generateCh3Sums,
  generateCh4Sums,
  generateCh5Sums,
  generateCh6Sums,
} from './sumBankPart1';
import {
  generateCh7Sums,
  generateCh8Sums,
  generateCh9Sums,
  generateCh10Sums,
  generateCh11Sums,
  generateCh12Sums,
  generateCh13Sums,
} from './sumBankPart2';

export const MIN_SUMS_PER_CHAPTER = 20;
export const MAX_SUMS_PER_CHAPTER = 80;
export const DEFAULT_SUMS_PER_CHAPTER = 30;

const GENERATORS: Record<string, (count: number) => PracticeSum[]> = {
  'ch1-relations': generateCh1Sums,
  'ch2-itf': generateCh2Sums,
  'ch3-matrices': generateCh3Sums,
  'ch4-determinants': generateCh4Sums,
  'ch5-continuity': generateCh5Sums,
  'ch6-aod': generateCh6Sums,
  'ch7-integrals': generateCh7Sums,
  'ch8-aoi': generateCh8Sums,
  'ch9-diffeq': generateCh9Sums,
  'ch10-vectors': generateCh10Sums,
  'ch11-3d': generateCh11Sums,
  'ch12-lpp': generateCh12Sums,
  'ch13-probability': generateCh13Sums,
};

// Memoized cache of max-80 pools per chapter so slicing to 20/30/40/60/80 is instantaneous
const POOL_CACHE: Record<string, PracticeSum[]> = {};

export function getChapterSums(chapterId: string, requestedCount = DEFAULT_SUMS_PER_CHAPTER): PracticeSum[] {
  const clamped = Math.max(MIN_SUMS_PER_CHAPTER, Math.min(MAX_SUMS_PER_CHAPTER, Math.round(requestedCount)));
  if (!POOL_CACHE[chapterId]) {
    const gen = GENERATORS[chapterId] ?? generateCh4Sums;
    POOL_CACHE[chapterId] = gen(MAX_SUMS_PER_CHAPTER);
  }
  return POOL_CACHE[chapterId].slice(0, clamped);
}
