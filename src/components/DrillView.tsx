import React, { useState, useMemo } from 'react';
import { motion } from 'motion/react';
import {
  Check,
  X,
  ChevronDown,
  ChevronUp,
  RotateCcw,
  RefreshCw,
  BookOpen,
  Award,
  Layers,
  GraduationCap,
} from 'lucide-react';
import { DRILL_QUESTIONS } from '../data/drillQuestions';
import { ALL_CHAPTERS } from '../data/chapters';
import { DEFAULT_SUMS_PER_CHAPTER } from '../data/sumBank';
import { UnitId } from '../types';
import { MathText } from './MathText';
import { ChapterSumBank } from './ChapterSumBank';

interface DrillViewProps {
  answers: Record<string, number>;
  onSelectAnswer: (questionId: string, optionIdx: number) => void;
  onResetAll: () => void;
  onRetryMissed: (missedIds: string[]) => void;
  onLaunchChapter: (chapterId: string) => void;
  selectedBankChapterId: string;
  onSelectBankChapter: (chapterId: string) => void;
  chapterSumCounts: Record<string, number>;
  onChangeChapterSumCount: (chapterId: string, count: number) => void;
  solvedPracticeSums: string[];
  practiceSumMcqAnswers: Record<string, number>;
  onToggleSolvedSum: (sumId: string) => void;
  onAnswerPracticeMcq: (sumId: string, optionIdx: number, isCorrect: boolean) => void;
  onResetChapterSums: (chapterId: string) => void;
  onAskAI: (prompt: string) => void;
}

const UNIT_FILTERS: Array<{ id: 'all' | UnitId; label: string }> = [
  { id: 'all', label: 'All (15)' },
  { id: 'calculus', label: 'Calculus' },
  { id: 'vectors-3d', label: 'Vectors & 3D' },
  { id: 'algebra', label: 'Algebra' },
  { id: 'relations-itf', label: 'Relations & ITF' },
  { id: 'lpp', label: 'LPP' },
  { id: 'probability', label: 'Probability' },
];

