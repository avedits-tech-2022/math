import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Command,
  Search,
  SlidersHorizontal,
  Timer,
  Languages,
  Volume2,
  VolumeX,
  Check,
  Sparkles,
  GraduationCap,
} from 'lucide-react';
import { NavTab } from '../../types';

export type OSWallpaper = 'frost' | 'dawn' | 'aurora';

interface OSMenuBarProps {
  activeTab: NavTab;
  activeChapterLabel: string;
  masteredMarks: number;
  timerLabel: string;
  timerRunning: boolean;
  timerExpired: boolean;
  tanglishEnabled: boolean;
  soundEnabled: boolean;
  wallpaper: OSWallpaper;
  onOpenSpotlight: () => void;
  onToggleTimerWindow: () => void;
  onToggleAiWindow: () => void;
  onToggleTanglish: () => void;
  onToggleSound: () => void;
  onChangeWallpaper: (wp: OSWallpaper) => void;
  onSelectTab: (tab: NavTab) => void;
}

const APP_TITLES: Record<NavTab, string> = {
  teacher: 'Teacher Studio',
  tuesday: 'Tuesday Sprint',
  wednesday: 'Wednesday Sprint',
  drill: 'AI PYQ Studio & Drill',
  stepmarks: 'Step-Mark Lab',
};

const WALLPAPER_OPTIONS: Array<{
  id: OSWallpaper;
  name: string;
  swatch: string;
}> = [
  { id: 'frost', name: 'Paper Grid', swatch: 'bg-[#FFFDF7]' },
  { id: 'dawn', name: 'Acid Mint', swatch: 'bg-[#A7F3D0]' },
  { id: 'aurora', name: 'Signal Lemon', swatch: 'bg-[#FEF08A]' },
];

