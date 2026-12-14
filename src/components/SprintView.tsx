import React, { useState, useEffect } from 'react';
import {
  CheckCircle2,
  Circle,
  Play,
  Pause,
  RotateCcw,
  ArrowUpRight,
  Clock,
  BookOpen,
  Coffee,
} from 'lucide-react';
import { SprintBlock, NavTab } from '../types';
import { getChapterById } from '../data/chapters';

interface SprintViewProps {
  day: 'tuesday' | 'wednesday';
  blocks: SprintBlock[];
  completedBlockIds: string[];
  onToggleBlockDone: (blockId: string) => void;
  onLaunchChapter: (chapterId: string) => void;
  onNavigateTab: (tab: NavTab) => void;
}

function formatClock(totalSeconds: number): string {
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = totalSeconds % 60;
  if (h > 0) {
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export const SprintView: React.FC<SprintViewProps> = ({
  day,
  blocks,
  completedBlockIds,
  onToggleBlockDone,
  onLaunchChapter,
  onNavigateTab,
}) => {
  const [activeTimerBlockId, setActiveTimerBlockId] = useState<string>(blocks[0].id);
  const [secondsLeft, setSecondsLeft] = useState<number>(blocks[0].durationMinutes * 60);
  const [isRunning, setIsRunning] = useState<boolean>(false);

  // Sync timer when switching between Tuesday and Wednesday tabs
  useEffect(() => {
    setActiveTimerBlockId(blocks[0].id);
    setSecondsLeft(blocks[0].durationMinutes * 60);
    setIsRunning(false);
  }, [day, blocks]);

  useEffect(() => {
    if (!isRunning) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setIsRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [isRunning]);

  const activeBlock = blocks.find((b) => b.id === activeTimerBlockId) ?? blocks[0];

  const selectBlockForTimer = (block: SprintBlock, autoStart = false) => {
    setActiveTimerBlockId(block.id);
    setSecondsLeft(block.durationMinutes * 60);
    setIsRunning(autoStart);
  };

  const completedCount = blocks.filter((b) => completedBlockIds.includes(b.id)).length;
  const totalDayMarks = day === 'tuesday' ? 45 : 35;
  const completedMarks = Math.min(
    totalDayMarks,
    Math.round(
      blocks.reduce((sum, b) => (completedBlockIds.includes(b.id) ? sum + b.marksValue : sum), 0)
    )
  );

  return (
    <div className="max-w-[1220px] mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-8 space-y-6">
      {/* Header + Live Block Timer Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-7 glass-panel rounded-2xl p-6 flex flex-col justify-between space-y-4">
          <div className="space-y-1.5">
            <div className="text-xs font-medium text-[#0071E3]">
              {day === 'tuesday'
                ? 'Day 1 of 2 · Full Holiday Sprint · Target ~45 Marks'
                : 'Day 2 of 2 · School Day + Calculus Sprint · Target ~35 Marks'}
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
              {day === 'tuesday'
                ? 'Tuesday Sprint: Non-Calculus Scoring Powerhouse'
                : 'Wednesday Sprint: Calculus & Full-Paper Polish'}
            </h1>
            <p className="text-sm text-slate-600 leading-relaxed">
              {day === 'tuesday'
                ? 'Lock down the highest-predictability 45 marks first — Algebra, LPP, Vectors, 3D Lines, Probability, and Relations & ITF — so Wednesday belongs purely to Calculus.'
                : 'Conquer the 35-mark Calculus core in focused morning & evening blocks around school hours, then close with a rapid Marking Scheme scan.'}
            </p>
          </div>

          <div className="pt-3 border-t border-slate-200/70 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-slate-700">
                Sprint Progress: {completedCount} of {blocks.length} blocks done
              </span>
              <span className="font-mono tabular-nums font-semibold text-emerald-700">
                ~{completedMarks} / {totalDayMarks} Marks Locked
              </span>
            </div>
            <div className="h-2 w-full bg-slate-200/80 rounded-full overflow-hidden">
              <div
                className="h-full bg-emerald-600 rounded-full transition-all duration-300"
                style={{ width: `${(completedCount / blocks.length) * 100}%` }}
              />
            </div>
          </div>
        </div>

        {/* Live Sprint Block Countdown Timer */}
        <div className="lg:col-span-5 bg-slate-900 text-white rounded-2xl p-6 flex flex-col justify-between shadow-sm">
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-1">
              <div className="text-xs text-sky-300 font-medium flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5" />
                Live Block Focus Timer
              </div>
              <div className="text-sm font-semibold text-white line-clamp-1">{activeBlock.title}</div>
              <div className="text-xs text-slate-400 font-mono">{activeBlock.timeRange}</div>
            </div>
            <span className="text-xs font-mono text-slate-400 shrink-0">{activeBlock.durationMinutes} min</span>
          </div>

          <div className="my-4 font-mono tabular-nums text-4xl sm:text-5xl font-bold tracking-tight text-white">
            {formatClock(secondsLeft)}
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setIsRunning((r) => !r)}
              className="flex-1 py-2.5 px-4 rounded-xl bg-[#0071E3] hover:bg-[#0062C4] text-white text-xs font-semibold flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
            >
              {isRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              {isRunning ? 'Pause Block' : secondsLeft === 0 ? 'Restart Block' : 'Start Focus Block'}
            </button>
            <button
              type="button"
              onClick={() => {
                setIsRunning(false);
                setSecondsLeft(activeBlock.durationMinutes * 60);
              }}
              aria-label="Reset block timer"
              className="p-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 transition-colors"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Hour-by-Hour Interactive Schedule Timeline */}
      <div className="space-y-4">
        {blocks.map((block, index) => {
          const isDone = completedBlockIds.includes(block.id);
          const isActiveTimer = activeTimerBlockId === block.id;

          return (
            <React.Fragment key={block.id}>
              {/* School hours divider on Wednesday between 08:15 AM and 05:00 PM */}
              {day === 'wednesday' && index === 2 && (
                <div className="py-3 px-5 rounded-xl bg-slate-200/60 border border-slate-300/60 flex items-center justify-between text-xs text-slate-600">
                  <span className="flex items-center gap-2 font-medium">
                    <Coffee className="w-4 h-4 text-slate-500" />
                    08:15 AM – 05:00 PM · Regular School Hours + Post-School Rest &amp; Recharge
                  </span>
                  <span className="hidden sm:inline text-slate-500">Mental flash-review: formulas only</span>
                </div>
              )}

              <div
                className={`glass-panel rounded-2xl p-5 sm:p-6 transition-all ${
                  isDone ? 'opacity-80 bg-white/60' : ''
                } ${isActiveTimer ? 'ring-2 ring-[#0071E3]/30' : ''}`}
              >
                <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-5">
                  {/* Left: Checkbox + Time + Content */}
                  <div className="flex items-start gap-4 flex-1">
                    <button
                      type="button"
                      onClick={() => onToggleBlockDone(block.id)}
                      aria-label={isDone ? `Mark ${block.title} incomplete` : `Mark ${block.title} done`}
                      className="mt-0.5 shrink-0 text-slate-400 hover:text-emerald-600 transition-colors"
                    >
                      {isDone ? (
                        <CheckCircle2 className="w-6 h-6 text-emerald-600" />
                      ) : (
                        <Circle className="w-6 h-6" />
                      )}
                    </button>

                    <div className="space-y-2.5 flex-1">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                        <span className="font-mono tabular-nums font-semibold text-slate-800">
                          {block.timeRange}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums">{block.durationMinutes} mins</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-semibold text-[#0071E3]">{block.marksLabel}</span>
                        {isDone && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="font-semibold text-emerald-700">Completed</span>
                          </>
                        )}
                      </div>

                      <h2
                        className={`text-lg font-bold ${
                          isDone ? 'line-through text-slate-500' : 'text-slate-900'
                        }`}
                      >
                        {block.title}
                      </h2>

                      <p className="text-sm text-slate-600 leading-relaxed max-w-3xl">
                        {block.focusSummary}
                      </p>

                      {/* Target Micro-Checklist */}
                      <ul className="pt-1 space-y-1 text-xs text-slate-600">
                        {block.checklist.map((item) => (
                          <li key={item} className="flex items-start gap-2">
                            <span className="text-slate-400 select-none">–</span>
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  {/* Right: Action Buttons */}
                  <div className="flex flex-wrap lg:flex-col items-stretch sm:items-center lg:items-end gap-2 shrink-0 pl-10 lg:pl-0">
                    {block.targetChapterIds.map((cid) => {
                      const ch = getChapterById(cid);
                      return (
                        <button
                          key={cid}
                          type="button"
                          onClick={() => onLaunchChapter(cid)}
                          className="px-4 py-2 rounded-xl bg-[#0071E3] hover:bg-[#0062C4] text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap"
                        >
                          <BookOpen className="w-3.5 h-3.5" />
                          Launch Lesson: {ch.shortTitle}
                        </button>
                      );
                    })}

                    {block.targetActionTab && (
                      <button
                        type="button"
                        onClick={() => onNavigateTab(block.targetActionTab!)}
                        className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap"
                      >
                        {block.targetActionTab === 'drill'
                          ? 'Open 15-Question Drill'
                          : 'Open Step-Mark Cheatsheet'}
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </button>
                    )}

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => selectBlockForTimer(block, true)}
                        className={`px-3 py-2 rounded-xl border text-xs font-medium flex items-center gap-1.5 transition-colors whitespace-nowrap ${
                          isActiveTimer && isRunning
                            ? 'bg-sky-50 border-sky-200 text-[#0071E3]'
                            : 'bg-white border-slate-200 hover:bg-slate-50 text-slate-700'
                        }`}
                      >
                        <Clock className="w-3.5 h-3.5" />
                        {isActiveTimer ? 'Timer Loaded' : 'Run Timer'}
                      </button>

                      <button
                        type="button"
                        onClick={() => onToggleBlockDone(block.id)}
                        className={`px-3 py-2 rounded-xl border text-xs font-medium transition-colors whitespace-nowrap ${
                          isDone
                            ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                            : 'bg-white border-slate-200 hover:bg-slate-50 text-slate-700'
                        }`}
                      >
                        {isDone ? 'Done ✓' : 'Mark Done'}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
};
