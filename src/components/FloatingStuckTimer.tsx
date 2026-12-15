import React from 'react';
import { AnimatePresence } from 'motion/react';
import { Play, Pause, RotateCcw, ArrowRight, BellRing, Timer, GraduationCap } from 'lucide-react';
import { OSWindow } from './os/OSWindow';

interface FloatingStuckTimerProps {
  open: boolean;
  onClose: () => void;
  zIndex: number;
  isFocused: boolean;
  onFocus: () => void;
  seconds: number;
  running: boolean;
  expired: boolean;
  onToggle: () => void;
  onReset: () => void;
  onSetDuration: (seconds: number) => void;
  onJumpToStepOne: () => void;
  onAskAiStepOne: () => void;
  currentChapterTitle: string;
}

export const FloatingStuckTimer: React.FC<FloatingStuckTimerProps> = ({
  open,
  onClose,
  zIndex,
  isFocused,
  onFocus,
  seconds,
  running,
  expired,
  onToggle,
  onReset,
  onSetDuration,
  onJumpToStepOne,
  onAskAiStepOne,
  currentChapterTitle,
}) => {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  const formatted = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  const pct = Math.max(0, Math.min(100, (seconds / 120) * 100));
  const radius = 38;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - pct / 100);

  return (
    <AnimatePresence>
      {open && (
        <OSWindow
          title="2-Minute Stuck Rule HUD"
          subtitle={currentChapterTitle}
          icon={
            expired ? (
              <BellRing className="w-3.5 h-3.5 text-amber-400 animate-bounce" />
            ) : (
              <Timer className="w-3.5 h-3.5 text-sky-400" />
            )
          }
          zIndex={zIndex}
          isFocused={isFocused}
          onFocus={onFocus}
          onClose={onClose}
          darkTitleBar
          defaultPositionClass="top-14 right-5"
          sizeClass="w-[min(340px,calc(100vw-2rem))] h-auto"
        >
          <div className="p-4 bg-slate-900/95 text-white space-y-4">
            {/* Circular Countdown Ring & Presets */}
            <div className="flex items-center justify-between gap-4">
              <div className="relative w-24 h-24 shrink-0 flex items-center justify-center">
                <svg className="w-full h-full -rotate-90" viewBox="0 0 96 96">
                  <circle
                    cx="48"
                    cy="48"
                    r={radius}
                    fill="none"
                    stroke="rgba(148, 163, 184, 0.2)"
                    strokeWidth="6"
                  />
                  <circle
                    cx="48"
                    cy="48"
                    r={radius}
                    fill="none"
                    stroke={expired ? '#f59e0b' : running ? '#38bdf8' : '#0071E3'}
                    strokeWidth="6"
                    strokeLinecap="round"
                    strokeDasharray={circumference}
                    strokeDashoffset={dashOffset}
                    className="transition-all duration-500"
                  />
                </svg>
                <span className="absolute font-mono text-xl font-bold tabular-nums tracking-tight text-white">
                  {formatted}
                </span>
              </div>

              <div className="flex-1 space-y-2.5">
                <div className="text-[11px] text-slate-300 leading-snug">
                  {expired
                    ? '2 minutes hit! Stop staring and unlock Step 1 immediately.'
                    : 'Try spotting the Opening Move. When it hits 00:00, reverse-engineer Step 1.'}
                </div>
                <div className="flex items-center gap-1.5">
                  {[
                    { label: '1m', secs: 60 },
                    { label: '2m', secs: 120 },
                    { label: '5m', secs: 300 },
                  ].map((p) => (
                    <button
                      key={p.label}
                      type="button"
                      onClick={() => onSetDuration(p.secs)}
                      className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-[11px] font-mono font-semibold text-sky-200 transition-colors cursor-pointer"
                    >
                      {p.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {expired && (
              <div className="p-2.5 rounded-xl bg-amber-500/20 border border-amber-400/35 text-xs text-amber-100 leading-relaxed">
                Don’t waste 15 minutes frozen on one sum — reveal Step 1 or let AI Teacher nudge you!
              </div>
            )}

            {/* Playback Controls */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onToggle}
                className="flex-1 py-2.5 px-3 rounded-xl bg-[#0071E3] hover:bg-[#0062C4] text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                {running ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                {running ? 'Pause' : expired ? 'Restart' : 'Start Timer'}
              </button>
              <button
                type="button"
                onClick={onReset}
                className="p-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 transition-colors cursor-pointer"
                aria-label="Reset timer"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>

            {/* Rescue Actions */}
            <div className="space-y-1.5 pt-2 border-t border-white/10">
              <button
                type="button"
                onClick={onAskAiStepOne}
                className="w-full py-2 px-3 rounded-xl bg-sky-500/20 hover:bg-sky-500/30 border border-sky-400/30 text-sky-100 text-xs font-semibold flex items-center justify-between transition-colors cursor-pointer"
              >
                <span className="flex items-center gap-1.5">
                  <GraduationCap className="w-3.5 h-3.5 text-sky-300" />
                  Ask AI Teacher to Unstick Me
                </span>
                <ArrowRight className="w-3.5 h-3.5 text-sky-300" />
              </button>

              <button
                type="button"
                onClick={onJumpToStepOne}
                className="w-full py-2 px-3 rounded-xl bg-white/10 hover:bg-white/15 text-slate-100 text-xs font-medium flex items-center justify-between transition-colors cursor-pointer"
              >
                <span>Reveal Step 1 in Stage 3 PYQ</span>
                <ArrowRight className="w-3.5 h-3.5 text-sky-300" />
              </button>
            </div>
          </div>
        </OSWindow>
      )}
    </AnimatePresence>
  );
};