export const DrillView: React.FC<DrillViewProps> = ({
  answers,
  onSelectAnswer,
  onResetAll,
  onRetryMissed,
  onLaunchChapter,
  selectedBankChapterId,
  onSelectBankChapter,
  chapterSumCounts,
  onChangeChapterSumCount,
  solvedPracticeSums,
  practiceSumMcqAnswers,
  onToggleSolvedSum,
  onAnswerPracticeMcq,
  onResetChapterSums,
  onAskAI,
}) => {
  const [drillMode, setDrillMode] = useState<'drill15' | 'sumbank'>('drill15');
  const [unitFilter, setUnitFilter] = useState<'all' | UnitId>('all');
  const [retryModeOnly, setRetryModeOnly] = useState<boolean>(false);
  const [expandedSolutions, setExpandedSolutions] = useState<Record<string, boolean>>({});

  const stats = useMemo(() => {
    let attempted = 0;
    let correct = 0;
    const missedIds: string[] = [];

    for (const q of DRILL_QUESTIONS) {
      const picked = answers[q.id];
      if (picked !== undefined) {
        attempted += 1;
        if (picked === q.correctIndex) {
          correct += 1;
        } else {
          missedIds.push(q.id);
        }
      }
    }
    return { attempted, correct, missedIds };
  }, [answers]);

  const filteredQuestions = useMemo(() => {
    return DRILL_QUESTIONS.filter((q) => {
      if (unitFilter !== 'all' && q.unitId !== unitFilter) return false;
      if (retryModeOnly) {
        const picked = answers[q.id];
        return picked !== undefined && picked !== q.correctIndex;
      }
      return true;
    });
  }, [unitFilter, retryModeOnly, answers]);

  const toggleSolution = (id: string) => {
    setExpandedSolutions((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleRetryMissedClick = () => {
    if (stats.missedIds.length === 0) return;
    onRetryMissed(stats.missedIds);
    setRetryModeOnly(false);
    setUnitFilter('all');
  };

  return (
    <div className="max-w-[1160px] mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-8 space-y-6">
      {/* Top Mode Switcher: 15-Q High-Yield Drill vs Full Chapter Sum Bank (20-80 Sums / Chapter) */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="inline-flex items-center gap-1 p-1 bg-slate-200/75 rounded-xl self-start">
          <button
            type="button"
            onClick={() => setDrillMode('drill15')}
            className={`px-4 py-2 rounded-lg text-xs font-semibold transition-all whitespace-nowrap ${
              drillMode === 'drill15'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            15-Q Opening-Move Drill
          </button>
          <button
            type="button"
            onClick={() => setDrillMode('sumbank')}
            className={`px-4 py-2 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all whitespace-nowrap ${
              drillMode === 'sumbank'
                ? 'bg-white text-[#0071E3] shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            Chapter Sum Bank (20–80 Sums / Ch)
          </button>
        </div>

        <span className="text-xs text-slate-500 font-mono tabular-nums">
          Total Bank Capacity: 13 Chapters × up to 80 Sums = 1,040 Verified Board Sums
        </span>
      </div>

      {drillMode === 'sumbank' ? (
        <div className="space-y-5">
          {/* 13-Chapter Quick Selector */}
          <div className="glass-panel rounded-2xl p-4 space-y-2.5">
            <div className="text-xs font-semibold text-slate-600">Select Chapter (20 to 80 Sums Each)</div>
            <div className="flex flex-wrap gap-1.5">
              {ALL_CHAPTERS.map((ch) => {
                const active = ch.id === selectedBankChapterId;
                return (
                  <button
                    key={ch.id}
                    type="button"
                    onClick={() => onSelectBankChapter(ch.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                      active
                        ? 'bg-[#0071E3] text-white font-semibold'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    Ch {ch.number} · {ch.shortTitle}
                  </button>
                );
              })}
            </div>
          </div>

          <ChapterSumBank
            chapterId={selectedBankChapterId}
            sumCount={chapterSumCounts[selectedBankChapterId] ?? DEFAULT_SUMS_PER_CHAPTER}
            onChangeSumCount={onChangeChapterSumCount}
            solvedSumIds={solvedPracticeSums}
            mcqAnswers={practiceSumMcqAnswers}
            onToggleSolvedSum={onToggleSolvedSum}
            onAnswerMcq={onAnswerPracticeMcq}
            onResetChapterSums={onResetChapterSums}
            onAskAI={onAskAI}
          />
        </div>
      ) : (
        <>
          {/* Header & Score Summary */}
      <div className="glass-panel rounded-2xl p-6 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="text-xs font-medium text-[#0071E3]">
              CBSE Class 12 (041) · 2026–27 Syllabus · All 6 Units Covered
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
              15-Question Opening-Move &amp; MCQ Drill
            </h1>
            <p className="text-sm text-slate-600">
              Train instant trigger recognition across board MCQs, 3-mark openings, and 5-mark blueprints.
            </p>
          </div>

          {/* Scoreboard + Retry Controls */}
          <div className="flex flex-wrap items-center gap-4 shrink-0">
            <div className="px-4 py-2.5 rounded-xl bg-slate-900 text-white flex items-center gap-4">
              <div>
                <div className="text-[11px] text-slate-400">Score</div>
                <div className="font-mono tabular-nums text-lg font-bold">
                  {stats.correct} / {DRILL_QUESTIONS.length}
                </div>
              </div>
              <div className="h-7 w-px bg-slate-700" />
              <div>
                <div className="text-[11px] text-slate-400">Attempted</div>
                <div className="font-mono tabular-nums text-lg font-semibold text-sky-300">
                  {stats.attempted}
                </div>
              </div>
              <div className="h-7 w-px bg-slate-700" />
              <div>
                <div className="text-[11px] text-slate-400">Missed</div>
                <div className="font-mono tabular-nums text-lg font-semibold text-amber-300">
                  {stats.missedIds.length}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Interactive Chapter/Unit Filter Bar & Mode Actions */}
        <div className="pt-4 border-t border-slate-200/70 flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-xl">
            {UNIT_FILTERS.map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => {
                  setUnitFilter(f.id);
                  setRetryModeOnly(false);
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                  unitFilter === f.id && !retryModeOnly
                    ? 'bg-white text-slate-900 shadow-xs font-semibold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {stats.missedIds.length > 0 && (
              <>
                <button
                  type="button"
                  onClick={() => setRetryModeOnly((v) => !v)}
                  className={`px-3 py-1.5 rounded-xl border text-xs font-semibold transition-colors whitespace-nowrap ${
                    retryModeOnly
                      ? 'bg-amber-600 text-white border-amber-600'
                      : 'bg-amber-50 text-amber-900 border-amber-200 hover:bg-amber-100'
                  }`}
                >
                  {retryModeOnly ? 'Showing Missed Only' : `Review Missed (${stats.missedIds.length})`}
                </button>
                <button
                  type="button"
                  onClick={handleRetryMissedClick}
                  className="px-3.5 py-1.5 rounded-xl bg-[#0071E3] hover:bg-[#0062C4] text-white text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  Retry Missed Questions
                </button>
              </>
            )}

            {stats.attempted > 0 && (
              <button
                type="button"
                onClick={() => {
                  onResetAll();
                  setExpandedSolutions({});
                  setRetryModeOnly(false);
                }}
                className="px-3 py-1.5 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-slate-600 text-xs font-medium flex items-center gap-1.5 whitespace-nowrap"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset Drill
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Perfect Score Banner */}
      {stats.attempted === DRILL_QUESTIONS.length && stats.correct === DRILL_QUESTIONS.length && (
        <div className="p-5 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Award className="w-6 h-6 text-emerald-700 shrink-0" />
            <div>
              <div className="text-sm font-bold text-emerald-950">
                15 / 15 Opening Moves Nailed!
              </div>
              <p className="text-xs text-emerald-800">
                Your trigger recognition across all 6 CBSE units is razor sharp for Thursday’s mock test.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Question Cards */}
      {filteredQuestions.length === 0 ? (
        <div className="glass-panel rounded-2xl p-10 text-center space-y-2">
          <p className="text-sm font-semibold text-slate-800">No missed questions in this filter!</p>
          <button
            type="button"
            onClick={() => {
              setRetryModeOnly(false);
              setUnitFilter('all');
            }}
            className="text-xs font-semibold text-[#0071E3] hover:underline"
          >
            Show all 15 questions
          </button>
        </div>
      ) : (
        <div className="space-y-5">
          {filteredQuestions.map((q) => {
            const picked = answers[q.id];
            const answered = picked !== undefined;
            const isCorrect = picked === q.correctIndex;
            const showSol = Boolean(expandedSolutions[q.id]);

            return (
              <motion.article
                key={q.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                className="glass-panel glass-panel-interactive rounded-2xl p-5 sm:p-6 space-y-4"
              >
                {/* Clean Unboxed Metadata Header */}
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono font-semibold text-slate-900">
                      Question {String(q.number).padStart(2, '0')}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-medium text-slate-700">{q.chapterName}</span>
                    <span aria-hidden="true">·</span>
                    <span>{q.type}</span>
                    <span aria-hidden="true">·</span>
                    <span>{q.marksTag}</span>
                  </div>

                  {answered && (
                    <span
                      className={`font-semibold flex items-center gap-1 ${
                        isCorrect ? 'text-emerald-700' : 'text-rose-700'
                      }`}
                    >
                      {isCorrect ? (
                        <>
                          <Check className="w-3.5 h-3.5" /> Correct
                        </>
                      ) : (
                        <>
                          <X className="w-3.5 h-3.5" /> Missed · Review Move
                        </>
                      )}
                    </span>
                  )}
                </div>

                {/* Question Prompt */}
                <h2 className="text-[15px] sm:text-base font-semibold text-slate-900 leading-relaxed">
                  <MathText text={q.question} />
                </h2>

                {/* Options */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                  {q.options.map((opt, idx) => {
                    const selected = picked === idx;
                    const rightOpt = idx === q.correctIndex;

                    let style = 'bg-white border-slate-200 text-slate-800 hover:border-slate-400 hover:bg-slate-50';
                    if (answered) {
                      if (rightOpt) {
                        style = 'bg-emerald-50 border-emerald-400 text-emerald-950 font-medium';
                      } else if (selected && !rightOpt) {
                        style = 'bg-rose-50 border-rose-300 text-rose-900';
                      } else {
                        style = 'bg-slate-50/60 border-slate-200/70 text-slate-500';
                      }
                    }

                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => onSelectAnswer(q.id, idx)}
                        className={`text-left px-4 py-3 rounded-xl border text-sm flex items-start justify-between gap-3 transition-all ${style}`}
                      >
                        <span className="leading-snug">
                          <span className="font-mono text-xs mr-2 text-slate-400">
                            {String.fromCharCode(65 + idx)}.
                          </span>
                          <MathText text={opt} />
                        </span>
                        {answered && rightOpt && <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />}
                        {answered && selected && !rightOpt && <X className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />}
                      </button>
                    );
                  })}
                </div>

                {/* Tutor Explanation Toggle + Launch Chapter + Ask AI Teacher */}
                <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => toggleSolution(q.id)}
                    className="text-xs font-semibold text-[#0071E3] hover:text-[#005BB5] flex items-center gap-1.5"
                  >
                    {showSol ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                    {showSol ? 'Hide Tutor Explanation' : 'Show Me How To Solve This'}
                  </button>

                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={() => onLaunchChapter(q.chapterId)}
                      className="text-xs font-medium text-slate-600 hover:text-slate-900 flex items-center gap-1.5"
                    >
                      <BookOpen className="w-3.5 h-3.5" />
                      Study {q.chapterName}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        onAskAI(
                          `Help me understand and solve Drill Question ${q.number} (${q.chapterName} · ${q.type}) step by step:\n\n${q.question}`
                        )
                      }
                      className="px-3 py-1.5 rounded-xl bg-slate-900/90 hover:bg-[#0071E3] text-white text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap"
                    >
                      <GraduationCap className="w-3.5 h-3.5" />
                      Ask AI Teacher
                    </button>
                  </div>
                </div>

                {/* Expandable Tutor Walkthrough */}
                {showSol && (
                  <div className="p-4 sm:p-5 rounded-xl bg-slate-50/90 border border-slate-200/80 space-y-3 text-sm">
                    <div className="text-xs leading-relaxed text-slate-800">
                      <span className="font-bold text-[#0071E3]">Opening Trigger: </span>
                      <MathText text={q.openingTrigger} />
                    </div>
                    <div className="pt-2 border-t border-slate-200/70 space-y-2 text-xs sm:text-[13px] text-slate-700 leading-relaxed">
                      {q.solutionSteps.map((step, sIdx) => (
                        <div key={sIdx}>
                          <MathText text={step} />
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </motion.article>
            );
          })}
        </div>
      )}
        </>
      )}
    </div>
  );
};
