import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Sparkles,
  CheckCircle2,
  Circle,
  ChevronRight,
  Eye,
  RotateCcw,
  Trash2,
  Languages,
  GraduationCap,
  PenTool,
  AlertTriangle,
  Check,
  X,
  Zap,
  RefreshCw,
  ShieldAlert,
} from 'lucide-react';
import { getChapterById, getUnitById } from '../data/chapters';
import { getChapterPyqWalkthroughs } from '../data/repeatedPyqs';
import { AiGeneratedPyq, AiPyqDifficulty, AiPyqFormat } from '../types';
import { MathText, MathSegment } from './MathText';

const VAULT_STORAGE_KEY = 'mathsmentor12_ai_pyq_vault_v1';
const MASTERED_STORAGE_KEY = 'mathsmentor12_ai_pyq_mastered_v1';
const QUIZ_STORAGE_KEY = 'mathsmentor12_ai_pyq_quiz_v1';

interface AiPyqGeneratorProps {
  chapterId: string;
  tanglishDefault: boolean;
  onToggleTanglish: () => void;
  onAskAI: (prompt: string) => void;
  onOpenWhiteboard?: () => void;
}

const FORMAT_OPTIONS: Array<{ id: AiPyqFormat; label: string }> = [
  { id: 'mixed', label: 'Mixed Board Paper' },
  { id: '5m-long', label: '5M Long Answer' },
  { id: '4m-case', label: '4M Case Study' },
  { id: '3m-short', label: '3M Short Answer' },
  { id: '1m-mcq', label: '1M MCQ / A-R' },
];

const DIFFICULTY_OPTIONS: Array<{ id: AiPyqDifficulty; label: string }> = [
  { id: 'board-standard', label: 'Board Standard' },
  { id: 'tricky-pyq', label: 'Tricky PYQ' },
  { id: 'hots-exemplar', label: 'HOTS / Exemplar' },
];

const COUNT_OPTIONS = [1, 3, 5] as const;