export const OSMenuBar: React.FC<OSMenuBarProps> = ({
  activeTab,
  activeChapterLabel,
  masteredMarks,
  timerLabel,
  timerRunning,
  timerExpired,
  tanglishEnabled,
  soundEnabled,
  wallpaper,
  onOpenSpotlight,
  onToggleTimerWindow,
  onToggleAiWindow,
  onToggleTanglish,
  onToggleSound,
  onChangeWallpaper,
  onSelectTab,
}) => {
  const [controlCenterOpen, setControlCenterOpen] = useState(false);
  const [clockText, setClockText] = useState('');
  const ccRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      const formatted = now.toLocaleTimeString([], {
        weekday: 'short',
        hour: 'numeric',
        minute: '2-digit',
      });
      setClockText(formatted);
    };
    updateClock();
    const id = window.setInterval(updateClock, 15000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    if (!controlCenterOpen) return;
    const onDown = (e: MouseEvent) => {
      if (ccRef.current && !ccRef.current.contains(e.target as Node)) {
        setControlCenterOpen(false);
      }
    };
    window.addEventListener('mousedown', onDown);
    return () => window.removeEventListener('mousedown', onDown);
  }, [controlCenterOpen]);

  return (
    <header className="sticky top-0 z-50 h-12 os-menubar select-none">
      <div className="max-w-[1440px] mx-auto h-full px-3 sm:px-5 flex items-center justify-between gap-3">
        {/* Left: OS Brand + Active App Menu */}
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={() => onSelectTab('teacher')}
            className="flex items-center gap-2 px-2 py-1 rounded-lg hover:bg-[#FFE500] border-2 border-transparent hover:border-[#09090B] transition-colors cursor-pointer shrink-0"
          >
            <span className="w-6 h-6 rounded-md bg-[#FFE500] text-[#09090B] border-2 border-[#09090B] shadow-[2px_2px_0px_#09090B] flex items-center justify-center">
              <Command className="w-3.5 h-3.5 stroke-[2.5]" />
            </span>
            <span className="font-display text-xs font-extrabold tracking-tight text-[#09090B] whitespace-nowrap">
              MathsOS 12
            </span>
          </button>

          <span className="hidden sm:inline font-mono font-bold text-[#09090B]">/</span>

          <span className="hidden sm:inline text-xs font-bold text-[#09090B] whitespace-nowrap">
            {APP_TITLES[activeTab]}
          </span>

          <span className="hidden lg:inline text-[11px] font-mono text-slate-600 truncate max-w-[260px]">
            · {activeChapterLabel}
          </span>
        </div>

        {/* Center: Neubrutalist Spotlight Trigger Bar */}
        <button
          type="button"
          onClick={onOpenSpotlight}
          className="hidden md:flex items-center gap-2 px-3 py-1 rounded-lg bg-[#FFFDF7] hover:bg-[#FFE500] border-2 border-[#09090B] shadow-[2px_2px_0px_#09090B] text-xs font-semibold text-[#09090B] transition-all cursor-pointer min-w-[260px] justify-between"
        >
          <span className="flex items-center gap-1.5 truncate">
            <Search className="w-3.5 h-3.5 text-[#09090B] shrink-0 stroke-[2.5]" />
            <span className="truncate">Search chapters, PYQs, formulas…</span>
          </span>
          <kbd className="px-1.5 py-0.5 rounded bg-[#09090B] text-[#FFE500] text-[10px] font-mono font-bold shrink-0">
            ⌘K
          </kbd>
        </button>

        {/* Right: Live OS Status Bar & Control Center */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0 relative" ref={ccRef}>
          {/* Mobile Spotlight Icon */}
          <button
            type="button"
            onClick={onOpenSpotlight}
            aria-label="Open Spotlight Search"
            className="md:hidden p-1.5 rounded-lg border-2 border-[#09090B] bg-white hover:bg-[#FFE500] text-[#09090B] cursor-pointer"
          >
            <Search className="w-3.5 h-3.5" />
          </button>

          {/* AI Teacher Menu Bar Trigger */}
          <button
            type="button"
            onClick={onToggleAiWindow}
            className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#FFE500] hover:bg-[#FACC15] border-2 border-[#09090B] shadow-[2px_2px_0px_#09090B] text-[#09090B] text-[11px] font-extrabold transition-all cursor-pointer whitespace-nowrap"
          >
            <GraduationCap className="w-3.5 h-3.5 stroke-[2.5]" />
            AI Teacher
          </button>

          {/* Live 2-Min Timer Status */}
          <button
            type="button"
            onClick={onToggleTimerWindow}
            className={`px-2 py-1 rounded-lg border-2 border-[#09090B] shadow-[2px_2px_0px_#09090B] text-[11px] font-mono font-bold tabular-nums flex items-center gap-1 transition-colors cursor-pointer whitespace-nowrap ${
              timerExpired
                ? 'bg-[#FF5C5C] text-white'
                : timerRunning
                ? 'bg-[#2563EB] text-white'
                : 'bg-white hover:bg-[#F3F4F6] text-[#09090B]'
            }`}
          >
            <Timer className="w-3.5 h-3.5" />
            <span>{timerLabel}</span>
          </button>

          {/* Control Center Button */}
          <button
            type="button"
            onClick={() => setControlCenterOpen((o) => !o)}
            aria-label="Open MathsOS Control Center"
            title="Control Center"
            className={`p-1.5 rounded-lg border-2 border-[#09090B] shadow-[2px_2px_0px_#09090B] transition-colors cursor-pointer ${
              controlCenterOpen
                ? 'bg-[#09090B] text-[#FFE500]'
                : 'bg-white text-[#09090B] hover:bg-[#FFE500]'
            }`}
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
          </button>

          {/* Live OS Clock */}
          <span className="hidden sm:inline text-[11.5px] font-bold text-[#09090B] font-mono tabular-nums pl-1 whitespace-nowrap">
            {clockText}
          </span>

          {/* Control Center Popover */}
          <AnimatePresence>
            {controlCenterOpen && (
              <motion.div
                initial={{ opacity: 0, y: -8, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -8, scale: 0.96 }}
                transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                className="absolute top-10 right-0 w-[300px] os-window os-window-focused rounded-2xl p-4 space-y-3.5 z-[80]"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-900">MathsOS Control Center</span>
                  <span className="text-[11px] font-mono font-semibold text-[#0071E3] tabular-nums">
                    {masteredMarks} / 80M Ready
                  </span>
                </div>

                {/* Quick Toggles Grid */}
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={onToggleTanglish}
                    className={`p-3 rounded-xl border-2 border-[#09090B] shadow-[2px_2px_0px_#09090B] text-left transition-all cursor-pointer space-y-1 ${
                      tanglishEnabled
                        ? 'bg-[#FFE500] text-[#09090B]'
                        : 'bg-white text-[#09090B] hover:bg-[#F3F4F6]'
                    }`}
                  >
                    <Languages className="w-4 h-4" />
                    <div className="text-xs font-bold">Tanglish</div>
                    <div className="text-[10px] font-mono font-semibold">
                      {tanglishEnabled ? 'ACTIVE' : 'ENGLISH'}
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={onToggleSound}
                    className={`p-3 rounded-xl border-2 border-[#09090B] shadow-[2px_2px_0px_#09090B] text-left transition-all cursor-pointer space-y-1 ${
                      soundEnabled
                        ? 'bg-[#09090B] text-white'
                        : 'bg-white text-[#09090B] hover:bg-[#F3F4F6]'
                    }`}
                  >
                    {soundEnabled ? <Volume2 className="w-4 h-4 text-[#FFE500]" /> : <VolumeX className="w-4 h-4" />}
                    <div className="text-xs font-bold">Chimes</div>
                    <div className={`text-[10px] font-mono font-semibold ${soundEnabled ? 'text-[#34D399]' : 'text-slate-500'}`}>
                      {soundEnabled ? 'SOUND ON' : 'MUTED'}
                    </div>
                  </button>
                </div>

                {/* Desktop Wallpaper Switcher */}
                <div className="space-y-2 pt-2 border-t-2 border-[#09090B]">
                  <div className="text-[11px] font-mono font-bold uppercase text-[#09090B] flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-[#2563EB]" />
                    Paper Grid Theme
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    {WALLPAPER_OPTIONS.map((wp) => {
                      const active = wallpaper === wp.id;
                      return (
                        <button
                          key={wp.id}
                          type="button"
                          onClick={() => onChangeWallpaper(wp.id)}
                          className={`p-1.5 rounded-lg border-2 border-[#09090B] text-center transition-all cursor-pointer ${
                            active
                              ? 'bg-[#FFE500] shadow-[2px_2px_0px_#09090B]'
                              : 'bg-white hover:bg-[#F3F4F6]'
                          }`}
                        >
                          <div
                            className={`h-8 rounded-md border-2 border-[#09090B] ${wp.swatch} flex items-center justify-center`}
                          >
                            {active && <Check className="w-4 h-4 text-[#09090B] stroke-[3]" />}
                          </div>
                          <div className="text-[10px] font-bold text-[#09090B] mt-1 truncate">
                            {wp.name}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Readiness Progress Bar */}
                <div className="pt-2 border-t-2 border-[#09090B] space-y-1.5">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-bold text-[#09090B]">CBSE 2026–27 Mastery</span>
                    <span className="font-mono font-bold text-[#09090B] tabular-nums">
                      {Math.round((masteredMarks / 80) * 100)}%
                    </span>
                  </div>
                  <div className="h-3 rounded-md bg-white border-2 border-[#09090B] overflow-hidden">
                    <div
                      className="h-full bg-[#34D399] transition-all duration-300"
                      style={{ width: `${Math.min(100, (masteredMarks / 80) * 100)}%` }}
                    />
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </header>
  );
};
