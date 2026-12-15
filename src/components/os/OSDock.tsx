import React from 'react';
import { motion } from 'motion/react';
import {
  BookOpen,
  Sun,
  Flame,
  Zap,
  Award,
  GraduationCap,
  PenTool,
  Timer,
  Search,
} from 'lucide-react';
import { NavTab } from '../../types';

interface OSDockProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  aiOpen: boolean;
  onToggleAi: () => void;
  scratchpadOpen: boolean;
  onToggleScratchpad: () => void;
  timerOpen: boolean;
  timerRunning: boolean;
  timerExpired: boolean;
  onToggleTimer: () => void;
  onOpenSpotlight: () => void;
}

interface DockItem {
  id: string;
  label: string;
  shortLabel: string;
  icon: React.ComponentType<{ className?: string }>;
  tileColor: string;
  active: boolean;
  pulse?: boolean;
  onClick: () => void;
}

export const OSDock: React.FC<OSDockProps> = ({
  activeTab,
  onSelectTab,
  aiOpen,
  onToggleAi,
  scratchpadOpen,
  onToggleScratchpad,
  timerOpen,
  timerRunning,
  timerExpired,
  onToggleTimer,
  onOpenSpotlight,
}) => {
  const workspaceApps: DockItem[] = [
    {
      id: 'teacher',
      label: 'Teacher Studio',
      shortLabel: 'Teacher',
      icon: BookOpen,
      tileColor: 'bg-[#2563EB] text-white',
      active: activeTab === 'teacher',
      onClick: () => onSelectTab('teacher'),
    },
    {
      id: 'tuesday',
      label: 'Tuesday Sprint (~45M)',
      shortLabel: 'Tue 45M',
      icon: Sun,
      tileColor: 'bg-[#FFE500] text-[#09090B]',
      active: activeTab === 'tuesday',
      onClick: () => onSelectTab('tuesday'),
    },
    {
      id: 'wednesday',
      label: 'Wednesday Sprint (~35M)',
      shortLabel: 'Wed 35M',
      icon: Flame,
      tileColor: 'bg-[#FF5C5C] text-white',
      active: activeTab === 'wednesday',
      onClick: () => onSelectTab('wednesday'),
    },
    {
      id: 'drill',
      label: 'Live AI PYQ Studio & Drill',
      shortLabel: 'AI PYQs',
      icon: Zap,
      tileColor: 'bg-[#A78BFA] text-[#09090B]',
      active: activeTab === 'drill',
      onClick: () => onSelectTab('drill'),
    },
    {
      id: 'stepmarks',
      label: 'CBSE Step-Mark Lab',
      shortLabel: 'Marks',
      icon: Award,
      tileColor: 'bg-[#34D399] text-[#09090B]',
      active: activeTab === 'stepmarks',
      onClick: () => onSelectTab('stepmarks'),
    },
  ];

  const utilityApps: DockItem[] = [
    {
      id: 'ai-teacher',
      label: 'AI Maths Teacher',
      shortLabel: 'AI Tutor',
      icon: GraduationCap,
      tileColor: 'bg-[#FFE500] text-[#09090B]',
      active: aiOpen,
      onClick: onToggleAi,
    },
    {
      id: 'scratchpad',
      label: 'Rough-Work Whiteboard',
      shortLabel: 'Canvas',
      icon: PenTool,
      tileColor: 'bg-white text-[#09090B]',
      active: scratchpadOpen,
      onClick: onToggleScratchpad,
    },
    {
      id: 'timer',
      label: '2-Minute Stuck Timer',
      shortLabel: 'Timer',
      icon: Timer,
      tileColor: timerExpired
        ? 'bg-[#FF5C5C] text-white'
        : timerRunning
        ? 'bg-[#2563EB] text-white'
        : 'bg-[#09090B] text-white',
      active: timerOpen || timerRunning,
      pulse: timerExpired,
      onClick: onToggleTimer,
    },
    {
      id: 'spotlight',
      label: 'Spotlight Search (⌘K)',
      shortLabel: 'Search',
      icon: Search,
      tileColor: 'bg-[#09090B] text-[#FFE500]',
      active: false,
      onClick: onOpenSpotlight,
    },
  ];

  const renderDockButton = (item: DockItem) => {
    const Icon = item.icon;
    return (
      <div key={item.id} className="relative group flex flex-col items-center">
        {/* Sharp Neubrutalist Hover Tooltip */}
        <span className="pointer-events-none hidden sm:block absolute -top-11 px-2.5 py-1 rounded-md bg-[#09090B] text-[#FFE500] border-2 border-[#09090B] shadow-[2px_2px_0px_#FFE500] text-[11px] font-mono font-bold whitespace-nowrap opacity-0 translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-150">
          {item.label}
        </span>

        <motion.button
          type="button"
          whileHover={{ y: -6, scale: 1.08 }}
          whileTap={{ scale: 0.94 }}
          transition={{ type: 'spring', stiffness: 480, damping: 24 }}
          onClick={item.onClick}
          aria-label={item.label}
          className={`w-10 h-10 sm:w-11 sm:h-11 rounded-xl ${item.tileColor} flex items-center justify-center border-2 border-[#09090B] shadow-[3px_3px_0px_#09090B] cursor-pointer ${
            item.pulse ? 'animate-pulse ring-2 ring-[#FFE500]' : ''
          }`}
        >
          <Icon className="w-5 h-5 stroke-[2.25]" />
        </motion.button>

        {/* Bold Neubrutalist Active Bar */}
        <span
          className={`mt-1.5 h-1.5 rounded-sm transition-all duration-150 ${
            item.active ? 'w-5 bg-[#09090B] opacity-100' : 'w-1.5 bg-transparent opacity-0'
          }`}
        />
      </div>
    );
  };

  return (
    <div className="fixed bottom-3 left-1/2 -translate-x-1/2 z-40 max-w-[calc(100vw-1rem)]">
      <nav
        aria-label="MathsOS Application Dock"
        className="os-dock rounded-2xl px-3 sm:px-4 pt-2.5 pb-1.5 flex items-end gap-2 sm:gap-2.5 overflow-x-auto"
      >
        {workspaceApps.map(renderDockButton)}

        {/* Bold Neubrutalist Dock Divider */}
        <div
          aria-hidden="true"
          className="w-[2.5px] h-9 bg-[#09090B] mx-0.5 sm:mx-1 mb-2.5 shrink-0"
        />

        {utilityApps.map(renderDockButton)}
      </nav>
    </div>
  );
};
