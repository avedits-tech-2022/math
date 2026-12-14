import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Timer, Play, Pause, RotateCcw, X, ArrowRight, AlertTriangle, GraduationCap } from 'lucide-react';

interface FloatingStuckTimerProps {
  open: boolean;
  onClose: () => void;
  seconds: number;
  running: boolean;
  expired: boolean;
  onToggle: () => void;
  onReset: () => void;
  onJumpToStepOne: () => void;
  onAskAiStepOne: () => void;
  currentChapterTitle: string;
}

function formatMMSS(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export const FloatingStuckTimer: React.FC<FloatingStuckTimerProps> = ({
  open,
  onClose,
  seconds,
  running,
  expired,
  onToggle,
  onReset,
  onJumpToStepOne,
  onAskAiStepOne,
  currentChapterTitle,
}) => {
  const isLow = seconds > 0 && seconds <= 30;

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="region"
          aria-label="2-Minute Stuck Rule Timer"
          initial={{ opacity: 0, y: 20, scale: 0.94 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 18, scale: 0.94 }}
          transition={{ type: 'spring', stiffness: 360, damping: 28 }}
          className={`fixed bottom-24 right-5 z-40 w-[308px] sm:w-[330px] rounded-2xl p-4 shadow-2xl border ${
            expired
              ? 'bg-amber-950/95 backdrop-blur-2xl text-white border-amber-600/70'
              : 'glass-dark text-white'
          }`}
        >
          <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-white/10">
            <div className="flex items-center gap-2 text-xs font-semibold text-sky-300">
              <Timer className="w-4 h-4" />
              <span>2-Minute Stuck Rule</span>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Hide floating timer"
              className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="py-3 flex items-center justify-between gap-3">
            <div>
              <div
                className={`font-mono tabular-nums text-3xl font-bold tracking-tight ${
                  expired ? 'text-amber-300' : isLow ? 'text-amber-300' : 'text-white'
                }`}
              >
                {formatMMSS(seconds)}
              </div>
              <div className="text-[11px] text-slate-400 mt-0.5 truncate max-w-[165px]">
                Target: {currentChapterTitle}
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={onToggle}
                className="px-3 py-2 rounded-xl bg-[#0071E3] hover:bg-[#0062C4] text-white text-xs font-semibold flex items-center gap-1.5 transition-colors"
              >
                {running ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                {running ? 'Pause' : expired ? 'Restart' : 'Start'}
              </button>
              <button
                type="button"
                onClick={onReset}
                aria-label="Reset timer"
                className="p-2 rounded-xl bg-white/10 hover:bg-white/15 text-slate-200 transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {expired && (
            <div className="mb-3 p-2.5 rounded-xl bg-amber-900/60 border border-amber-500/40 text-xs text-amber-100 flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-300 shrink-0 mt-0.5" />
              <span>2:00 hit — stop staring! Reveal Step 1 or ask your AI Teacher immediately.</span>
            </div>
          )}

          <div className="space-y-2">
            <button
              type="button"
              onClick={onJumpToStepOne}
              className={`w-full py-2 px-3 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors ${
                expired
                  ? 'bg-amber-400 hover:bg-amber-300 text-slate-950'
                  : 'bg-white/10 hover:bg-white/15 text-white'
              }`}
            >
              Teach Me Step 1 in Teacher Mode
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={onAskAiStepOne}
              className="w-full py-2 px-3 rounded-xl bg-[#0071E3]/25 hover:bg-[#0071E3]/40 border border-sky-400/30 text-sky-200 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
            >
              <GraduationCap className="w-3.5 h-3.5" />
              Ask AI Teacher to Unstick Me
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
