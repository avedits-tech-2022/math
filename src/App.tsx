/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence, MotionConfig } from 'motion/react';
import { Timer, Menu, X } from 'lucide-react';
import { NavTab, UserProgress } from './types';
import { useLocalStorage } from './hooks/useLocalStorage';
import { getChapterById } from './data/chapters';
import { TUESDAY_SPRINT_BLOCKS, WEDNESDAY_SPRINT_BLOCKS } from './data/sprintData';
import { TeacherMode, LessonStage } from './components/TeacherMode';
import { SprintView } from './components/SprintView';
import { DrillView } from './components/DrillView';
import { StepMarksView } from './components/StepMarksView';
import { FloatingStuckTimer } from './components/FloatingStuckTimer';
import { AITutorChat, TutorStyle } from './components/AITutorChat';

const INITIAL_PROGRESS: UserProgress = {
  completedChapters: [],
  completedSprintBlocks: [],
  miniCheckAnswers: {},
  drillAnswers: {},
  tanglishDefault: false,
  solvedPracticeSums: [],
  practiceSumMcqAnswers: {},
  chapterSumCounts: {},
};

const NAV_TABS: Array<{ id: NavTab; label: string }> = [
  { id: 'teacher', label: 'Teacher Mode' },
  { id: 'tuesday', label: 'Tuesday Sprint' },
  { id: 'wednesday', label: 'Wednesday Sprint' },
  { id: 'drill', label: '15-Q & Sums' },
  { id: 'stepmarks', label: 'Step Marks' },
];

const STAGE_LABELS: Record<LessonStage, string> = {
  1: 'Stage 1: Zero-Level Intuition',
  2: 'Stage 2: Interactive Visual Explorer',
  3: 'Stage 3: Guided PYQ Walkthrough',
  4: 'Stage 4: Opening Move Mini-Check',
  5: 'Stage 5: Chapter Practice Sums Bank (20–80)',
};

function playGentleChime() {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;
    [523.25, 659.25].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.18);
      gain.gain.setValueAtTime(0.001, now + idx * 0.18);
      gain.gain.exponentialRampToValueAtTime(0.14, now + idx * 0.18 + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.18 + 0.38);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.18);
      osc.stop(now + idx * 0.18 + 0.4);
    });
  } catch {
    // Ignore audio restriction if user hasn't interacted
  }
}

