import React, { useState } from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  Timer,
  AlertTriangle,
  ArrowRight,
  CheckSquare,
  Square,
  ShieldCheck,
  BookOpen,
} from 'lucide-react';
import { STEP_MARK_RUBRICS, DELETED_SYLLABUS_SHIELD } from '../data/sprintData';

interface StepMarksViewProps {
  stuckSeconds: number;
  stuckRunning: boolean;
  stuckExpired: boolean;
  onToggleStuckTimer: () => void;
  onResetStuckTimer: () => void;
  onJumpToStepOne: () => void;
  onLaunchChapter: (chapterId: string) => void;
  currentChapterTitle: string;
}

function formatMMSS(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export const StepMarksView: React.FC<StepMarksViewProps> = ({
  stuckSeconds,
  stuckRunning,
  stuckExpired,
  onToggleStuckTimer,
  onResetStuckTimer,
  onJumpToStepOne,
  onLaunchChapter,
  currentChapterTitle,
}) => {
  const [selectedRubricId, setSelectedRubricId] = useState<string>(STEP_MARK_RUBRICS[0].id);
  const [checkedSteps, setCheckedSteps] = useState<Record<string, boolean[]>>(() => {
    const initial: Record<string, boolean[]> = {};
    for (const r of STEP_MARK_RUBRICS) {
      // Pre-check first 3 steps to illustrate partial mark rescue immediately
      initial[r.id] = r.steps.map((_, idx) => idx < 3);
    }
    return initial;
  });

  const activeRubric = STEP_MARK_RUBRICS.find((r) => r.id === selectedRubricId) ?? STEP_MARK_RUBRICS[0];
  const stepStates = checkedSteps[activeRubric.id] ?? activeRubric.steps.map(() => false);

  const rescuedMarks = activeRubric.steps.reduce(
    (sum, s, idx) => (stepStates[idx] ? sum + s.marks : sum),
    0
  );

  const toggleRubricStep = (idx: number) => {
    setCheckedSteps((prev) => {
      const curr = [...(prev[activeRubric.id] ?? activeRubric.steps.map(() => false))];
      curr[idx] = !curr[idx];
      return { ...prev, [activeRubric.id]: curr };
    });
  };

  return (
    <div className="max-w-[1220px] mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-8 space-y-8">
      {/* Top Section: 2-Minute Stuck Rule Reverse-Engineering Timer */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-7 glass-panel rounded-2xl p-6 flex flex-col justify-between space-y-4">
          <div className="space-y-2">
            <div className="text-xs font-medium text-[#0071E3]">
              Anti-Freeze Protocol · Zero Wasted Minutes in 48 Hours
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
              The 2-Minute Stuck Rule &amp; CBSE Step-Mark Cheatsheet
            </h1>
            <p className="text-sm text-slate-600 leading-relaxed">
              The #1 killer during a 48-hour board sprint is staring blankly at one tough problem for 25 minutes.
              Start the 2-minute reverse-engineering timer whenever you practice a PYQ: if your pen hasn’t written
              the Opening Move by 00:00, stop staring and immediately reveal Step 1 in Teacher Mode!
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 text-xs">
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/70 space-y-1">
              <div className="font-mono font-semibold text-slate-900">02:00 → 00:30</div>
              <div className="text-slate-600">Scan keywords, spot the chapter blueprint, write Given &amp; Formula.</div>
            </div>
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/70 space-y-1">
              <div className="font-mono font-semibold text-amber-700">00:30 → 00:00</div>
              <div className="text-slate-600">Final check: Can you start Step 1 cleanly on paper?</div>
            </div>
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/70 space-y-1">
              <div className="font-mono font-semibold text-[#0071E3]">At 00:00 Alert</div>
              <div className="text-slate-600">Stop staring! Click “Teach Me Step 1”, understand WHY, and re-solve.</div>
            </div>
          </div>
        </div>

        {/* Synchronized 2-Minute Command Card */}
        <div
          className={`lg:col-span-5 rounded-2xl p-6 flex flex-col justify-between shadow-sm transition-colors ${
            stuckExpired ? 'bg-amber-950 text-white' : 'bg-slate-900 text-white'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-sky-300 flex items-center gap-1.5">
              <Timer className="w-4 h-4" />
              2-Minute Reverse-Engineering Timer
            </span>
            <span className="text-xs text-slate-400">
              {stuckExpired ? 'Time Up!' : stuckRunning ? 'Running' : 'Ready'}
            </span>
          </div>

          <div className="my-4">
            <div className="font-mono tabular-nums text-5xl font-bold tracking-tight">
              {formatMMSS(stuckSeconds)}
            </div>
            {stuckExpired ? (
              <div className="mt-2 text-xs text-amber-200 flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-300" />
                <span>
                  2:00 reached — stop staring! Reverse-engineer Step 1 in{' '}
                  <strong className="text-white">{currentChapterTitle}</strong> right now.
                </span>
              </div>
            ) : (
              <p className="mt-2 text-xs text-slate-400">
                Also stays dockable in the bottom-right corner across every tab.
              </p>
            )}
          </div>

          <div className="space-y-2.5">
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={onToggleStuckTimer}
                className="flex-1 py-2.5 px-4 rounded-xl bg-[#0071E3] hover:bg-[#0062C4] text-white text-xs font-semibold flex items-center justify-center gap-2 transition-colors"
              >
                {stuckRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                {stuckRunning ? 'Pause' : stuckExpired ? 'Restart 2:00' : 'Start 2:00 Rule'}
              </button>
              <button
                type="button"
                onClick={onResetStuckTimer}
                aria-label="Reset 2 minute timer"
                className="p-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 transition-colors"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>

            <button
              type="button"
              onClick={onJumpToStepOne}
              className="w-full py-2.5 px-4 rounded-xl bg-white/10 hover:bg-white/15 text-white text-xs font-semibold flex items-center justify-center gap-2 transition-colors"
            >
              Teach Me Step 1 ({currentChapterTitle})
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Interactive CBSE Step-Marking Rescue Simulator */}
      <section className="glass-panel rounded-2xl p-6 space-y-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-4 border-b border-slate-200/70">
          <div className="space-y-1">
            <div className="text-xs font-medium text-[#0071E3]">
              CBSE Official Step-Marking Strategy · Never Leave a 5-Marker Blank
            </div>
            <h2 className="text-xl font-bold text-slate-900">
              Interactive Partial-Marks Rescue Simulator
            </h2>
            <p className="text-sm text-slate-600">
              Select a 5-mark board question archetype and toggle the steps you wrote to see how many CBSE step marks you still earn even if stuck mid-calculation.
            </p>
          </div>

          <div className="px-4 py-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-right shrink-0">
            <div className="text-[11px] font-medium text-emerald-800">Marks Rescued</div>
            <div className="font-mono tabular-nums text-2xl font-bold text-emerald-700">
              {rescuedMarks.toFixed(1)} / {activeRubric.totalMarks}
            </div>
          </div>
        </div>

        {/* Archetype Selector Tabs */}
        <div className="flex flex-wrap gap-1.5 p-1 bg-slate-100 rounded-xl">
          {STEP_MARK_RUBRICS.map((r) => (
            <button
              key={r.id}
              type="button"
              onClick={() => setSelectedRubricId(r.id)}
              className={`px-3 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                r.id === activeRubric.id
                  ? 'bg-white text-slate-900 shadow-xs font-semibold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {r.chapterName}
            </button>
          ))}
        </div>

        {/* Selected Rubric Checklist */}
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-base font-bold text-slate-900">{activeRubric.questionType}</h3>
            <button
              type="button"
              onClick={() => onLaunchChapter(activeRubric.chapterId)}
              className="text-xs font-semibold text-[#0071E3] hover:underline flex items-center gap-1.5"
            >
              <BookOpen className="w-3.5 h-3.5" />
              Practice Full PYQ in Teacher Mode
            </button>
          </div>

          <div className="space-y-2.5">
            {activeRubric.steps.map((step, idx) => {
              const checked = Boolean(stepStates[idx]);
              return (
                <button
                  key={step.label}
                  type="button"
                  onClick={() => toggleRubricStep(idx)}
                  className={`w-full text-left p-4 rounded-xl border flex items-start justify-between gap-4 transition-all ${
                    checked
                      ? 'bg-emerald-50/70 border-emerald-300'
                      : 'bg-white border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    {checked ? (
                      <CheckSquare className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                    ) : (
                      <Square className="w-5 h-5 text-slate-300 shrink-0 mt-0.5" />
                    )}
                    <div>
                      <div className="text-sm font-semibold text-slate-900">{step.label}</div>
                      <div className="text-xs text-slate-600 mt-0.5">{step.tip}</div>
                    </div>
                  </div>
                  <span
                    className={`font-mono tabular-nums text-xs font-bold shrink-0 ${
                      checked ? 'text-emerald-700' : 'text-slate-400'
                    }`}
                  >
                    +{step.marks.toFixed(1)} M
                  </span>
                </button>
              );
            })}
          </div>

          <div className="p-4 rounded-xl bg-slate-900 text-slate-100 text-xs leading-relaxed">
            <strong className="text-sky-300">Evaluator Reality: </strong>
            {activeRubric.rescueNote}
          </div>
        </div>
      </section>

      {/* 2026–27 Deleted Topics Safety Shield */}
      <section className="glass-panel rounded-2xl p-6 space-y-4">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-5 h-5 text-emerald-600" />
          <h2 className="text-lg font-bold text-slate-900">
            2026–27 CBSE Syllabus Guardrail — What to Skip vs. What Scores
          </h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm border-collapse">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500 text-xs">
                <th className="py-2.5 pr-4 font-semibold">Chapter Group</th>
                <th className="py-2.5 px-4 font-semibold text-rose-700">Deleted (Skip Completely)</th>
                <th className="py-2.5 pl-4 font-semibold text-emerald-700">High-Yield 2026–27 Focus</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/70">
              {DELETED_SYLLABUS_SHIELD.map((row) => (
                <tr key={row.unit} className="align-top">
                  <td className="py-3 pr-4 font-semibold text-slate-900 whitespace-nowrap">{row.unit}</td>
                  <td className="py-3 px-4 text-slate-600">{row.deleted}</td>
                  <td className="py-3 pl-4 text-slate-800">{row.focusInstead}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