export const AiPyqGenerator: React.FC<AiPyqGeneratorProps> = ({
  chapterId,
  tanglishDefault,
  onToggleTanglish,
  onAskAI,
  onOpenWhiteboard,
}) => {
  const chapter = getChapterById(chapterId);
  const unit = getUnitById(chapter.unitId);

  // Persistent vault of AI-generated PYQs grouped by chapterId
  const [vaultByChapter, setVaultByChapter] = useState<Record<string, AiGeneratedPyq[]>>(() => {
    try {
      const saved = window.localStorage.getItem(VAULT_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && typeof parsed === 'object') return parsed as Record<string, AiGeneratedPyq[]>;
      }
    } catch {
      // ignore read errors
    }
    return {};
  });

  // Persistent mastered AI PYQ IDs
  const [masteredIds, setMasteredIds] = useState<string[]>(() => {
    try {
      const saved = window.localStorage.getItem(MASTERED_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed as string[];
      }
    } catch {
      // ignore
    }
    return [];
  });

  // Persistent opening-move quiz answers keyed by questionId
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>(() => {
    try {
      const saved = window.localStorage.getItem(QUIZ_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && typeof parsed === 'object') return parsed as Record<string, number>;
      }
    } catch {
      // ignore
    }
    return {};
  });

  // Per-question revealed step counts (session UI state)
  const [revealedStepsMap, setRevealedStepsMap] = useState<Record<string, number>>({});

  // Generator controls
  const [format, setFormat] = useState<AiPyqFormat>('mixed');
  const [difficulty, setDifficulty] = useState<AiPyqDifficulty>('tricky-pyq');
  const [count, setCount] = useState<number>(3);
  const [focusHint, setFocusHint] = useState<string>('');
  const [filterMode, setFilterMode] = useState<'all' | 'unsolved' | 'mastered'>('all');

  // Async generation state
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [lastBatchIds, setLastBatchIds] = useState<string[]>([]);

  // Reset focusHint and error when switching chapters
  useEffect(() => {
    setFocusHint('');
    setErrorMessage(null);
  }, [chapterId]);

  // Persist vault
  useEffect(() => {
    try {
      window.localStorage.setItem(VAULT_STORAGE_KEY, JSON.stringify(vaultByChapter));
    } catch {
      // ignore quota error
    }
  }, [vaultByChapter]);

  // Persist mastered IDs
  useEffect(() => {
    try {
      window.localStorage.setItem(MASTERED_STORAGE_KEY, JSON.stringify(masteredIds));
    } catch {
      // ignore
    }
  }, [masteredIds]);

  // Persist quiz answers
  useEffect(() => {
    try {
      window.localStorage.setItem(QUIZ_STORAGE_KEY, JSON.stringify(quizAnswers));
    } catch {
      // ignore
    }
  }, [quizAnswers]);

  const chapterQuestions = useMemo(
    () => vaultByChapter[chapter.id] ?? [],
    [vaultByChapter, chapter.id]
  );

  const masteredInChapter = useMemo(
    () => chapterQuestions.filter((q) => masteredIds.includes(q.id)).length,
    [chapterQuestions, masteredIds]
  );

  const filteredQuestions = useMemo(() => {
    return chapterQuestions.filter((q) => {
      const done = masteredIds.includes(q.id);
      if (filterMode === 'mastered') return done;
      if (filterMode === 'unsolved') return !done;
      return true;
    });
  }, [chapterQuestions, masteredIds, filterMode]);

  const toggleMastered = (id: string) => {
    setMasteredIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleAnswerOpeningQuiz = (qId: string, optionIdx: number) => {
    setQuizAnswers((prev) => ({ ...prev, [qId]: optionIdx }));
  };

  const setRevealedSteps = (qId: string, stepsCount: number) => {
    setRevealedStepsMap((prev) => ({ ...prev, [qId]: stepsCount }));
  };

  const handleClearChapterVault = () => {
    const idsToRemove = new Set(chapterQuestions.map((q) => q.id));
    setVaultByChapter((prev) => ({ ...prev, [chapter.id]: [] }));
    setMasteredIds((prev) => prev.filter((id) => !idsToRemove.has(id)));
    setQuizAnswers((prev) => {
      const next = { ...prev };
      idsToRemove.forEach((id) => delete next[id]);
      return next;
    });
    setRevealedStepsMap((prev) => {
      const next = { ...prev };
      idsToRemove.forEach((id) => delete next[id]);
      return next;
    });
    setLastBatchIds([]);
    setErrorMessage(null);
  };

  const handleGenerate = async () => {
    if (isGenerating) return;
    setIsGenerating(true);
    setErrorMessage(null);

    try {
      // Collect every curated PYQ + every previously generated PYQ in this chapter so Gemini NEVER repeats or clones them
      const curated = getChapterPyqWalkthroughs(chapter);
      const curatedFingerprints = curated.map(
        (p) => `${p.archetypeTitle ?? 'Curated'}: ${p.questionText.slice(0, 120)}`
      );
      const vaultFingerprints = chapterQuestions.map(
        (q) => `${q.archetypeTitle} [${q.formatType}]: ${q.questionText.slice(0, 120)}`
      );
      const avoidQuestions = [...vaultFingerprints, ...curatedFingerprints].slice(0, 40);

      const requestBody = JSON.stringify({
        chapterId: chapter.id,
        chapterNumber: chapter.number,
        chapterTitle: chapter.title,
        syllabusIn: chapter.syllabusIn,
        syllabusDeleted: chapter.syllabusDeleted,
        format,
        difficulty,
        count,
        avoidQuestions,
        focusHint: focusHint.trim(),
      });

      let res = await fetch('/api/pyq/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: requestBody,
      });

      // Subpath fallback if served behind a prefix where root /api returns 404
      if (res.status === 404) {
        const fallbackUrl = new URL('api/pyq/generate', document.baseURI).toString();
        if (fallbackUrl !== new URL('/api/pyq/generate', window.location.origin).toString()) {
          res = await fetch(fallbackUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: requestBody,
          });
        }
      }

      if (!res.ok) {
        let errText = `AI PYQ Generator responded with status ${res.status}.`;
        try {
          const errJson = (await res.json()) as { error?: string };
          if (errJson.error) errText = errJson.error;
        } catch {
          // keep clean status
        }
        throw new Error(errText);
      }

      const data = (await res.json()) as { questions?: AiGeneratedPyq[] };
      if (!data.questions || !Array.isArray(data.questions) || data.questions.length === 0) {
        throw new Error('Gemini returned an empty PYQ set. Please try generating again.');
      }

      const incoming = data.questions;
      setVaultByChapter((prev) => ({
        ...prev,
        [chapter.id]: [...incoming, ...(prev[chapter.id] ?? [])],
      }));
      setLastBatchIds(incoming.map((q) => q.id));
      setFilterMode('all');
    } catch (err: unknown) {
      const msg =
        err instanceof Error
          ? err.message
          : 'Could not reach the AI PYQ Generator. Please check your connection and retry.';
      setErrorMessage(msg);
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Neubrutalist AI PYQ Generator Control Deck */}
      <div className="nb-card rounded-xl p-5 sm:p-6 space-y-5 bg-white">
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4 pb-4 border-b-2 border-[#09090B]">
          <div className="space-y-1">
            <div className="text-xs font-mono font-bold uppercase tracking-wider text-[#2563EB] flex items-center gap-1.5">
              <Zap className="w-3.5 h-3.5 fill-[#FFE500] text-[#09090B]" />
              Live Gemini AI PYQ Engine · Zero Templates · Zero Repeats
            </div>
            <h2 className="font-display text-xl sm:text-2xl font-bold text-[#09090B] tracking-tight">
              Chapter {chapter.number}: {chapter.title} — AI PYQ Studio
            </h2>
            <p className="text-xs sm:text-sm text-slate-700 leading-relaxed max-w-2xl">
              Every click drafts brand-new, structurally distinct CBSE 2026–27 board questions with
              interactive opening-move quizzes, step-by-step marking schemes, and exam-trap alerts —
              strictly blocking all previously seen questions.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <div className="px-4 py-2.5 rounded-lg bg-[#09090B] text-white border-2 border-[#09090B] shadow-[3px_3px_0px_#FFE500] flex items-center gap-4">
              <div>
                <div className="text-[10px] font-mono uppercase tracking-wider text-slate-300">
                  Unique Vault
                </div>
                <div className="font-mono text-base font-bold tabular-nums text-[#FFE500]">
                  {chapterQuestions.length} PYQs
                </div>
              </div>
              <div className="h-7 w-0.5 bg-slate-700" />
              <div>
                <div className="text-[10px] font-mono uppercase tracking-wider text-slate-300">
                  Mastered
                </div>
                <div className="font-mono text-base font-bold tabular-nums text-[#34D399]">
                  {masteredInChapter} / {chapterQuestions.length}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Configuration Matrix: Format, Difficulty, Count */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          {/* Format Selector */}
          <div className="lg:col-span-6 space-y-2">
            <label className="block text-[11px] font-mono font-bold uppercase tracking-wider text-[#09090B]">
              1. CBSE Paper Format
            </label>
            <div className="flex flex-wrap gap-2">
              {FORMAT_OPTIONS.map((opt) => {
                const active = format === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setFormat(opt.id)}
                    className={`nb-btn px-3 py-1.5 rounded-lg text-xs ${
                      active ? 'nb-btn-yellow' : 'nb-btn-white'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Difficulty Selector */}
          <div className="lg:col-span-4 space-y-2">
            <label className="block text-[11px] font-mono font-bold uppercase tracking-wider text-[#09090B]">
              2. Difficulty Level
            </label>
            <div className="flex flex-wrap gap-2">
              {DIFFICULTY_OPTIONS.map((opt) => {
                const active = difficulty === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setDifficulty(opt.id)}
                    className={`nb-btn px-3 py-1.5 rounded-lg text-xs ${
                      active ? 'nb-btn-blue' : 'nb-btn-white'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Batch Size */}
          <div className="lg:col-span-2 space-y-2">
            <label className="block text-[11px] font-mono font-bold uppercase tracking-wider text-[#09090B]">
              3. Batch Size
            </label>
            <div className="flex items-center gap-2">
              {COUNT_OPTIONS.map((c) => {
                const active = count === c;
                return (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setCount(c)}
                    className={`nb-btn flex-1 py-1.5 rounded-lg text-xs font-mono ${
                      active ? 'nb-btn-ink' : 'nb-btn-white'
                    }`}
                  >
                    {c}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Optional Subtopic Focus + Primary Generate Action */}
        <div className="space-y-3 pt-1">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="flex-1">
              <label htmlFor="ai-pyq-focus" className="sr-only">
                Optional Focus Topic
              </label>
              <input
                id="ai-pyq-focus"
                type="text"
                value={focusHint}
                onChange={(e) => setFocusHint(e.target.value)}
                placeholder={`Optional focus topic for Ch ${chapter.number} (or leave blank for full-chapter variety)…`}
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#FFFDF7] border-2 border-[#09090B] text-sm font-medium text-[#09090B] placeholder:text-slate-500 focus:outline-none focus:bg-white focus:shadow-[3px_3px_0px_#2563EB] transition-shadow"
              />
            </div>

            <button
              type="button"
              disabled={isGenerating}
              onClick={() => void handleGenerate()}
              className="nb-btn nb-btn-yellow px-5 py-2.5 rounded-lg text-sm flex items-center justify-center gap-2 shrink-0 disabled:opacity-65 disabled:cursor-wait"
            >
              {isGenerating ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  Drafting {count} Unique {count === 1 ? 'PYQ' : 'PYQs'}…
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  Generate {count} Fresh AI {count === 1 ? 'PYQ' : 'PYQs'} (Zero Repeats)
                </>
              )}
            </button>
          </div>

          {/* Quick 2026-27 Syllabus Subtopic Pickers */}
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="font-mono font-bold text-[11px] uppercase text-slate-600">
              Quick Focus:
            </span>
            {chapter.syllabusIn.slice(0, 5).map((topic) => {
              const cleanTopic = topic.replace(/\$[^$]*\$/g, '').trim() || topic;
              const isPicked = focusHint === topic;
              return (
                <button
                  key={topic}
                  type="button"
                  onClick={() => setFocusHint(isPicked ? '' : topic)}
                  className={`px-2.5 py-1 rounded-md border-2 border-[#09090B] text-[11px] font-semibold transition-colors cursor-pointer ${
                    isPicked
                      ? 'bg-[#34D399] text-[#09090B]'
                      : 'bg-[#F3F4F6] hover:bg-[#FFE500] text-[#09090B]'
                  }`}
                  title={`Focus AI questions on: ${cleanTopic}`}
                >
                  <MathText text={topic} />
                </button>
              );
            })}
            {focusHint && (
              <button
                type="button"
                onClick={() => setFocusHint('')}
                className="text-[11px] font-bold underline text-rose-700 hover:text-rose-900 cursor-pointer ml-1"
              >
                Clear Focus
              </button>
            )}
          </div>
        </div>

        {/* Vault Filter & Utility Bar */}
        {chapterQuestions.length > 0 && (
          <div className="pt-4 border-t-2 border-[#09090B] flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              {(
                [
                  { id: 'all', label: `All (${chapterQuestions.length})` },
                  {
                    id: 'unsolved',
                    label: `To Solve (${chapterQuestions.length - masteredInChapter})`,
                  },
                  { id: 'mastered', label: `Mastered (${masteredInChapter})` },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setFilterMode(tab.id)}
                  className={`nb-btn px-3 py-1.5 rounded-lg text-xs ${
                    filterMode === tab.id ? 'nb-btn-ink' : 'nb-btn-white'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={onToggleTanglish}
                className={`nb-btn px-3 py-1.5 rounded-lg text-xs flex items-center gap-1.5 ${
                  tanglishDefault ? 'nb-btn-mint' : 'nb-btn-white'
                }`}
              >
                <Languages className="w-3.5 h-3.5" />
                {tanglishDefault ? 'Why-Box: Tanglish' : 'Why-Box: English'}
              </button>

              <button
                type="button"
                onClick={handleClearChapterVault}
                className="nb-btn nb-btn-white px-3 py-1.5 rounded-lg text-xs flex items-center gap-1.5 hover:bg-rose-100 text-rose-700"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Clear Ch {chapter.number} Vault
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Honest Error Notice Banner */}
      <AnimatePresence>
        {errorMessage && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="p-4 rounded-xl bg-[#FFE4E6] border-2 border-[#09090B] shadow-[4px_4px_0px_#09090B] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
          >
            <div className="flex items-start gap-2.5 text-sm text-[#09090B]">
              <AlertTriangle className="w-5 h-5 text-rose-700 shrink-0 mt-0.5" />
              <div>
                <div className="font-bold">AI PYQ Generation Failed</div>
                <p className="text-xs text-slate-800 mt-0.5">{errorMessage}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => void handleGenerate()}
              className="nb-btn nb-btn-yellow px-4 py-2 rounded-lg text-xs shrink-0 flex items-center gap-1.5"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Retry Generation
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Live Generating Skeleton */}
      {isGenerating && (
        <div className="nb-card rounded-xl p-6 bg-[#FFFDF7] space-y-4">
          <div className="flex items-center gap-3">
            <span className="w-9 h-9 rounded-lg bg-[#FFE500] border-2 border-[#09090B] shadow-[2px_2px_0px_#09090B] flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-[#09090B] animate-pulse" />
            </span>
            <div>
              <div className="text-sm font-bold text-[#09090B]">
                Gemini AI Examiner is crafting {count} original CBSE Class 12{' '}
                {count === 1 ? 'question' : 'questions'}…
              </div>
              <div className="text-xs text-slate-600 font-mono">
                Checking {chapterQuestions.length} vault fingerprints · Enforcing 2026–27 syllabus ·
                Computing step-mark rubrics
              </div>
            </div>
          </div>
          <div className="space-y-2.5 pt-2">
            <div className="h-4 w-3/4 rounded bg-slate-200 border border-[#09090B]/20 animate-pulse" />
            <div className="h-4 w-full rounded bg-slate-200 border border-[#09090B]/20 animate-pulse" />
            <div className="h-4 w-2/3 rounded bg-slate-200 border border-[#09090B]/20 animate-pulse" />
          </div>
        </div>
      )}

      {/* Empty Vault Onboarding Callout */}
      {!isGenerating && chapterQuestions.length === 0 && (
        <div className="nb-card rounded-xl p-8 sm:p-10 bg-white text-center space-y-4">
          <div className="w-12 h-12 mx-auto rounded-xl bg-[#FFE500] border-2 border-[#09090B] shadow-[3px_3px_0px_#09090B] flex items-center justify-center">
            <Sparkles className="w-6 h-6 text-[#09090B]" />
          </div>
          <div className="space-y-1.5 max-w-lg mx-auto">
            <h3 className="font-display text-lg font-bold text-[#09090B]">
              No AI PYQs generated for Chapter {chapter.number} yet
            </h3>
            <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
              Unlike fixed templates that just swap numbers, this studio uses live Gemini AI to
              invent genuinely different CBSE board formats ({unit.name} · ~{chapter.approxMarks}M):
              real-world case studies, assertion-reason traps, 3M proofs, and 5M board classics.
            </p>
          </div>
          <div className="pt-1 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => void handleGenerate()}
              className="nb-btn nb-btn-yellow px-6 py-3 rounded-lg text-sm flex items-center gap-2"
            >
              <Zap className="w-4 h-4" />
              Generate First {count} Interactive AI PYQs
            </button>
          </div>
        </div>
      )}

      {/* Filtered Empty State */}
      {!isGenerating && chapterQuestions.length > 0 && filteredQuestions.length === 0 && (
        <div className="nb-card rounded-xl p-8 text-center space-y-2 bg-white">
          <p className="text-sm font-bold text-[#09090B]">
            No questions match the “{filterMode}” filter yet.
          </p>
          <button
            type="button"
            onClick={() => setFilterMode('all')}
            className="nb-btn nb-btn-yellow px-4 py-1.5 rounded-lg text-xs"
          >
            Show All {chapterQuestions.length} AI PYQs
          </button>
        </div>
      )}

      {/* Generated Interactive AI PYQ Cards */}
      <div className="space-y-6">
        {filteredQuestions.map((pyq, idx) => {
          const isMastered = masteredIds.includes(pyq.id);
          const isFreshBatch = lastBatchIds.includes(pyq.id);
          const pickedOption = quizAnswers[pyq.id];
          const quizAnswered = pickedOption !== undefined;
          const quizCorrect = pickedOption === pyq.openingMoveQuiz.correctIndex;
          const revealedCount = revealedStepsMap[pyq.id] ?? 0;
          const totalSteps = pyq.steps.length;
          const unlockedMarks = pyq.steps
            .slice(0, revealedCount)
            .reduce((sum, st) => sum + (Number(st.marks) || 0), 0);

          return (
            <motion.article
              key={pyq.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.22 }}
              className={`nb-card rounded-xl p-5 sm:p-6 space-y-5 ${
                isMastered ? 'bg-[#F0FDF4]' : 'bg-white'
              }`}
            >
              {/* Clean Unboxed Metadata Header + Actions */}
              <div className="flex flex-col md:flex-row md:items-start justify-between gap-3 pb-4 border-b-2 border-[#09090B]">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-slate-700">
                    <span className="font-bold text-[#09090B]">
                      AI-PYQ #{String(chapterQuestions.length - idx).padStart(2, '0')}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-bold text-[#2563EB]">{pyq.formatType}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-bold text-[#09090B]">{pyq.marks} Marks</span>
                    <span aria-hidden="true">·</span>
                    <span>{pyq.difficulty}</span>
                    <span aria-hidden="true">·</span>
                    <span>{pyq.boardTag}</span>
                    {isFreshBatch && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="font-bold text-emerald-700 uppercase">New</span>
                      </>
                    )}
                  </div>
                  <h3 className="font-display text-lg sm:text-xl font-bold text-[#09090B]">
                    {pyq.archetypeTitle}
                  </h3>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  {onOpenWhiteboard && (
                    <button
                      type="button"
                      onClick={onOpenWhiteboard}
                      className="nb-btn nb-btn-white px-3 py-1.5 rounded-lg text-xs flex items-center gap-1.5"
                    >
                      <PenTool className="w-3.5 h-3.5" />
                      Whiteboard
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() =>
                      onAskAI(
                        `Help me solve this ${pyq.marks}-mark CBSE Class 12 ${pyq.formatType} from Chapter ${chapter.number} (${pyq.archetypeTitle}):\n\n${pyq.questionText}\n\nGuide me interactively starting from the opening move without dumping everything at once!`
                      )
                    }
                    className="nb-btn nb-btn-blue px-3 py-1.5 rounded-lg text-xs flex items-center gap-1.5"
                  >
                    <GraduationCap className="w-3.5 h-3.5" />
                    Ask AI Teacher
                  </button>

                  <button
                    type="button"
                    onClick={() => toggleMastered(pyq.id)}
                    className={`nb-btn px-3 py-1.5 rounded-lg text-xs flex items-center gap-1.5 ${
                      isMastered ? 'nb-btn-mint' : 'nb-btn-white'
                    }`}
                  >
                    {isMastered ? (
                      <>
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Mastered
                      </>
                    ) : (
                      <>
                        <Circle className="w-3.5 h-3.5" />
                        Mark Solved
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Question Prompt Box */}
              <div className="p-4 sm:p-5 rounded-xl bg-[#FFFDF7] border-2 border-[#09090B] space-y-3">
                <p className="text-[15px] sm:text-base font-semibold leading-relaxed text-[#09090B]">
                  <MathText text={pyq.questionText} />
                </p>
                <div className="pt-2.5 border-t-2 border-dashed border-[#09090B]/25 text-xs text-slate-800">
                  <span className="font-mono font-bold uppercase text-[#2563EB] mr-1.5">
                    Exam Trigger:
                  </span>
                  <MathText text={pyq.givenTrigger} />
                </div>
              </div>

              {/* Interactive Part A: Opening Move / MCQ Challenge */}
              <div className="p-4 sm:p-5 rounded-xl bg-[#EFF6FF] border-2 border-[#09090B] space-y-3.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="text-xs font-mono font-bold uppercase tracking-wider text-[#2563EB]">
                    Interactive Check · {pyq.formatType === 'MCQ' || pyq.formatType === 'Assertion-Reason' ? 'Pick the Right Answer' : 'Spot the Opening Move First'}
                  </div>
                  {quizAnswered && (
                    <span
                      className={`text-xs font-bold flex items-center gap-1 ${
                        quizCorrect ? 'text-emerald-800' : 'text-rose-700'
                      }`}
                    >
                      {quizCorrect ? (
                        <>
                          <Check className="w-4 h-4" /> Nailed It!
                        </>
                      ) : (
                        <>
                          <X className="w-4 h-4" /> Check Correct Move Below
                        </>
                      )}
                    </span>
                  )}
                </div>

                <div className="text-sm font-bold text-[#09090B] leading-snug">
                  <MathText text={pyq.openingMoveQuiz.prompt} />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                  {pyq.openingMoveQuiz.options.map((opt, oIdx) => {
                    const selected = pickedOption === oIdx;
                    const isRight = oIdx === pyq.openingMoveQuiz.correctIndex;

                    let optClass =
                      'bg-white hover:bg-[#FFE500] text-[#09090B] border-2 border-[#09090B] shadow-[2px_2px_0px_#09090B]';
                    if (quizAnswered) {
                      if (isRight) {
                        optClass =
                          'bg-[#34D399] text-[#09090B] border-2 border-[#09090B] font-bold shadow-[2px_2px_0px_#09090B]';
                      } else if (selected && !isRight) {
                        optClass =
                          'bg-[#FF5C5C] text-white border-2 border-[#09090B] font-bold shadow-[2px_2px_0px_#09090B]';
                      } else {
                        optClass =
                          'bg-white/70 text-slate-600 border-2 border-[#09090B]/40';
                      }
                    }

                    return (
                      <button
                        key={oIdx}
                        type="button"
                        onClick={() => handleAnswerOpeningQuiz(pyq.id, oIdx)}
                        className={`text-left px-3.5 py-2.5 rounded-lg text-xs sm:text-sm flex items-start justify-between gap-2.5 transition-all cursor-pointer ${optClass}`}
                      >
                        <span className="leading-snug">
                          <span className="font-mono font-bold mr-2">
                            {String.fromCharCode(65 + oIdx)}.
                          </span>
                          <MathText
                            text={opt}
                            className={selected && !isRight && quizAnswered ? 'text-white [&_.katex]:text-white' : ''}
                          />
                        </span>
                        {quizAnswered && isRight && (
                          <Check className="w-4 h-4 shrink-0 mt-0.5 text-[#09090B]" />
                        )}
                        {quizAnswered && selected && !isRight && (
                          <X className="w-4 h-4 shrink-0 mt-0.5 text-white" />
                        )}
                      </button>
                    );
                  })}
                </div>

                {quizAnswered && (
                  <div className="p-3 rounded-lg bg-white border-2 border-[#09090B] text-xs leading-relaxed text-[#09090B]">
                    <span className="font-bold text-[#2563EB] mr-1">Teacher’s Feedback:</span>
                    <MathText text={pyq.openingMoveQuiz.explanation} />
                  </div>
                )}
              </div>

              {/* Interactive Part B: Step-by-Step Guided Solution Walkthrough */}
              <div className="space-y-3.5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2">
                    {revealedCount < totalSteps ? (
                      <button
                        type="button"
                        onClick={() => setRevealedSteps(pyq.id, revealedCount + 1)}
                        className="nb-btn nb-btn-yellow px-4 py-2 rounded-lg text-xs sm:text-sm flex items-center gap-1.5"
                      >
                        {revealedCount === 0
                          ? 'Teach Me Step 1'
                          : `Reveal Step ${revealedCount + 1} of ${totalSteps}`}
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    ) : (
                      <span className="text-xs sm:text-sm font-bold text-emerald-800 flex items-center gap-1.5">
                        <CheckCircle2 className="w-4 h-4 text-emerald-700" />
                        Full {pyq.marks}-Mark Solution Unlocked!
                      </span>
                    )}

                    {revealedCount < totalSteps && (
                      <button
                        type="button"
                        onClick={() => setRevealedSteps(pyq.id, totalSteps)}
                        className="nb-btn nb-btn-white px-3.5 py-2 rounded-lg text-xs flex items-center gap-1.5"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        Reveal All Steps
                      </button>
                    )}

                    {revealedCount > 0 && (
                      <button
                        type="button"
                        onClick={() => setRevealedSteps(pyq.id, 0)}
                        className="nb-btn nb-btn-white px-3 py-2 rounded-lg text-xs flex items-center gap-1.5"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        Hide Steps
                      </button>
                    )}
                  </div>

                  <div className="font-mono text-xs font-bold tabular-nums text-[#09090B]">
                    Step Marks Unlocked:{' '}
                    <span className="text-emerald-700">
                      {Math.min(pyq.marks, unlockedMarks).toFixed(1)} / {pyq.marks}M
                    </span>
                  </div>
                </div>

                {revealedCount > 0 && (
                  <div className="space-y-3">
                    {pyq.steps.slice(0, revealedCount).map((st) => (
                      <motion.div
                        key={`${pyq.id}-st-${st.stepNumber}`}
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.18 }}
                        className="p-4 rounded-xl bg-white border-2 border-[#09090B] shadow-[3px_3px_0px_#09090B] space-y-2.5"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <h4 className="text-sm font-bold text-[#09090B]">
                            Step {st.stepNumber}. {st.title}
                          </h4>
                          <span className="font-mono text-xs font-bold text-emerald-800 tabular-nums">
                            [{st.markingTag}]
                          </span>
                        </div>

                        <div className="px-4 py-2.5 rounded-lg bg-[#FFFDF7] border-2 border-[#09090B]/25 overflow-x-auto">
                          <MathSegment display latex={st.math} />
                        </div>

                        <div className="p-3 rounded-lg bg-[#FEF9C3] border-2 border-[#09090B] text-xs leading-relaxed text-[#09090B]">
                          <span className="font-bold mr-1">
                            Why did we do this? {tanglishDefault ? '(Tanglish)' : ''}
                          </span>
                          <MathText text={tanglishDefault ? st.whyTanglish : st.whyEnglish} />
                        </div>
                      </motion.div>
                    ))}

                    {/* Final Answer + #1 Exam Trap once all steps are revealed */}
                    {revealedCount >= totalSteps && (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
                        <div className="p-4 rounded-xl bg-[#D1FAE5] border-2 border-[#09090B] shadow-[3px_3px_0px_#09090B] space-y-1">
                          <div className="text-[11px] font-mono font-bold uppercase tracking-wider text-emerald-950">
                            Final Board Answer
                          </div>
                          <div className="text-sm font-bold text-[#09090B]">
                            <MathText text={pyq.finalAnswer} />
                          </div>
                        </div>

                        <div className="p-4 rounded-xl bg-[#FFE4E6] border-2 border-[#09090B] shadow-[3px_3px_0px_#09090B] space-y-1">
                          <div className="text-[11px] font-mono font-bold uppercase tracking-wider text-rose-900 flex items-center gap-1.5">
                            <ShieldAlert className="w-3.5 h-3.5" />
                            #1 CBSE Exam Trap to Avoid
                          </div>
                          <div className="text-xs font-medium text-[#09090B] leading-relaxed">
                            <MathText text={pyq.examTrap} />
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </motion.article>
          );
        })}
      </div>
    </div>
  );
};
