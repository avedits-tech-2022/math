import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  CheckCircle2,
  Circle,
  ChevronRight,
  ChevronDown,
  Languages,
  RotateCcw,
  Eye,
  BookOpen,
  Sliders,
  ListChecks,
  Sparkles,
  ArrowRight,
  ShieldAlert,
  Check,
  X,
  Layers,
  GraduationCap,
} from 'lucide-react';
import { CBSE_UNITS, ALL_CHAPTERS, getChapterById, getUnitById } from '../data/chapters';
import { getChapterPyqWalkthroughs } from '../data/repeatedPyqs';
import { DEFAULT_SUMS_PER_CHAPTER } from '../data/sumBank';
import { MathText, MathSegment } from './MathText';
import { MathVisualizer } from './visualizers/MathVisualizer';
import { ChapterSumBank } from './ChapterSumBank';
import { UserProgress } from '../types';

export type LessonStage = 1 | 2 | 3 | 4 | 5;

interface TeacherModeProps {
  selectedChapterId: string;
  onSelectChapter: (chapterId: string) => void;
  activeStage: LessonStage;
  onChangeStage: (stage: LessonStage) => void;
  revealedSteps: number;
  onChangeRevealedSteps: (steps: number) => void;
  progress: UserProgress;
  onToggleChapterComplete: (chapterId: string) => void;
  onAnswerMiniCheck: (questionId: string, optionIdx: number, chapterId: string) => void;
  onToggleTanglish: () => void;
  onChangeChapterSumCount: (chapterId: string, count: number) => void;
  onToggleSolvedSum: (sumId: string) => void;
  onAnswerPracticeMcq: (sumId: string, optionIdx: number, isCorrect: boolean) => void;
  onResetChapterSums: (chapterId: string) => void;
  onAskAI: (prompt: string) => void;
}

const STAGES: Array<{ id: LessonStage; short: string; label: string; icon: React.ComponentType<{ className?: string }> }> = [
  { id: 1, short: '01 · Zero-Level Intuition', label: 'Start From Zero', icon: BookOpen },
  { id: 2, short: '02 · Visual Explorer', label: 'Visual Explorer', icon: Sliders },
  { id: 3, short: '03 · Guided PYQ Steps', label: 'Step-by-Step PYQ', icon: ListChecks },
  { id: 4, short: '04 · Opening Move Check', label: 'Mini-Check', icon: Sparkles },
  { id: 5, short: '05 · Practice Sums', label: 'Sums (20–80)', icon: Layers },
];

