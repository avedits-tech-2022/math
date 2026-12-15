/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence, MotionConfig } from 'motion/react';
import { Sparkles, X } from 'lucide-react';
import { NavTab, UserProgress } from './types';
import { useLocalStorage } from './hooks/useLocalStorage';
import { ALL_CHAPTERS, getChapterById } from './data/chapters';
import { TUESDAY_SPRINT_BLOCKS, WEDNESDAY_SPRINT_BLOCKS } from './data/sprintData';
import { TeacherMode, LessonStage } from './components/TeacherMode';
import { SprintView } from './components/SprintView';
import { DrillView } from './components/DrillView';
import { StepMarksView } from './components/StepMarksView';
import { FloatingStuckTimer } from './components/FloatingStuckTimer';
import { AITutorChat, TutorStyle } from './components/AITutorChat';
import { OSMenuBar, OSWallpaper } from './components/os/OSMenuBar';
import { OSDock } from './components/os/OSDock';
import { ScratchpadWindow } from './components/os/ScratchpadWindow';
import { SpotlightSearch } from './components/os/SpotlightSearch';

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

const STAGE_LABELS: Record<LessonStage, string> = {
  1: 'Stage 1: Zero-Level Intuition',
  2: 'Stage 2: Interactive Visual Explorer',
  3: 'Stage 3: Repeated Board PYQ Walkthroughs',
  4: 'Stage 4: Opening Move Mini-Check',
  5: 'Stage 5: Live AI PYQ Studio (Zero Repeats)',
};

