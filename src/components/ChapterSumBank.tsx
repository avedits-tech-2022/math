import React, { useState, useMemo, useEffect } from 'react';
import { motion } from 'motion/react';
import {
  CheckCircle2,
  Circle,
  ChevronDown,
  ChevronUp,
  Lightbulb,
  Check,
  X,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  GraduationCap,
} from 'lucide-react';
import { SumMarksCategory } from '../types';
import {
  getChapterSums,
  DEFAULT_SUMS_PER_CHAPTER,
  MIN_SUMS_PER_CHAPTER,
  MAX_SUMS_PER_CHAPTER,
} from '../data/sumBank';
import { getChapterById } from '../data/chapters';
import { MathText } from './MathText';

interface ChapterSumBankProps {
  chapterId: string;
  sumCount: number;
  onChangeSumCount: (chapterId: string, count: number) => void;
  solvedSumIds: string[];
  mcqAnswers: Record<string, number>;
  onToggleSolvedSum: (sumId: string) => void;
  onAnswerMcq: (sumId: string, optionIdx: number, isCorrect: boolean) => void;
  onResetChapterSums: (chapterId: string) => void;
  onAskAI?: (prompt: string) => void;
}

const COUNT_PRESETS = [20, 30, 40, 60, 80];
const MARKS_FILTERS: Array<{ id: 'all' | 'unsolved' | SumMarksCategory; label: string }> = [
  { id: 'all', label: 'All Sums' },
  { id: '1M MCQ', label: '1M MCQ' },
  { id: '2M', label: '2M VSA' },
  { id: '3M', label: '3M SA' },
  { id: '4M/5M', label: '4M / 5M LA' },
  { id: 'unsolved', label: 'Unsolved Only' },
];

const PAGE_SIZE = 10;