export default function App() {
  const [activeTab, setActiveTab] = useState<NavTab>('teacher');
  const [selectedChapterId, setSelectedChapterId] = useState<string>('ch4-determinants');
  const [lessonStage, setLessonStage] = useState<LessonStage>(1);
  const [pyqRevealedSteps, setPyqRevealedSteps] = useState<number>(0);
  const [mobileNavOpen, setMobileNavOpen] = useState<boolean>(false);

  // Live AI Maths Teacher Chatbox state
  const [aiChatOpen, setAiChatOpen] = useState<boolean>(false);
  const [queuedAiPrompt, setQueuedAiPrompt] = useState<{
    id: number;
    text: string;
    mode?: TutorStyle;
  } | null>(null);

  // Persistent localStorage progress
  const [progress, setProgress] = useLocalStorage<UserProgress>(
    'mathsmentor12_cbse_2026_progress_v1',
    INITIAL_PROGRESS
  );

  // Global 2-Minute Reverse-Engineering Timer state
  const [stuckDockOpen, setStuckDockOpen] = useState<boolean>(false);
  const [stuckSeconds, setStuckSeconds] = useState<number>(120);
  const [stuckRunning, setStuckRunning] = useState<boolean>(false);
  const [stuckExpired, setStuckExpired] = useState<boolean>(false);

  useEffect(() => {
    if (!stuckRunning) return;
    const interval = window.setInterval(() => {
      setStuckSeconds((prev) => {
        if (prev <= 1) {
          setStuckRunning(false);
          setStuckExpired(true);
          setStuckDockOpen(true);
          playGentleChime();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(interval);
  }, [stuckRunning]);

  const handleToggleStuckTimer = useCallback(() => {
    if (stuckExpired || stuckSeconds === 0) {
      setStuckSeconds(120);
      setStuckExpired(false);
      setStuckRunning(true);
    } else {
      setStuckRunning((r) => !r);
    }
  }, [stuckExpired, stuckSeconds]);

  const handleResetStuckTimer = useCallback(() => {
    setStuckRunning(false);
    setStuckExpired(false);
    setStuckSeconds(120);
  }, []);

  const handleAskAI = useCallback((prompt: string, mode?: TutorStyle) => {
    setAiChatOpen(true);
    setQueuedAiPrompt({ id: Date.now(), text: prompt, mode });
  }, []);

  const handleConsumeQueuedPrompt = useCallback(() => {
    setQueuedAiPrompt(null);
  }, []);

  const handleLaunchChapter = useCallback((chapterId: string) => {
    setSelectedChapterId(chapterId);
    setLessonStage(1);
    setPyqRevealedSteps(0);
    setActiveTab('teacher');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleJumpToStepOne = useCallback(() => {
    setActiveTab('teacher');
    setLessonStage(3);
    setPyqRevealedSteps((prev) => Math.max(1, prev));
    setStuckExpired(false);
    setStuckSeconds(120);
    setStuckRunning(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleToggleChapterComplete = useCallback(
    (chapterId: string) => {
      setProgress((prev) => {
        const exists = prev.completedChapters.includes(chapterId);
        return {
          ...prev,
          completedChapters: exists
            ? prev.completedChapters.filter((id) => id !== chapterId)
            : [...prev.completedChapters, chapterId],
        };
      });
    },
    [setProgress]
  );

  const handleAnswerMiniCheck = useCallback(
    (questionId: string, optionIdx: number, chapterId: string) => {
      setProgress((prev) => {
        const updatedMini = { ...prev.miniCheckAnswers, [questionId]: optionIdx };
        const chapter = getChapterById(chapterId);
        const allAnsweredCorrect = chapter.miniCheck.every(
          (q) => updatedMini[q.id] === q.correctIndex
        );
        const updatedChapters =
          allAnsweredCorrect && !prev.completedChapters.includes(chapterId)
            ? [...prev.completedChapters, chapterId]
            : prev.completedChapters;

        return {
          ...prev,
          miniCheckAnswers: updatedMini,
          completedChapters: updatedChapters,
        };
      });
    },
    [setProgress]
  );

  const handleToggleSprintBlock = useCallback(
    (blockId: string) => {
      setProgress((prev) => {
        const done = prev.completedSprintBlocks.includes(blockId);
        return {
          ...prev,
          completedSprintBlocks: done
            ? prev.completedSprintBlocks.filter((id) => id !== blockId)
            : [...prev.completedSprintBlocks, blockId],
        };
      });
    },
    [setProgress]
  );

  const handleDrillAnswer = useCallback(
    (questionId: string, optionIdx: number) => {
      setProgress((prev) => ({
        ...prev,
        drillAnswers: { ...prev.drillAnswers, [questionId]: optionIdx },
      }));
    },
    [setProgress]
  );

  const handleResetDrill = useCallback(() => {
    setProgress((prev) => ({ ...prev, drillAnswers: {} }));
  }, [setProgress]);

  const handleRetryMissedDrill = useCallback(
    (missedIds: string[]) => {
      setProgress((prev) => {
        const nextAnswers = { ...prev.drillAnswers };
        missedIds.forEach((id) => {
          delete nextAnswers[id];
        });
        return { ...prev, drillAnswers: nextAnswers };
      });
    },
    [setProgress]
  );

  const handleToggleTanglish = useCallback(() => {
    setProgress((prev) => ({ ...prev, tanglishDefault: !prev.tanglishDefault }));
  }, [setProgress]);

  const handleChangeChapterSumCount = useCallback(
    (chapterId: string, count: number) => {
      setProgress((prev) => ({
        ...prev,
        chapterSumCounts: { ...(prev.chapterSumCounts ?? {}), [chapterId]: count },
      }));
    },
    [setProgress]
  );

  const handleToggleSolvedSum = useCallback(
    (sumId: string) => {
      setProgress((prev) => {
        const list = prev.solvedPracticeSums ?? [];
        const exists = list.includes(sumId);
        return {
          ...prev,
          solvedPracticeSums: exists ? list.filter((id) => id !== sumId) : [...list, sumId],
        };
      });
    },
    [setProgress]
  );

  const handleAnswerPracticeMcq = useCallback(
    (sumId: string, optionIdx: number, isCorrect: boolean) => {
      setProgress((prev) => {
        const solvedList = prev.solvedPracticeSums ?? [];
        const nextSolved =
          isCorrect && !solvedList.includes(sumId) ? [...solvedList, sumId] : solvedList;
        return {
          ...prev,
          practiceSumMcqAnswers: { ...(prev.practiceSumMcqAnswers ?? {}), [sumId]: optionIdx },
          solvedPracticeSums: nextSolved,
        };
      });
    },
    [setProgress]
  );

  const handleResetChapterSums = useCallback(
    (chapterId: string) => {
      const prefix = `${chapterId.split('-')[0]}-sum-`;
      setProgress((prev) => {
        const nextSolved = (prev.solvedPracticeSums ?? []).filter((id) => !id.startsWith(prefix));
        const nextMcq: Record<string, number> = {};
        Object.entries(prev.practiceSumMcqAnswers ?? {}).forEach(([k, v]) => {
          if (!k.startsWith(prefix)) nextMcq[k] = v;
        });
        return {
          ...prev,
          solvedPracticeSums: nextSolved,
          practiceSumMcqAnswers: nextMcq,
        };
      });
    },
    [setProgress]
  );

  const currentChapter = getChapterById(selectedChapterId);
  const timerLabel =
    stuckRunning || stuckSeconds < 120
      ? `${String(Math.floor(stuckSeconds / 60)).padStart(2, '0')}:${String(stuckSeconds % 60).padStart(2, '0')}`
      : '2-Min Timer';

  const handleAskAiFromTimer = useCallback(() => {
    setStuckExpired(false);
    setStuckDockOpen(false);
    handleAskAI(
      `I hit my 2-Minute Stuck Rule while practicing Chapter ${currentChapter.number}: ${currentChapter.title}! Give me ONLY the Opening Move trigger and Step 1 hint for this chapter's main board question so I can solve the rest myself.`
    );
  }, [currentChapter, handleAskAI]);

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen flex flex-col glass-canvas text-slate-900 relative overflow-x-clip">
        {/* Ambient Translucent Depth Orbs (pure GPU composite, zero interaction blocking) */}
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 overflow-hidden -z-10"
        >
          <div className="ambient-orb absolute -top-28 -left-24 w-[460px] h-[460px] rounded-full bg-sky-300/25 blur-3xl" />
          <div className="ambient-orb-delayed absolute top-1/4 -right-28 w-[420px] h-[420px] rounded-full bg-indigo-300/20 blur-3xl" />
          <div className="ambient-orb absolute -bottom-32 left-1/3 w-[480px] h-[480px] rounded-full bg-emerald-200/20 blur-3xl" />
        </div>

        {/* 3-Zone Top Navigation Bar (Frosted Glass + Spring Gliding Active Indicator) */}
        <header className="sticky top-0 z-30 glass-nav">
          <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
            {/* Zone 1: Single-line Brand Wordmark */}
            <button
              type="button"
              onClick={() => setActiveTab('teacher')}
              className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 cursor-pointer"
            >
              MathsMentor 12
            </button>

            {/* Zone 2: 5 Clean Single-Line Navigation Links */}
            <nav aria-label="Primary Navigation" className="hidden md:flex items-center gap-7">
              {NAV_TABS.map((tab) => {
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`relative py-1 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active ? 'text-[#0071E3] font-semibold' : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {tab.label}
                    {active && (
                      <motion.span
                        layoutId="topNavUnderline"
                        transition={{ type: 'spring', stiffness: 460, damping: 34 }}
                        className="absolute left-0 right-0 -bottom-[19px] h-[2.5px] bg-[#0071E3] rounded-full"
                      />
                    )}
                  </button>
                );
              })}
            </nav>

            {/* Zone 3: 1 Primary Action + Mobile Menu Trigger */}
            <div className="flex items-center gap-2 shrink-0">
              <motion.button
                type="button"
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => setStuckDockOpen((o) => !o)}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer shadow-xs ${
                  stuckExpired
                    ? 'bg-amber-600 hover:bg-amber-700 text-white'
                    : stuckRunning
                    ? 'bg-[#0071E3] hover:bg-[#0062C4] text-white'
                    : 'bg-slate-900/90 hover:bg-slate-900 text-white'
                }`}
              >
                <Timer className="w-3.5 h-3.5" />
                <span className="font-mono tabular-nums">{timerLabel}</span>
              </motion.button>

              <button
                type="button"
                onClick={() => setMobileNavOpen((o) => !o)}
                aria-label="Toggle navigation menu"
                className="md:hidden p-2 rounded-xl text-slate-700 hover:bg-white/60"
              >
                {mobileNavOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>

          {/* Mobile Nav Drawer */}
          <AnimatePresence>
            {mobileNavOpen && (
              <motion.div
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                className="md:hidden border-t border-white/60 bg-white/85 backdrop-blur-2xl px-4 py-3 space-y-1"
              >
                {NAV_TABS.map((tab) => {
                  const active = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => {
                        setActiveTab(tab.id);
                        setMobileNavOpen(false);
                      }}
                      className={`w-full text-left px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                        active ? 'bg-[#0071E3] text-white font-semibold' : 'text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </motion.div>
            )}
          </AnimatePresence>
        </header>

        {/* Main Active Module Workspace with Silky Spring Tab Transitions */}
        <main className="flex-1 pb-24">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            >
              {activeTab === 'teacher' && (
                <TeacherMode
                  selectedChapterId={selectedChapterId}
                  onSelectChapter={setSelectedChapterId}
                  activeStage={lessonStage}
                  onChangeStage={setLessonStage}
                  revealedSteps={pyqRevealedSteps}
                  onChangeRevealedSteps={setPyqRevealedSteps}
                  progress={progress}
                  onToggleChapterComplete={handleToggleChapterComplete}
                  onAnswerMiniCheck={handleAnswerMiniCheck}
                  onToggleTanglish={handleToggleTanglish}
                  onChangeChapterSumCount={handleChangeChapterSumCount}
                  onToggleSolvedSum={handleToggleSolvedSum}
                  onAnswerPracticeMcq={handleAnswerPracticeMcq}
                  onResetChapterSums={handleResetChapterSums}
                  onAskAI={handleAskAI}
                />
              )}

              {activeTab === 'tuesday' && (
                <SprintView
                  day="tuesday"
                  blocks={TUESDAY_SPRINT_BLOCKS}
                  completedBlockIds={progress.completedSprintBlocks}
                  onToggleBlockDone={handleToggleSprintBlock}
                  onLaunchChapter={handleLaunchChapter}
                  onNavigateTab={setActiveTab}
                />
              )}

              {activeTab === 'wednesday' && (
                <SprintView
                  day="wednesday"
                  blocks={WEDNESDAY_SPRINT_BLOCKS}
                  completedBlockIds={progress.completedSprintBlocks}
                  onToggleBlockDone={handleToggleSprintBlock}
                  onLaunchChapter={handleLaunchChapter}
                  onNavigateTab={setActiveTab}
                />
              )}

              {activeTab === 'drill' && (
                <DrillView
                  answers={progress.drillAnswers}
                  onSelectAnswer={handleDrillAnswer}
                  onResetAll={handleResetDrill}
                  onRetryMissed={handleRetryMissedDrill}
                  onLaunchChapter={handleLaunchChapter}
                  selectedBankChapterId={selectedChapterId}
                  onSelectBankChapter={setSelectedChapterId}
                  chapterSumCounts={progress.chapterSumCounts ?? {}}
                  onChangeChapterSumCount={handleChangeChapterSumCount}
                  solvedPracticeSums={progress.solvedPracticeSums ?? []}
                  practiceSumMcqAnswers={progress.practiceSumMcqAnswers ?? {}}
                  onToggleSolvedSum={handleToggleSolvedSum}
                  onAnswerPracticeMcq={handleAnswerPracticeMcq}
                  onResetChapterSums={handleResetChapterSums}
                  onAskAI={handleAskAI}
                />
              )}

              {activeTab === 'stepmarks' && (
                <StepMarksView
                  stuckSeconds={stuckSeconds}
                  stuckRunning={stuckRunning}
                  stuckExpired={stuckExpired}
                  onToggleStuckTimer={handleToggleStuckTimer}
                  onResetStuckTimer={handleResetStuckTimer}
                  onJumpToStepOne={handleJumpToStepOne}
                  onLaunchChapter={handleLaunchChapter}
                  currentChapterTitle={`Ch ${currentChapter.number}: ${currentChapter.shortTitle}`}
                />
              )}
            </motion.div>
          </AnimatePresence>
        </main>

        {/* Quiet Frosted Footer */}
        <footer className="border-t border-white/60 bg-white/40 backdrop-blur-md py-5">
          <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500">
            <span>MathsMentor 12 · CBSE Class 12 Mathematics (041) · 2026–27 Syllabus (80 Marks Theory)</span>
            <span>Progress &amp; AI Teacher chat saved locally</span>
          </div>
        </footer>

        {/* Global Dockable 2-Minute Stuck Rule Timer */}
        <FloatingStuckTimer
          open={stuckDockOpen}
          onClose={() => setStuckDockOpen(false)}
          seconds={stuckSeconds}
          running={stuckRunning}
          expired={stuckExpired}
          onToggle={handleToggleStuckTimer}
          onReset={handleResetStuckTimer}
          onJumpToStepOne={handleJumpToStepOne}
          onAskAiStepOne={handleAskAiFromTimer}
          currentChapterTitle={`Ch ${currentChapter.number}: ${currentChapter.shortTitle}`}
        />

        {/* Always-Available Live AI Maths Teacher Chatbox */}
        <AITutorChat
          open={aiChatOpen}
          onOpenChange={setAiChatOpen}
          context={{
            activeTab,
            chapterId: currentChapter.id,
            chapterNumber: currentChapter.number,
            chapterTitle: currentChapter.title,
            stageLabel: STAGE_LABELS[lessonStage],
            tanglishEnabled: progress.tanglishDefault,
          }}
          queuedPrompt={queuedAiPrompt}
          onConsumeQueuedPrompt={handleConsumeQueuedPrompt}
        />
      </div>
    </MotionConfig>
  );
}