type OSWindowId = 'ai' | 'scratchpad' | 'timer';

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
  const [pyqIndex, setPyqIndex] = useState<number>(0);
  const [pyqRevealedSteps, setPyqRevealedSteps] = useState<number>(0);

  // OS Environment Preferences
  const [wallpaper, setWallpaper] = useLocalStorage<OSWallpaper>(
    'mathsmentor12_os_wallpaper_v1',
    'frost'
  );
  const [soundEnabled, setSoundEnabled] = useLocalStorage<boolean>(
    'mathsmentor12_os_sound_v1',
    true
  );

  // Floating OS Windows + Z-Index Focus Stack
  const [aiChatOpen, setAiChatOpen] = useState<boolean>(false);
  const [scratchpadOpen, setScratchpadOpen] = useState<boolean>(false);
  const [stuckDockOpen, setStuckDockOpen] = useState<boolean>(false);
  const [spotlightOpen, setSpotlightOpen] = useState<boolean>(false);
  const [windowStack, setWindowStack] = useState<OSWindowId[]>(['timer', 'scratchpad', 'ai']);

  // macOS Glass Notification Toast
  const [osToast, setOsToast] = useState<{ id: number; text: string } | null>(null);

  const showToast = useCallback((text: string) => {
    const id = Date.now();
    setOsToast({ id, text });
    window.setTimeout(() => {
      setOsToast((curr) => (curr?.id === id ? null : curr));
    }, 3400);
  }, []);

  const focusWindow = useCallback((id: OSWindowId) => {
    setWindowStack((prev) => [...prev.filter((w) => w !== id), id]);
  }, []);

  const getWindowZ = (id: OSWindowId) => 55 + windowStack.indexOf(id);
  const focusedWindowId = windowStack[windowStack.length - 1];

  // Global Cmd+K / Ctrl+K Spotlight Shortcut
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSpotlightOpen((o) => !o);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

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
          focusWindow('timer');
          if (soundEnabled) playGentleChime();
          showToast('2-Minute Stuck Rule hit — unlock Step 1 or ask AI Teacher!');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(interval);
  }, [stuckRunning, soundEnabled, focusWindow, showToast]);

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

  const handleSetTimerDuration = useCallback((secs: number) => {
    setStuckRunning(false);
    setStuckExpired(false);
    setStuckSeconds(secs);
  }, []);

  const handleAskAI = useCallback(
    (prompt: string, mode?: TutorStyle) => {
      setAiChatOpen(true);
      focusWindow('ai');
      setQueuedAiPrompt({ id: Date.now(), text: prompt, mode });
    },
    [focusWindow]
  );

  const handleConsumeQueuedPrompt = useCallback(() => {
    setQueuedAiPrompt(null);
  }, []);

  const handleLaunchChapter = useCallback(
    (chapterId: string, stage: LessonStage = 1, targetPyqIdx = 0) => {
      setSelectedChapterId(chapterId);
      setLessonStage(stage);
      setPyqIndex(targetPyqIdx);
      setPyqRevealedSteps(0);
      setActiveTab('teacher');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    []
  );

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
      const ch = getChapterById(chapterId);
      setProgress((prev) => {
        const exists = prev.completedChapters.includes(chapterId);
        if (!exists) {
          showToast(`Chapter ${ch.number} mastered (+${ch.approxMarks}M readiness)`);
        }
        return {
          ...prev,
          completedChapters: exists
            ? prev.completedChapters.filter((id) => id !== chapterId)
            : [...prev.completedChapters, chapterId],
        };
      });
    },
    [setProgress, showToast]
  );

  const handleAnswerMiniCheck = useCallback(
    (questionId: string, optionIdx: number, chapterId: string) => {
      setProgress((prev) => {
        const updatedMini = { ...prev.miniCheckAnswers, [questionId]: optionIdx };
        const chapter = getChapterById(chapterId);
        const allAnsweredCorrect = chapter.miniCheck.every(
          (q) => updatedMini[q.id] === q.correctIndex
        );
        const newlyMastered = allAnsweredCorrect && !prev.completedChapters.includes(chapterId);
        if (newlyMastered) {
          showToast(`Chapter ${chapter.number} mastered! +${chapter.approxMarks} Marks ready.`);
        }
        const updatedChapters = newlyMastered
          ? [...prev.completedChapters, chapterId]
          : prev.completedChapters;

        return {
          ...prev,
          miniCheckAnswers: updatedMini,
          completedChapters: updatedChapters,
        };
      });
    },
    [setProgress, showToast]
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
    setProgress((prev) => {
      const next = !prev.tanglishDefault;
      showToast(next ? 'Simple Tanglish Mode enabled' : 'Switched to Crisp English Mode');
      return { ...prev, tanglishDefault: next };
    });
  }, [setProgress, showToast]);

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

  const handleCycleWallpaper = useCallback(() => {
    setWallpaper((prev) => {
      const next: OSWallpaper = prev === 'frost' ? 'dawn' : prev === 'dawn' ? 'aurora' : 'frost';
      showToast(
        `Wallpaper: ${next === 'frost' ? 'Paper Grid' : next === 'dawn' ? 'Acid Mint' : 'Signal Lemon'}`
      );
      return next;
    });
  }, [setWallpaper, showToast]);

  const currentChapter = getChapterById(selectedChapterId);
  const masteredMarks = ALL_CHAPTERS.reduce(
    (sum, c) => (progress.completedChapters.includes(c.id) ? sum + c.approxMarks : sum),
    0
  );

  const timerLabel =
    stuckRunning || stuckSeconds < 120
      ? `${String(Math.floor(stuckSeconds / 60)).padStart(2, '0')}:${String(stuckSeconds % 60).padStart(2, '0')}`
      : '02:00';

  const handleAskAiFromTimer = useCallback(() => {
    setStuckExpired(false);
    setStuckDockOpen(false);
    handleAskAI(
      `I hit my 2-Minute Stuck Rule while practicing Chapter ${currentChapter.number}: ${currentChapter.title}! Give me ONLY the Opening Move trigger and Step 1 hint for this chapter's main board question so I can solve the rest myself.`
    );
  }, [currentChapter, handleAskAI]);

  const wallpaperClass =
    wallpaper === 'dawn'
      ? 'os-wallpaper-dawn'
      : wallpaper === 'aurora'
      ? 'os-wallpaper-aurora'
      : 'os-wallpaper-frost';

  return (
    <MotionConfig reducedMotion="user">
      <div
        className={`min-h-screen flex flex-col ${wallpaperClass} text-slate-900 relative overflow-x-clip transition-colors duration-500`}
      >
        {/* Ambient Translucent Depth Orbs */}
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 overflow-hidden -z-10"
        >
          <div className="ambient-orb absolute -top-28 -left-24 w-[480px] h-[480px] rounded-full bg-sky-300/25 blur-3xl" />
          <div className="ambient-orb-delayed absolute top-1/4 -right-28 w-[440px] h-[440px] rounded-full bg-indigo-300/20 blur-3xl" />
          <div className="ambient-orb absolute -bottom-32 left-1/3 w-[500px] h-[500px] rounded-full bg-emerald-200/20 blur-3xl" />
        </div>

        {/* Authentic macOS Top Menu Bar with Spotlight & Control Center */}
        <OSMenuBar
          activeTab={activeTab}
          activeChapterLabel={`Ch ${currentChapter.number}: ${currentChapter.shortTitle}`}
          masteredMarks={masteredMarks}
          timerLabel={timerLabel}
          timerRunning={stuckRunning}
          timerExpired={stuckExpired}
          tanglishEnabled={progress.tanglishDefault}
          soundEnabled={soundEnabled}
          wallpaper={wallpaper}
          onOpenSpotlight={() => setSpotlightOpen(true)}
          onToggleTimerWindow={() => {
            setStuckDockOpen((o) => {
              if (!o) focusWindow('timer');
              return !o;
            });
          }}
          onToggleAiWindow={() => {
            setAiChatOpen((o) => {
              if (!o) focusWindow('ai');
              return !o;
            });
          }}
          onToggleTanglish={handleToggleTanglish}
          onToggleSound={() => setSoundEnabled((s) => !s)}
          onChangeWallpaper={(wp) => {
            setWallpaper(wp);
            showToast(
              `Desktop wallpaper set to ${wp === 'frost' ? 'Paper Grid' : wp === 'dawn' ? 'Acid Mint' : 'Signal Lemon'}`
            );
          }}
          onSelectTab={setActiveTab}
        />

        {/* Neubrutalist OS Notification Toast Banner */}
        <AnimatePresence>
          {osToast && (
            <motion.div
              key={osToast.id}
              initial={{ opacity: 0, x: 32, scale: 0.95 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: 24, scale: 0.95 }}
              transition={{ type: 'spring', stiffness: 420, damping: 32 }}
              className="fixed top-14 right-4 z-[85] bg-[#FFE500] border-2 border-[#09090B] shadow-[4px_4px_0px_#09090B] rounded-xl px-4 py-3 flex items-center gap-3 max-w-[340px]"
            >
              <span className="w-7 h-7 rounded-lg bg-[#09090B] text-[#FFE500] flex items-center justify-center shrink-0">
                <Sparkles className="w-4 h-4" />
              </span>
              <span className="text-xs font-bold text-[#09090B] leading-snug">
                {osToast.text}
              </span>
              <button
                type="button"
                onClick={() => setOsToast(null)}
                aria-label="Dismiss notification"
                className="p-1 rounded-md text-[#09090B] hover:bg-black/10 cursor-pointer shrink-0"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Main Active OS Workspace */}
        <main className="flex-1 pb-28">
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
                  onSelectChapter={(id) => {
                    setSelectedChapterId(id);
                    setPyqIndex(0);
                  }}
                  activeStage={lessonStage}
                  onChangeStage={setLessonStage}
                  pyqIndex={pyqIndex}
                  onChangePyqIndex={setPyqIndex}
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
                  onOpenWhiteboard={() => {
                    setScratchpadOpen(true);
                    focusWindow('scratchpad');
                  }}
                />
              )}

              {activeTab === 'tuesday' && (
                <SprintView
                  day="tuesday"
                  blocks={TUESDAY_SPRINT_BLOCKS}
                  completedBlockIds={progress.completedSprintBlocks}
                  onToggleBlockDone={handleToggleSprintBlock}
                  onLaunchChapter={(id) => handleLaunchChapter(id, 1, 0)}
                  onNavigateTab={setActiveTab}
                />
              )}

              {activeTab === 'wednesday' && (
                <SprintView
                  day="wednesday"
                  blocks={WEDNESDAY_SPRINT_BLOCKS}
                  completedBlockIds={progress.completedSprintBlocks}
                  onToggleBlockDone={handleToggleSprintBlock}
                  onLaunchChapter={(id) => handleLaunchChapter(id, 1, 0)}
                  onNavigateTab={setActiveTab}
                />
              )}

              {activeTab === 'drill' && (
                <DrillView
                  answers={progress.drillAnswers}
                  onSelectAnswer={handleDrillAnswer}
                  onResetAll={handleResetDrill}
                  onRetryMissed={handleRetryMissedDrill}
                  onLaunchChapter={(id) => handleLaunchChapter(id, 1, 0)}
                  selectedBankChapterId={selectedChapterId}
                  onSelectBankChapter={setSelectedChapterId}
                  tanglishDefault={progress.tanglishDefault}
                  onToggleTanglish={handleToggleTanglish}
                  onAskAI={handleAskAI}
                  onOpenWhiteboard={() => {
                    setScratchpadOpen(true);
                    focusWindow('scratchpad');
                  }}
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
                  onLaunchChapter={(id) => handleLaunchChapter(id, 1, 0)}
                  currentChapterTitle={`Ch ${currentChapter.number}: ${currentChapter.shortTitle}`}
                />
              )}
            </motion.div>
          </AnimatePresence>
        </main>

        {/* Floating Draggable OS Window 1: 2-Minute Stuck Rule HUD */}
        <FloatingStuckTimer
          open={stuckDockOpen}
          onClose={() => setStuckDockOpen(false)}
          zIndex={getWindowZ('timer')}
          isFocused={focusedWindowId === 'timer'}
          onFocus={() => focusWindow('timer')}
          seconds={stuckSeconds}
          running={stuckRunning}
          expired={stuckExpired}
          onToggle={handleToggleStuckTimer}
          onReset={handleResetStuckTimer}
          onSetDuration={handleSetTimerDuration}
          onJumpToStepOne={handleJumpToStepOne}
          onAskAiStepOne={handleAskAiFromTimer}
          currentChapterTitle={`Ch ${currentChapter.number}: ${currentChapter.shortTitle}`}
        />

        {/* Floating Draggable OS Window 2: Maths Rough-Work Whiteboard */}
        <ScratchpadWindow
          open={scratchpadOpen}
          zIndex={getWindowZ('scratchpad')}
          isFocused={focusedWindowId === 'scratchpad'}
          onFocus={() => focusWindow('scratchpad')}
          onClose={() => setScratchpadOpen(false)}
          chapterTitle={`Ch ${currentChapter.number}: ${currentChapter.shortTitle}`}
          onNotify={showToast}
          onAskAI={(prompt) => handleAskAI(prompt)}
        />

        {/* Floating Draggable OS Window 3: Live AI Maths Teacher */}
        <AITutorChat
          open={aiChatOpen}
          onOpenChange={(next) => {
            setAiChatOpen(next);
            if (next) focusWindow('ai');
          }}
          zIndex={getWindowZ('ai')}
          isFocused={focusedWindowId === 'ai'}
          onFocus={() => focusWindow('ai')}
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

        {/* macOS Spotlight Command & Formula Search (⌘K) */}
        <SpotlightSearch
          open={spotlightOpen}
          onClose={() => setSpotlightOpen(false)}
          onJumpToChapter={(chId, stg, idx) => handleLaunchChapter(chId, stg ?? 1, idx ?? 0)}
          onOpenAiTeacher={(prompt) => {
            setAiChatOpen(true);
            focusWindow('ai');
            if (prompt) {
              setQueuedAiPrompt({ id: Date.now(), text: prompt });
            }
          }}
          onOpenScratchpad={() => {
            setScratchpadOpen(true);
            focusWindow('scratchpad');
          }}
          onOpenTimer={() => {
            setStuckDockOpen(true);
            focusWindow('timer');
          }}
          onToggleTanglish={handleToggleTanglish}
          onCycleWallpaper={handleCycleWallpaper}
        />

        {/* Bottom Floating macOS Glass Dock */}
        <OSDock
          activeTab={activeTab}
          onSelectTab={setActiveTab}
          aiOpen={aiChatOpen}
          onToggleAi={() => {
            setAiChatOpen((o) => {
              if (!o) focusWindow('ai');
              return !o;
            });
          }}
          scratchpadOpen={scratchpadOpen}
          onToggleScratchpad={() => {
            setScratchpadOpen((o) => {
              if (!o) focusWindow('scratchpad');
              return !o;
            });
          }}
          timerOpen={stuckDockOpen}
          timerRunning={stuckRunning}
          timerExpired={stuckExpired}
          onToggleTimer={() => {
            setStuckDockOpen((o) => {
              if (!o) focusWindow('timer');
              return !o;
            });
          }}
          onOpenSpotlight={() => setSpotlightOpen(true)}
        />
      </div>
    </MotionConfig>
  );
}