export const ChapterSumBank: React.FC<ChapterSumBankProps> = ({
  chapterId,
  sumCount,
  onChangeSumCount,
  solvedSumIds,
  mcqAnswers,
  onToggleSolvedSum,
  onAnswerMcq,
  onResetChapterSums,
  onAskAI,
}) => {
  const [marksFilter, setMarksFilter] = useState<'all' | 'unsolved' | SumMarksCategory>('all');
  const [page, setPage] = useState<number>(1);
  const [openHints, setOpenHints] = useState<Record<string, boolean>>({});
  const [openSolutions, setOpenSolutions] = useState<Record<string, boolean>>({});

  const chapter = getChapterById(chapterId);
  const effectiveCount = Math.max(
    MIN_SUMS_PER_CHAPTER,
    Math.min(MAX_SUMS_PER_CHAPTER, sumCount || DEFAULT_SUMS_PER_CHAPTER)
  );

  const allSums = useMemo(
    () => getChapterSums(chapterId, effectiveCount),
    [chapterId, effectiveCount]
  );

  // Reset to page 1 when chapter, count, or filter changes
  useEffect(() => {
    setPage(1);
  }, [chapterId, marksFilter, effectiveCount]);

  const solvedSet = useMemo(() => new Set(solvedSumIds), [solvedSumIds]);

  const solvedInChapterCount = useMemo(
    () => allSums.filter((s) => solvedSet.has(s.id)).length,
    [allSums, solvedSet]
  );

  const filteredSums = useMemo(() => {
    return allSums.filter((s) => {
      if (marksFilter === 'all') return true;
      if (marksFilter === 'unsolved') return !solvedSet.has(s.id);
      return s.marksCategory === marksFilter;
    });
  }, [allSums, marksFilter, solvedSet]);

  const totalPages = Math.max(1, Math.ceil(filteredSums.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const visibleSums = filteredSums.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const toggleHint = (id: string) => setOpenHints((p) => ({ ...p, [id]: !p[id] }));
  const toggleSol = (id: string) => setOpenSolutions((p) => ({ ...p, [id]: !p[id] }));

  return (
    <div className="space-y-5">
      {/* Control Header Card */}
      <div className="glass-panel rounded-2xl p-5 sm:p-6 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="text-xs font-medium text-[#0071E3]">
              Practice Sums Bank · 2026–27 CBSE Syllabus · Min 20 to Max 80 Sums per Chapter
            </div>
            <h2 className="text-xl font-bold text-slate-900">
              Ch {chapter.number}: {chapter.title} ({effectiveCount} Sums Loaded)
            </h2>
          </div>

          {/* Solved Progress Tally */}
          <div className="flex items-center gap-4 shrink-0">
            <div className="px-4 py-2 rounded-xl bg-slate-900 text-white flex items-center gap-3">
              <div>
                <div className="text-[11px] text-slate-400">Chapter Bank Solved</div>
                <div className="font-mono tabular-nums text-base font-bold text-emerald-300">
                  {solvedInChapterCount} / {effectiveCount}
                </div>
              </div>
              {solvedInChapterCount > 0 && (
                <button
                  type="button"
                  onClick={() => onResetChapterSums(chapterId)}
                  aria-label="Reset chapter sum progress"
                  title="Reset progress for this chapter"
                  className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-slate-200 transition-colors"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Sum Count Selector (20 to 80 per chapter) + Marks Filter */}
        <div className="pt-4 border-t border-slate-200/70 flex flex-col xl:flex-row xl:items-center justify-between gap-4">
          {/* Marks Category Filter */}
          <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-xl">
            {MARKS_FILTERS.map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setMarksFilter(f.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                  marksFilter === f.id
                    ? 'bg-white text-slate-900 shadow-xs font-semibold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          {/* Sum Volume Selector: 20 / 30 / 40 / 60 / 80 */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-medium text-slate-500 whitespace-nowrap">Sums in Chapter:</span>
            <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl">
              {COUNT_PRESETS.map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => onChangeSumCount(chapterId, n)}
                  className={`px-2.5 py-1 rounded-lg font-mono tabular-nums text-xs font-semibold transition-colors ${
                    effectiveCount === n
                      ? 'bg-[#0071E3] text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {n}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="h-1.5 w-full bg-slate-200/80 rounded-full overflow-hidden">
          <div
            className="h-full bg-emerald-600 rounded-full transition-all duration-300"
            style={{ width: `${(solvedInChapterCount / effectiveCount) * 100}%` }}
          />
        </div>
      </div>

      {/* Pagination Bar (Top) */}
      <div className="flex items-center justify-between text-xs text-slate-600 px-1">
        <span className="font-mono tabular-nums">
          Showing {filteredSums.length === 0 ? 0 : (safePage - 1) * PAGE_SIZE + 1}–
          {Math.min(safePage * PAGE_SIZE, filteredSums.length)} of {filteredSums.length} sums
        </span>
        {totalPages > 1 && (
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="p-1.5 rounded-lg bg-white border border-slate-200 disabled:opacity-40 hover:bg-slate-50"
              aria-label="Previous page"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="font-mono tabular-nums px-2 font-semibold text-slate-800">
              Page {safePage} / {totalPages}
            </span>
            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="p-1.5 rounded-lg bg-white border border-slate-200 disabled:opacity-40 hover:bg-slate-50"
              aria-label="Next page"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>

      {/* Sums List */}
      {visibleSums.length === 0 ? (
        <div className="glass-panel rounded-2xl p-10 text-center space-y-2">
          <p className="text-sm font-semibold text-slate-800">
            All sums in this filter are solved!
          </p>
          <button
            type="button"
            onClick={() => setMarksFilter('all')}
            className="text-xs font-semibold text-[#0071E3] hover:underline"
          >
            View all {effectiveCount} sums
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {visibleSums.map((sum) => {
            const isSolved = solvedSet.has(sum.id);
            const hintOpen = Boolean(openHints[sum.id]);
            const solOpen = Boolean(openSolutions[sum.id]);
            const pickedOpt = mcqAnswers[sum.id];
            const mcqAnswered = sum.options !== undefined && pickedOpt !== undefined;
            const mcqCorrect = mcqAnswered && pickedOpt === sum.correctIndex;

            return (
              <motion.article
                key={sum.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                className={`glass-panel glass-panel-interactive rounded-2xl p-5 space-y-4 ${
                  isSolved ? 'opacity-90' : ''
                }`}
              >
                {/* Top Metadata Row (Clean Unboxed Text) */}
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono font-bold text-slate-900">
                      Sum #{String(sum.sumNumber).padStart(2, '0')}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-semibold text-[#0071E3]">{sum.marksCategory}</span>
                    <span aria-hidden="true">·</span>
                    <span className="text-slate-700">{sum.topicTag}</span>
                  </div>

                  <button
                    type="button"
                    onClick={() => onToggleSolvedSum(sum.id)}
                    className={`flex items-center gap-1.5 text-xs font-semibold transition-colors ${
                      isSolved ? 'text-emerald-700' : 'text-slate-500 hover:text-slate-900'
                    }`}
                  >
                    {isSolved ? (
                      <>
                        <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                        Solved
                      </>
                    ) : (
                      <>
                        <Circle className="w-4 h-4 text-slate-400" />
                        Mark Solved
                      </>
                    )}
                  </button>
                </div>

                {/* Question Prompt */}
                <div className="text-[15px] leading-relaxed font-medium text-slate-900">
                  <MathText text={sum.question} />
                </div>

                {/* Interactive MCQ Options when 1M MCQ */}
                {sum.options && sum.correctIndex !== undefined && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {sum.options.map((opt, idx) => {
                      const selected = pickedOpt === idx;
                      const isRight = idx === sum.correctIndex;
                      let cls =
                        'bg-white border-slate-200 text-slate-800 hover:border-slate-400 hover:bg-slate-50';
                      if (mcqAnswered) {
                        if (isRight) {
                          cls = 'bg-emerald-50 border-emerald-400 text-emerald-950 font-medium';
                        } else if (selected && !isRight) {
                          cls = 'bg-rose-50 border-rose-300 text-rose-900';
                        } else {
                          cls = 'bg-slate-50/50 border-slate-200/70 text-slate-500';
                        }
                      }
                      return (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => onAnswerMcq(sum.id, idx, idx === sum.correctIndex)}
                          className={`text-left px-3.5 py-2.5 rounded-xl border text-sm flex items-start justify-between gap-2 transition-all ${cls}`}
                        >
                          <span>
                            <span className="font-mono text-xs mr-2 text-slate-400">
                              {String.fromCharCode(65 + idx)}.
                            </span>
                            <MathText text={opt} />
                          </span>
                          {mcqAnswered && isRight && <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />}
                          {mcqAnswered && selected && !isRight && <X className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />}
                        </button>
                      );
                    })}
                  </div>
                )}

                {mcqAnswered && (
                  <div
                    className={`text-xs font-semibold ${
                      mcqCorrect ? 'text-emerald-700' : 'text-rose-700'
                    }`}
                  >
                    {mcqCorrect
                      ? 'Correct! Marked as solved automatically.'
                      : 'Missed — check the Opening Move Hint or Step-by-Step Solution below.'}
                  </div>
                )}

                {/* Hint, Step-by-Step Solution & Ask AI Teacher Buttons */}
                <div className="pt-1 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-4">
                    <button
                      type="button"
                      onClick={() => toggleHint(sum.id)}
                      className="text-xs font-semibold text-amber-700 hover:text-amber-800 flex items-center gap-1.5"
                    >
                      <Lightbulb className="w-3.5 h-3.5" />
                      {hintOpen ? 'Hide Opening Move Hint' : 'Opening Move Hint'}
                    </button>

                    <button
                      type="button"
                      onClick={() => toggleSol(sum.id)}
                      className="text-xs font-semibold text-[#0071E3] hover:text-[#005BB5] flex items-center gap-1.5"
                    >
                      {solOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                      {solOpen ? 'Hide Step-by-Step Solution' : 'Show Step-by-Step Solution & Answer'}
                    </button>
                  </div>

                  {onAskAI && (
                    <button
                      type="button"
                      onClick={() =>
                        onAskAI(
                          `Please teach me how to solve Sum #${sum.sumNumber} (${sum.marksCategory} · ${sum.topicTag}) from Chapter ${chapter.number} step by step:\n\n${sum.question}`
                        )
                      }
                      className="px-3 py-1.5 rounded-xl bg-slate-900/90 hover:bg-[#0071E3] text-white text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap"
                    >
                      <GraduationCap className="w-3.5 h-3.5" />
                      Ask AI Teacher
                    </button>
                  )}
                </div>

                {/* Hint Box */}
                {hintOpen && (
                  <div className="p-3.5 rounded-xl bg-amber-50/80 border border-amber-200 text-xs leading-relaxed text-amber-950">
                    <strong className="font-semibold">Opening Move: </strong>
                    <MathText text={sum.openingHint} />
                  </div>
                )}

                {/* Full Step-by-Step Solution */}
                {solOpen && (
                  <div className="p-4 rounded-xl bg-slate-50/90 border border-slate-200/80 space-y-2.5 text-xs sm:text-[13px] text-slate-800 leading-relaxed">
                    {sum.solutionSteps.map((st, sIdx) => (
                      <div key={sIdx} className="flex items-start gap-2">
                        <span className="font-mono text-[11px] font-semibold text-slate-400 mt-0.5 shrink-0">
                          {sIdx + 1}.
                        </span>
                        <div>
                          <MathText text={st} />
                        </div>
                      </div>
                    ))}
                    <div className="pt-2.5 border-t border-slate-200/70 font-semibold text-emerald-800">
                      Final Answer: <MathText text={sum.finalAnswer} />
                    </div>
                  </div>
                )}
              </motion.article>
            );
          })}
        </div>
      )}

      {/* Bottom Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between pt-2">
          <button
            type="button"
            disabled={safePage <= 1}
            onClick={() => {
              setPage((p) => Math.max(1, p - 1));
              window.scrollTo({ top: 180, behavior: 'smooth' });
            }}
            className="px-4 py-2 rounded-xl bg-white border border-slate-200 text-xs font-semibold text-slate-700 disabled:opacity-40 hover:bg-slate-50 flex items-center gap-1.5"
          >
            <ChevronLeft className="w-4 h-4" />
            Previous 10 Sums
          </button>

          <span className="text-xs font-mono tabular-nums text-slate-600">
            Page {safePage} of {totalPages}
          </span>

          <button
            type="button"
            disabled={safePage >= totalPages}
            onClick={() => {
              setPage((p) => Math.min(totalPages, p + 1));
              window.scrollTo({ top: 180, behavior: 'smooth' });
            }}
            className="px-4 py-2 rounded-xl bg-[#0071E3] hover:bg-[#0062C4] text-white text-xs font-semibold disabled:opacity-40 flex items-center gap-1.5 transition-colors"
          >
            Next 10 Sums
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
};