export const TeacherMode: React.FC<TeacherModeProps> = ({
  selectedChapterId,
  onSelectChapter,
  activeStage,
  onChangeStage,
  revealedSteps,
  onChangeRevealedSteps,
  progress,
  onToggleChapterComplete,
  onAnswerMiniCheck,
  onToggleTanglish,
  onChangeChapterSumCount,
  onToggleSolvedSum,
  onAnswerPracticeMcq,
  onResetChapterSums,
  onAskAI,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activePyqIndex, setActivePyqIndex] = useState(0);
  const [completedPyqIds, setCompletedPyqIds] = useState<string[]>(() => {
    try {
      const saved = window.localStorage.getItem('mathsmentor12_completed_pyqs_v1');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // ignore storage read errors
    }
    return [];
  });

  const chapter = getChapterById(selectedChapterId);
  const unit = getUnitById(chapter.unitId);
  const isTanglish = progress.tanglishDefault;
  const isCompleted = progress.completedChapters.includes(chapter.id);

  // All repeatedly asked CBSE Board PYQ archetypes for this chapter
  const chapterPyqs = getChapterPyqWalkthroughs(chapter);
  const safePyqIndex = activePyqIndex < chapterPyqs.length ? activePyqIndex : 0;
  const activePyq = chapterPyqs[safePyqIndex];

  // Reset selected PYQ archetype whenever the user switches chapter
  useEffect(() => {
    setActivePyqIndex(0);
  }, [selectedChapterId]);

  // Mark an archetype walked-through when all its steps are revealed
  useEffect(() => {
    const pyqId = activePyq.id;
    if (pyqId && revealedSteps >= activePyq.steps.length && activePyq.steps.length > 0) {
      setCompletedPyqIds((prev) => {
        if (prev.includes(pyqId)) return prev;
        const next = [...prev, pyqId];
        try {
          window.localStorage.setItem('mathsmentor12_completed_pyqs_v1', JSON.stringify(next));
        } catch {
          // ignore storage write errors
        }
        return next;
      });
    }
  }, [revealedSteps, activePyq]);

  // Calculate total marks mastered out of 80
  const masteredMarks = ALL_CHAPTERS.reduce(
    (sum, c) => (progress.completedChapters.includes(c.id) ? sum + c.approxMarks : sum),
    0
  );

  const currentChapterIndex = ALL_CHAPTERS.findIndex((c) => c.id === chapter.id);
  const nextChapter = ALL_CHAPTERS[(currentChapterIndex + 1) % ALL_CHAPTERS.length];

  const earnedPyqMarks = activePyq.steps
    .slice(0, revealedSteps)
    .reduce((sum, s) => sum + s.marks, 0);

  const handleSelectChapter = (id: string) => {
    onSelectChapter(id);
    onChangeStage(1);
    onChangeRevealedSteps(0);
    setActivePyqIndex(0);
    setMobileMenuOpen(false);
  };

  const handleSelectPyqArchetype = (idx: number) => {
    setActivePyqIndex(idx);
    onChangeRevealedSteps(0);
  };

  return (
    <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-8">
      {/* Mobile Chapter Selector Bar */}
      <div className="lg:hidden mb-4">
        <button
          type="button"
          onClick={() => setMobileMenuOpen((o) => !o)}
          className="w-full glass-panel rounded-xl px-4 py-3 flex items-center justify-between text-left"
        >
          <div>
            <div className="text-xs text-slate-500">
              {unit.roman} · {unit.name} · {unit.weightage} Marks
            </div>
            <div className="text-sm font-semibold text-slate-900">
              Ch {chapter.number}: {chapter.title}
            </div>
          </div>
          <ChevronDown
            className={`w-5 h-5 text-slate-500 transition-transform ${mobileMenuOpen ? 'rotate-180' : ''}`}
          />
        </button>

        {mobileMenuOpen && (
          <div className="mt-2 glass-panel rounded-2xl p-3 max-h-[60vh] overflow-y-auto space-y-4">
            {CBSE_UNITS.map((u) => (
              <div key={u.id}>
                <div className="px-2 pb-1.5 flex items-center justify-between text-xs font-semibold text-slate-500">
                  <span>{u.name}</span>
                  <span className="font-mono tabular-nums">{u.weightage}M</span>
                </div>
                <div className="space-y-1">
                  {u.chapterIds.map((cid) => {
                    const ch = getChapterById(cid);
                    const active = ch.id === chapter.id;
                    const done = progress.completedChapters.includes(ch.id);
                    return (
                      <button
                        key={ch.id}
                        type="button"
                        onClick={() => handleSelectChapter(ch.id)}
                        className={`w-full px-3 py-2 rounded-xl text-left text-sm flex items-center justify-between transition-colors ${
                          active
                            ? 'bg-[#0071E3] text-white font-medium'
                            : 'text-slate-700 hover:bg-slate-100'
                        }`}
                      >
                        <span className="truncate pr-2">
                          Ch {ch.number} · {ch.shortTitle}
                        </span>
                        {done && (
                          <CheckCircle2
                            className={`w-4 h-4 shrink-0 ${active ? 'text-white' : 'text-emerald-600'}`}
                          />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
        {/* Desktop Chapter Sidebar (2026–27 CBSE Unit Weightage Order) */}
        <aside className="hidden lg:block lg:col-span-3 sticky top-20">
          <div className="glass-panel rounded-2xl p-4 space-y-5">
            {/* Syllabus Readiness Summary */}
            <div className="pb-4 border-b border-slate-200/70">
              <div className="flex items-baseline justify-between">
                <h2 className="text-sm font-semibold text-slate-900">CBSE 2026–27 Syllabus</h2>
                <span className="text-xs font-mono tabular-nums font-semibold text-[#0071E3]">
                  {masteredMarks} / 80M
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">13 NCERT Chapters · Ordered by Board Weightage</p>
              <div className="mt-3 h-1.5 w-full bg-slate-200/80 rounded-full overflow-hidden">
                <div
                  className="h-full bg-[#0071E3] rounded-full transition-all duration-300"
                  style={{ width: `${Math.min(100, (masteredMarks / 80) * 100)}%` }}
                />
              </div>
            </div>

            {/* Chapters Grouped by Unit */}
            <div className="space-y-4 max-h-[calc(100vh-14rem)] overflow-y-auto pr-1">
              {CBSE_UNITS.map((u) => (
                <div key={u.id}>
                  <div className="px-2 pb-1.5 flex items-center justify-between text-xs text-slate-500">
                    <span className="font-semibold text-slate-600">{u.name}</span>
                    <span className="font-mono tabular-nums text-slate-500">{u.weightage}M</span>
                  </div>
                  <div className="space-y-0.5">
                    {u.chapterIds.map((cid) => {
                      const ch = getChapterById(cid);
                      const active = ch.id === chapter.id;
                      const done = progress.completedChapters.includes(ch.id);
                      return (
                        <button
                          key={ch.id}
                          type="button"
                          onClick={() => handleSelectChapter(ch.id)}
                          className={`w-full px-3 py-2 rounded-xl text-left text-[13px] flex items-center justify-between gap-2 transition-colors ${
                            active
                              ? 'bg-[#0071E3] text-white font-medium shadow-xs'
                              : 'text-slate-700 hover:bg-slate-100/90'
                          }`}
                        >
                          <span className="truncate">
                            <span className={`font-mono text-xs mr-1.5 ${active ? 'text-sky-100' : 'text-slate-400'}`}>
                              {String(ch.number).padStart(2, '0')}
                            </span>
                            {ch.shortTitle}
                          </span>
                          <span className="flex items-center gap-1.5 shrink-0">
                            <span className={`font-mono text-[11px] tabular-nums ${active ? 'text-sky-100' : 'text-slate-400'}`}>
                              {ch.approxMarks}M
                            </span>
                            {done ? (
                              <CheckCircle2 className={`w-3.5 h-3.5 ${active ? 'text-white' : 'text-emerald-600'}`} />
                            ) : (
                              <Circle className={`w-3.5 h-3.5 ${active ? 'text-sky-200/70' : 'text-slate-300'}`} />
                            )}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </aside>

        {/* Main 4-Stage Guided Teaching Workspace */}
        <section className="lg:col-span-9 space-y-6">
          {/* Chapter Title Header Card */}
          <div className="glass-panel rounded-2xl p-6">
            <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                  <span>{unit.roman}</span>
                  <span aria-hidden="true">·</span>
                  <span>{unit.name} ({unit.weightage} Marks)</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums text-slate-700">Chapter ~{chapter.approxMarks} Marks</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-medium text-[#0071E3]">{chapter.examPriority}</span>
                </div>
                <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
                  Chapter {chapter.number}: {chapter.title}
                </h1>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                <button
                  type="button"
                  onClick={onToggleTanglish}
                  className={`px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 border transition-all whitespace-nowrap ${
                    isTanglish
                      ? 'bg-slate-900 text-white border-slate-900'
                      : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  <Languages className="w-4 h-4" />
                  {isTanglish ? 'Tanglish Mode: ON' : 'Switch to Simple Tanglish'}
                </button>

                <button
                  type="button"
                  onClick={() => onToggleChapterComplete(chapter.id)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 border transition-colors whitespace-nowrap ${
                    isCompleted
                      ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                      : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <CheckCircle2 className={`w-4 h-4 ${isCompleted ? 'text-emerald-600' : 'text-slate-400'}`} />
                  {isCompleted ? 'Mastered' : 'Mark Learned'}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onAskAI(
                      `I'm studying Chapter ${chapter.number}: ${chapter.title}. Can you teach me this chapter from zero level and check if I understand the opening move?`
                    )
                  }
                  className="px-3.5 py-2 rounded-xl bg-[#0071E3] hover:bg-[#0062C4] text-white text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap shadow-xs"
                >
                  <GraduationCap className="w-4 h-4" />
                  Ask AI Teacher
                </button>
              </div>
            </div>

            {/* 5-Stage Segmented Flow Control with Liquid Spring Indicator */}
            <div className="mt-6 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-1.5 p-1.5 bg-slate-200/55 backdrop-blur-md rounded-xl">
              {STAGES.map((st) => {
                const Icon = st.icon;
                const active = activeStage === st.id;
                return (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => onChangeStage(st.id)}
                    className={`relative px-3 py-2.5 rounded-lg text-xs font-medium flex items-center justify-center gap-2 transition-colors whitespace-nowrap cursor-pointer ${
                      active ? 'text-slate-950 font-semibold' : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="teacherStageGlassPill"
                        transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                        className="absolute inset-0 bg-white/95 rounded-lg shadow-xs border border-white"
                      />
                    )}
                    <Icon className={`relative z-10 w-3.5 h-3.5 shrink-0 ${active ? 'text-[#0071E3]' : 'text-slate-400'}`} />
                    <span className="relative z-10 truncate">{st.id}. {st.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <AnimatePresence mode="wait">
          {/* ===================================================================
              STAGE 1: EXPLAIN LIKE I'M STARTING FROM ZERO (INTUITION CARD)
             =================================================================== */}
          {activeStage === 1 && (
            <motion.div
              key={`${chapter.id}-stage-1`}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              className="space-y-6"
            >
              <div className="glass-panel rounded-2xl p-6 sm:p-7 space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-200/70">
                  <div>
                    <div className="text-xs font-medium text-[#0071E3]">
                      Stage 1 · Explain Like I’m Starting From Zero
                    </div>
                    <h2 className="text-xl font-bold text-slate-900 mt-1">
                      {chapter.intuition.hookTitle}
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={onToggleTanglish}
                    className="self-start sm:self-auto px-3.5 py-2 rounded-xl text-xs font-semibold border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-800 flex items-center gap-2 whitespace-nowrap transition-colors"
                  >
                    <Languages className="w-3.5 h-3.5 text-[#0071E3]" />
                    {isTanglish ? 'Switch back to Crisp English' : 'Switch to Simple Tanglish Explanation'}
                  </button>
                </div>

                {/* Real-world intuition prose */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2.5">
                    <h3 className="text-sm font-semibold text-slate-900">
                      {isTanglish ? 'Real-World Picture (Tanglish)' : 'Real-World Intuition'}
                    </h3>
                    <p className="text-[15px] leading-relaxed text-slate-700">
                      <MathText
                        text={isTanglish ? chapter.intuition.tanglishAnalogy : chapter.intuition.englishAnalogy}
                      />
                    </p>
                  </div>

                  <div className="space-y-2.5">
                    <h3 className="text-sm font-semibold text-slate-900">
                      {isTanglish ? 'Thursday Exam Core Idea (Tanglish)' : 'What It Means for Thursday’s Exam'}
                    </h3>
                    <p className="text-[15px] leading-relaxed text-slate-700">
                      <MathText
                        text={isTanglish ? chapter.intuition.tanglishCore : chapter.intuition.englishCore}
                      />
                    </p>
                  </div>
                </div>

                {/* Golden Opening Move Callout */}
                <div className="p-4 sm:p-5 rounded-xl bg-slate-900 text-slate-100 space-y-1.5">
                  <div className="text-xs font-semibold text-sky-300">
                    Golden Opening Move Trigger
                  </div>
                  <p className="text-sm leading-relaxed text-slate-200">
                    <MathText text={chapter.intuition.openingMoveRule} className="text-slate-100 [&_.katex]:text-white" />
                  </p>
                </div>

                {/* Key Formulas Grid */}
                <div className="space-y-3 pt-2">
                  <h3 className="text-sm font-semibold text-slate-900">Essential Chapter Formulas</h3>
                  <div className="grid grid-cols-1 gap-3">
                    {chapter.keyFormulas.map((f) => (
                      <div
                        key={f.label}
                        className="p-4 rounded-xl bg-slate-50/90 border border-slate-200/70 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                      >
                        <div className="space-y-1">
                          <div className="text-xs font-semibold text-slate-800">{f.label}</div>
                          <div className="text-xs text-slate-500">{f.note}</div>
                        </div>
                        <div className="bg-white px-4 py-2 rounded-lg border border-slate-200/70 overflow-x-auto">
                          <MathSegment latex={f.latex} />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* 2026–27 Syllabus Guardrail */}
                <div className="pt-4 border-t border-slate-200/70 grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div className="space-y-2">
                    <div className="text-xs font-semibold text-emerald-700">
                      In 2026–27 CBSE Syllabus (Focus Here)
                    </div>
                    <ul className="space-y-1.5 text-xs text-slate-700">
                      {chapter.syllabusIn.map((item) => (
                        <li key={item} className="flex items-start gap-2">
                          <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                          <span><MathText text={item} /></span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="space-y-2">
                    <div className="text-xs font-semibold text-rose-700 flex items-center gap-1.5">
                      <ShieldAlert className="w-3.5 h-3.5" />
                      Deleted Topics (Do NOT Waste Time!)
                    </div>
                    <ul className="space-y-1.5 text-xs text-slate-600">
                      {chapter.syllabusDeleted.map((item) => (
                        <li key={item} className="flex items-start gap-2">
                          <X className="w-3.5 h-3.5 text-rose-500 shrink-0 mt-0.5" />
                          <span><MathText text={item} /></span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() =>
                    onAskAI(
                      `I'm on Stage 1 of Chapter ${chapter.number}: ${chapter.title}. Explain "${chapter.intuition.hookTitle}" with an even simpler real-life example and test me with 1 easy warm-up question!`
                    )
                  }
                  className="px-4 py-2.5 rounded-xl bg-white/80 hover:bg-white border border-slate-200/80 text-slate-800 text-xs font-semibold flex items-center gap-2 transition-colors"
                >
                  <GraduationCap className="w-4 h-4 text-[#0071E3]" />
                  Ask AI Teacher to Explain Differently
                </button>

                <button
                  type="button"
                  onClick={() => onChangeStage(2)}
                  className="px-5 py-2.5 rounded-xl bg-[#0071E3] hover:bg-[#0062C4] text-white text-sm font-semibold flex items-center gap-2 transition-colors"
                >
                  Next: Interactive Visual Explorer
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </motion.div>
          )}

          {/* ===================================================================
              STAGE 2: INTERACTIVE FORMULA & VISUAL EXPLORER
             =================================================================== */}
          {activeStage === 2 && (
            <motion.div
              key={`${chapter.id}-stage-2`}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              className="space-y-6"
            >
              <div className="glass-panel rounded-2xl p-6 space-y-5">
                <div className="pb-4 border-b border-slate-200/70">
                  <div className="text-xs font-medium text-[#0071E3]">
                    Stage 2 · Interactive Formula &amp; Visual Explorer
                  </div>
                  <h2 className="text-xl font-bold text-slate-900 mt-1">
                    Manipulate the math live — see why the formula works
                  </h2>
                  <p className="text-sm text-slate-600 mt-1">
                    Drag the sliders or click vertices below to test edge cases before solving Thursday’s board question.
                  </p>
                </div>

                <MathVisualizer type={chapter.visualizer} />
              </div>

              <div className="flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => onChangeStage(1)}
                  className="px-4 py-2.5 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-sm font-medium"
                >
                  Back to Intuition
                </button>
                <button
                  type="button"
                  onClick={() => onChangeStage(3)}
                  className="px-5 py-2.5 rounded-xl bg-[#0071E3] hover:bg-[#0062C4] text-white text-sm font-semibold flex items-center gap-2 transition-colors"
                >
                  Next: Guided PYQ Walkthrough
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </motion.div>
          )}

          {/* ===================================================================
              STAGE 3: GUIDED STEP-BY-STEP REPEATED BOARD PYQ WALKTHROUGHS
             =================================================================== */}
          {activeStage === 3 && (
            <motion.div
              key={`${chapter.id}-stage-3`}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              className="space-y-6"
            >
              {/* Repeated Board Question Archetypes Selector */}
              <div className="glass-panel rounded-2xl p-5 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <div className="text-xs font-semibold text-[#0071E3]">
                      Stage 3 · Most Repeated CBSE Board Question Types
                    </div>
                    <h2 className="text-base sm:text-lg font-bold text-slate-900 mt-0.5">
                      Master all {chapterPyqs.length} high-frequency board patterns for Chapter {chapter.number}
                    </h2>
                  </div>
                  <div className="text-xs font-mono tabular-nums text-slate-500">
                    Walked through:{' '}
                    <span className="font-semibold text-slate-900">
                      {chapterPyqs.filter((p) => p.id && completedPyqIds.includes(p.id)).length} / {chapterPyqs.length}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                  {chapterPyqs.map((pyqItem, idx) => {
                    const isSelected = idx === safePyqIndex;
                    const isDone = pyqItem.id ? completedPyqIds.includes(pyqItem.id) : false;
                    return (
                      <button
                        key={pyqItem.id ?? idx}
                        type="button"
                        onClick={() => handleSelectPyqArchetype(idx)}
                        className={`text-left p-3.5 rounded-xl border transition-all cursor-pointer flex flex-col justify-between gap-2 ${
                          isSelected
                            ? 'bg-[#0071E3] text-white border-[#0071E3] shadow-sm'
                            : 'bg-white/75 hover:bg-white text-slate-800 border-slate-200/80 hover:border-slate-300'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <span
                            className={`font-mono text-[11px] font-semibold tabular-nums ${
                              isSelected ? 'text-sky-100' : 'text-[#0071E3]'
                            }`}
                          >
                            TYPE {String(idx + 1).padStart(2, '0')} · {pyqItem.frequencyTag ?? `${pyqItem.totalMarks}M`}
                          </span>
                          {isDone ? (
                            <CheckCircle2
                              className={`w-4 h-4 shrink-0 ${isSelected ? 'text-white' : 'text-emerald-600'}`}
                            />
                          ) : (
                            <Circle
                              className={`w-4 h-4 shrink-0 ${isSelected ? 'text-sky-200/70' : 'text-slate-300'}`}
                            />
                          )}
                        </div>
                        <div
                          className={`text-[13px] font-semibold leading-snug ${
                            isSelected ? 'text-white' : 'text-slate-900'
                          }`}
                        >
                          {pyqItem.archetypeTitle ?? `Board Question #${idx + 1}`}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Active PYQ Walkthrough Card */}
              <AnimatePresence mode="wait">
                <motion.div
                  key={`${chapter.id}-pyq-${activePyq.id ?? safePyqIndex}`}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                  className="glass-panel rounded-2xl p-6 space-y-6"
                >
                  {/* Question Header */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-200/70">
                    <div>
                      <div className="text-xs font-medium text-[#0071E3]">
                        Type {safePyqIndex + 1} of {chapterPyqs.length} · {activePyq.yearTag}
                      </div>
                      <h3 className="text-lg font-bold text-slate-900 mt-1">
                        {activePyq.archetypeTitle ?? `Board Question (${activePyq.totalMarks} Marks)`}
                      </h3>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      <div className="text-right">
                        <div className="text-[11px] text-slate-500">Step Marks Unlocked</div>
                        <div className="font-mono tabular-nums text-sm font-bold text-emerald-700">
                          {earnedPyqMarks.toFixed(1)} / {activePyq.totalMarks} Marks
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Question Prompt */}
                  <div className="p-5 rounded-xl bg-slate-50/90 border border-slate-200/80 space-y-3">
                    <p className="text-[15px] leading-relaxed font-medium text-slate-900">
                      <MathText text={activePyq.questionText} />
                    </p>
                    <div className="pt-2.5 border-t border-slate-200/70 text-xs text-slate-600">
                      <span className="font-semibold text-[#0071E3]">Exam Trigger: </span>
                      <MathText text={activePyq.givenTrigger} />
                    </div>
                  </div>

                  {/* Controls for Step Reveal */}
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-2.5">
                      {revealedSteps < activePyq.steps.length ? (
                        <button
                          type="button"
                          onClick={() => onChangeRevealedSteps(revealedSteps + 1)}
                          className="px-5 py-2.5 rounded-xl bg-[#0071E3] hover:bg-[#0062C4] text-white text-sm font-semibold flex items-center gap-2 shadow-xs transition-colors cursor-pointer"
                        >
                          {revealedSteps === 0
                            ? 'Teach Me Step 1'
                            : `Reveal Step ${revealedSteps + 1} of ${activePyq.steps.length}`}
                          <ChevronRight className="w-4 h-4" />
                        </button>
                      ) : (
                        <div className="flex flex-wrap items-center gap-2.5">
                          <span className="text-sm font-semibold text-emerald-700 flex items-center gap-1.5">
                            <CheckCircle2 className="w-4 h-4" />
                            All {activePyq.totalMarks} Marks Walked Through!
                          </span>
                          {safePyqIndex < chapterPyqs.length - 1 && (
                            <button
                              type="button"
                              onClick={() => handleSelectPyqArchetype(safePyqIndex + 1)}
                              className="px-4 py-2 rounded-xl bg-[#0071E3] hover:bg-[#0062C4] text-white text-xs font-semibold flex items-center gap-1.5 shadow-xs transition-colors cursor-pointer"
                            >
                              Next Repeated Type ({safePyqIndex + 2}/{chapterPyqs.length})
                              <ArrowRight className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      )}

                      {revealedSteps < activePyq.steps.length && (
                        <button
                          type="button"
                          onClick={() => onChangeRevealedSteps(activePyq.steps.length)}
                          className="px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-medium flex items-center gap-1.5 cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          Reveal All Steps
                        </button>
                      )}

                      {revealedSteps > 0 && (
                        <button
                          type="button"
                          onClick={() => onChangeRevealedSteps(0)}
                          className="px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-slate-600 text-xs font-medium flex items-center gap-1.5 cursor-pointer"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                          Reset
                        </button>
                      )}
                    </div>

                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() =>
                          onAskAI(
                            `Teach me this repeatedly asked ${activePyq.totalMarks}-mark CBSE PYQ from Chapter ${chapter.number} (${activePyq.archetypeTitle ?? 'Board Question'}): "${activePyq.questionText}". Walk me through Step ${Math.max(1, revealedSteps)} interactively and give me a quick check question to make sure I don't make exam mistakes!`
                          )
                        }
                        className="px-3 py-2 rounded-xl bg-slate-900/90 hover:bg-[#0071E3] text-white text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer"
                      >
                        <GraduationCap className="w-3.5 h-3.5" />
                        Ask AI About This Question
                      </button>
                      <button
                        type="button"
                        onClick={onToggleTanglish}
                        className="text-xs font-medium text-slate-600 hover:text-slate-900 flex items-center gap-1.5 cursor-pointer"
                      >
                        <Languages className="w-3.5 h-3.5 text-[#0071E3]" />
                        {isTanglish ? 'Why-box: Tanglish' : 'Why-box: English'}
                      </button>
                    </div>
                  </div>

                  {/* Step-by-Step Revealed Cards */}
                  {revealedSteps === 0 ? (
                    <div className="py-10 text-center border border-dashed border-slate-300 rounded-2xl bg-white/60 space-y-2">
                      <p className="text-sm font-medium text-slate-700">
                        Try spotting Step 1 in your head for 20 seconds — or hit “Teach Me Step 1” above!
                      </p>
                      <p className="text-xs text-slate-500">
                        Each click reveals ONE step + “Why did we do this?” + exact CBSE marking scheme points.
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {activePyq.steps.slice(0, revealedSteps).map((st) => (
                        <motion.div
                          key={`${activePyq.id ?? safePyqIndex}-step-${st.stepNumber}`}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                          className="p-5 rounded-xl bg-white/90 border border-slate-200/90 space-y-3 shadow-xs"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <h4 className="text-sm font-bold text-slate-900">
                              Step {st.stepNumber}. {st.title}
                            </h4>
                            <span className="text-xs font-mono font-semibold text-emerald-700 tabular-nums">
                              [{st.markingTag}]
                            </span>
                          </div>

                          <div className="px-4 py-2.5 rounded-lg bg-slate-50 border border-slate-200/60 overflow-x-auto">
                            <MathSegment display latex={st.math} />
                          </div>

                          <div className="p-3.5 rounded-lg bg-sky-50/75 border border-sky-200/70 text-xs leading-relaxed text-slate-700">
                            <span className="font-semibold text-[#0071E3]">
                              Why did we do this? {isTanglish ? '(Tanglish) ' : ''}
                            </span>
                            <MathText text={isTanglish ? st.whyTanglish : st.whyEnglish} />
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  )}
                </motion.div>
              </AnimatePresence>

              <div className="flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => onChangeStage(2)}
                  className="px-4 py-2.5 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-sm font-medium cursor-pointer"
                >
                  Back to Visual Explorer
                </button>
                <button
                  type="button"
                  onClick={() => onChangeStage(4)}
                  className="px-5 py-2.5 rounded-xl bg-[#0071E3] hover:bg-[#0062C4] text-white text-sm font-semibold flex items-center gap-2 transition-colors cursor-pointer"
                >
                  Next: Spot the Opening Move Check
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </motion.div>
          )}

          {/* ===================================================================
              STAGE 4: "SPOT THE OPENING MOVE" 2-QUESTION MINI-CHECK
             =================================================================== */}
          {activeStage === 4 && (
            <motion.div
              key={`${chapter.id}-stage-4`}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              className="space-y-6"
            >
              <div className="glass-panel rounded-2xl p-6 space-y-6">
                <div className="pb-4 border-b border-slate-200/70">
                  <div className="text-xs font-medium text-[#0071E3]">
                    Stage 4 · Spot the Opening Move Mini-Check
                  </div>
                  <h2 className="text-xl font-bold text-slate-900 mt-1">
                    2-Question Trigger Verification for Chapter {chapter.number}
                  </h2>
                  <p className="text-sm text-slate-600 mt-1">
                    Answer both questions to lock in this chapter’s exam trigger and mark it mastered.
                  </p>
                </div>

                <div className="space-y-5">
                  {chapter.miniCheck.map((q, qIdx) => {
                    const picked = progress.miniCheckAnswers[q.id];
                    const answered = picked !== undefined;
                    const isCorrect = picked === q.correctIndex;

                    return (
                      <div key={q.id} className="p-5 rounded-xl bg-white border border-slate-200/90 space-y-4">
                        <div className="text-sm font-semibold text-slate-900 leading-relaxed">
                          <span className="font-mono text-slate-400 mr-2">Q{qIdx + 1}.</span>
                          <MathText text={q.prompt} />
                        </div>

                        <div className="grid grid-cols-1 gap-2">
                          {q.options.map((opt, oIdx) => {
                            const selected = picked === oIdx;
                            const correctOpt = oIdx === q.correctIndex;

                            let btnStyle =
                              'bg-slate-50/80 border-slate-200 text-slate-800 hover:bg-slate-100';
                            if (answered) {
                              if (correctOpt) {
                                btnStyle = 'bg-emerald-50 border-emerald-400 text-emerald-950 font-medium';
                              } else if (selected && !correctOpt) {
                                btnStyle = 'bg-rose-50 border-rose-300 text-rose-900';
                              } else {
                                btnStyle = 'bg-slate-50/50 border-slate-200/60 text-slate-500';
                              }
                            }

                            return (
                              <button
                                key={oIdx}
                                type="button"
                                onClick={() => onAnswerMiniCheck(q.id, oIdx, chapter.id)}
                                className={`w-full text-left px-4 py-3 rounded-xl border text-sm flex items-start justify-between gap-3 transition-all ${btnStyle}`}
                              >
                                <span className="leading-snug">
                                  <span className="font-mono text-xs mr-2.5 text-slate-400">
                                    {String.fromCharCode(65 + oIdx)}.
                                  </span>
                                  <MathText text={opt} />
                                </span>
                                {answered && correctOpt && (
                                  <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                                )}
                                {answered && selected && !correctOpt && (
                                  <X className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                                )}
                              </button>
                            );
                          })}
                        </div>

                        {answered && (
                          <div
                            className={`p-3.5 rounded-xl text-xs leading-relaxed border ${
                              isCorrect
                                ? 'bg-emerald-50/70 border-emerald-200 text-emerald-900'
                                : 'bg-amber-50/80 border-amber-200 text-amber-950'
                            }`}
                          >
                            <span className="font-semibold">
                              {isCorrect ? 'Correct Trigger! ' : 'Not quite — Review Opening Move: '}
                            </span>
                            <MathText text={q.explanation} />
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => onChangeStage(3)}
                  className="px-4 py-2.5 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-sm font-medium"
                >
                  Back to PYQ Walkthrough
                </button>
                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => onChangeStage(5)}
                    className="px-5 py-2.5 rounded-xl bg-[#0071E3] hover:bg-[#0062C4] text-white text-sm font-semibold flex items-center gap-2 transition-colors"
                  >
                    Practice {progress.chapterSumCounts?.[chapter.id] ?? DEFAULT_SUMS_PER_CHAPTER} Sums (Up to 80)
                    <ArrowRight className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSelectChapter(nextChapter.id)}
                    className="px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold flex items-center gap-2 transition-colors"
                  >
                    Next: Ch {nextChapter.number}
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </motion.div>
          )}

          {/* ===================================================================
              STAGE 5: CHAPTER PRACTICE SUMS BANK (20 TO 80 SUMS PER CHAPTER)
             =================================================================== */}
          {activeStage === 5 && (
            <motion.div
              key={`${chapter.id}-stage-5`}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              className="space-y-6"
            >
              <ChapterSumBank
                chapterId={chapter.id}
                sumCount={progress.chapterSumCounts?.[chapter.id] ?? DEFAULT_SUMS_PER_CHAPTER}
                onChangeSumCount={onChangeChapterSumCount}
                solvedSumIds={progress.solvedPracticeSums ?? []}
                mcqAnswers={progress.practiceSumMcqAnswers ?? {}}
                onToggleSolvedSum={onToggleSolvedSum}
                onAnswerMcq={onAnswerPracticeMcq}
                onResetChapterSums={onResetChapterSums}
                onAskAI={onAskAI}
              />

              <div className="flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => onChangeStage(4)}
                  className="px-4 py-2.5 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-sm font-medium"
                >
                  Back to Mini-Check
                </button>
                <button
                  type="button"
                  onClick={() => handleSelectChapter(nextChapter.id)}
                  className="px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold flex items-center gap-2 transition-colors"
                >
                  Continue to Ch {nextChapter.number}: {nextChapter.shortTitle}
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </motion.div>
          )}
          </AnimatePresence>
        </section>
      </div>
    </div>
  );
};
