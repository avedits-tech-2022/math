import React, { useState, useEffect, useMemo, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Search,
  BookOpen,
  ListChecks,
  Sigma,
  Sparkles,
  CornerDownLeft,
  X,
} from 'lucide-react';
import { ALL_CHAPTERS } from '../../data/chapters';
import { getChapterPyqWalkthroughs } from '../../data/repeatedPyqs';
import { MathSegment } from '../MathText';

interface SpotlightResult {
  id: string;
  category: 'Chapter' | 'Repeated PYQ' | 'Formula' | 'OS Action';
  title: string;
  subtitle: string;
  latex?: string;
  searchBlob: string;
  onSelect: () => void;
}

interface SpotlightSearchProps {
  open: boolean;
  onClose: () => void;
  onJumpToChapter: (chapterId: string, stage?: 1 | 2 | 3 | 4 | 5, pyqIndex?: number) => void;
  onOpenAiTeacher: (prompt?: string) => void;
  onOpenScratchpad: () => void;
  onOpenTimer: () => void;
  onToggleTanglish: () => void;
  onCycleWallpaper: () => void;
}

export const SpotlightSearch: React.FC<SpotlightSearchProps> = ({
  open,
  onClose,
  onJumpToChapter,
  onOpenAiTeacher,
  onOpenScratchpad,
  onOpenTimer,
  onToggleTanglish,
  onCycleWallpaper,
}) => {
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setQuery('');
      setSelectedIndex(0);
      const t = window.setTimeout(() => inputRef.current?.focus(), 60);
      return () => window.clearTimeout(t);
    }
  }, [open]);

  const allItems = useMemo<SpotlightResult[]>(() => {
    const list: SpotlightResult[] = [
      {
        id: 'act-ai',
        category: 'OS Action',
        title: 'Open AI Maths Teacher Window',
        subtitle: 'Launch floating AI Tutor for live step-by-step guidance',
        searchBlob: 'open ai teacher tutor chatbox doubt ask help',
        onSelect: () => onOpenAiTeacher(),
      },
      {
        id: 'act-whiteboard',
        category: 'OS Action',
        title: 'Open Rough-Work Whiteboard',
        subtitle: 'Launch floating graph-grid canvas for LPP, AOI & 3D sketches',
        searchBlob: 'whiteboard scratchpad draw canvas rough work graph sheet',
        onSelect: onOpenScratchpad,
      },
      {
        id: 'act-timer',
        category: 'OS Action',
        title: 'Open 2-Minute Stuck Rule Timer',
        subtitle: 'Start or dock the 2-minute reverse-engineering HUD',
        searchBlob: 'timer stuck rule 2 minute countdown clock',
        onSelect: onOpenTimer,
      },
      {
        id: 'act-tanglish',
        category: 'OS Action',
        title: 'Toggle Simple Tanglish Mode',
        subtitle: 'Switch intuition & PYQ explanations between English and Tanglish',
        searchBlob: 'tanglish tamil english language toggle mode',
        onSelect: onToggleTanglish,
      },
      {
        id: 'act-wallpaper',
        category: 'OS Action',
        title: 'Switch OS Desktop Wallpaper',
        subtitle: 'Cycle between Ventura Frost, Sonoma Dawn, and Aurora Glass',
        searchBlob: 'wallpaper theme background dark light frost dawn aurora',
        onSelect: onCycleWallpaper,
      },
    ];

    ALL_CHAPTERS.forEach((ch) => {
      list.push({
        id: `ch-${ch.id}`,
        category: 'Chapter',
        title: `Ch ${ch.number}: ${ch.title}`,
        subtitle: `~${ch.approxMarks} Marks · ${ch.examPriority} · Open Teacher Studio`,
        searchBlob: `chapter ${ch.number} ${ch.title} ${ch.shortTitle} ${ch.syllabusIn.join(' ')}`.toLowerCase(),
        onSelect: () => onJumpToChapter(ch.id, 1),
      });

      const pyqs = getChapterPyqWalkthroughs(ch);
      pyqs.forEach((pyq, idx) => {
        const title = pyq.archetypeTitle ?? `Ch ${ch.number} Board Question #${idx + 1}`;
        list.push({
          id: `pyq-${ch.id}-${idx}`,
          category: 'Repeated PYQ',
          title,
          subtitle: `Ch ${ch.number}: ${ch.shortTitle} · Stage 3 Type ${idx + 1} · ${pyq.totalMarks}M`,
          searchBlob: `pyq repeated board ch ${ch.number} ${ch.shortTitle} ${title} ${pyq.questionText} ${pyq.givenTrigger}`.toLowerCase(),
          onSelect: () => onJumpToChapter(ch.id, 3, idx),
        });
      });

      ch.keyFormulas.forEach((f, fIdx) => {
        list.push({
          id: `formula-${ch.id}-${fIdx}`,
          category: 'Formula',
          title: f.label,
          subtitle: `Ch ${ch.number}: ${ch.shortTitle} · ${f.note}`,
          latex: f.latex,
          searchBlob: `formula ch ${ch.number} ${ch.shortTitle} ${f.label} ${f.note} ${f.latex}`.toLowerCase(),
          onSelect: () => onJumpToChapter(ch.id, 1),
        });
      });
    });

    return list;
  }, [onJumpToChapter, onOpenAiTeacher, onOpenScratchpad, onOpenTimer, onToggleTanglish, onCycleWallpaper]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) {
      // Curated quick spotlight defaults
      return allItems
        .filter(
          (i) =>
            i.category === 'OS Action' ||
            i.id === 'pyq-ch11-3d-0' ||
            i.id === 'pyq-ch11-3d-1' ||
            i.id === 'pyq-ch11-3d-3' ||
            i.id === 'pyq-ch7-integrals-1'
        )
        .slice(0, 9);
    }
    const tokens = q.split(/\s+/).filter(Boolean);
    return allItems
      .filter((item) => tokens.every((tok) => item.searchBlob.includes(tok)))
      .slice(0, 12);
  }, [allItems, query]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      onClose();
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((prev) => (filtered.length > 0 ? (prev + 1) % filtered.length : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((prev) =>
        filtered.length > 0 ? (prev - 1 + filtered.length) % filtered.length : 0
      );
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const target = filtered[selectedIndex];
      if (target) {
        target.onSelect();
        onClose();
      } else if (query.trim()) {
        onOpenAiTeacher(query.trim());
        onClose();
      }
    }
  };

  const categoryIcon = (cat: SpotlightResult['category']) => {
    switch (cat) {
      case 'Chapter':
        return <BookOpen className="w-4 h-4 text-[#0071E3]" />;
      case 'Repeated PYQ':
        return <ListChecks className="w-4 h-4 text-emerald-600" />;
      case 'Formula':
        return <Sigma className="w-4 h-4 text-indigo-600" />;
      case 'OS Action':
        return <Sparkles className="w-4 h-4 text-amber-600" />;
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          onClick={onClose}
          className="fixed inset-0 z-[90] bg-slate-950/28 backdrop-blur-sm flex items-start justify-center pt-[12vh] px-4"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: -12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: -10 }}
            transition={{ type: 'spring', stiffness: 420, damping: 32 }}
            onClick={(e) => e.stopPropagation()}
            onKeyDown={handleKeyDown}
            className="w-full max-w-[640px] os-window os-window-focused rounded-2xl overflow-hidden"
          >
            {/* Spotlight Input Bar */}
            <div className="px-4 py-3.5 border-b border-slate-200/80 flex items-center gap-3 bg-white/80">
              <Search className="w-5 h-5 text-[#0071E3] shrink-0" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Spotlight Search — try 'image', 'shortest distance', 'King', 'Bayes', or 'whiteboard'..."
                className="flex-1 bg-transparent outline-none text-[15px] text-slate-900 placeholder:text-slate-400"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  className="p-1 rounded-lg text-slate-400 hover:text-slate-700 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
              <kbd className="hidden sm:inline-flex items-center px-2 py-0.5 rounded-md bg-slate-100 border border-slate-200 text-[10px] font-mono text-slate-500">
                ESC
              </kbd>
            </div>

            {/* Live Results List */}
            <div className="max-h-[54vh] overflow-y-auto p-2 space-y-1">
              {filtered.length > 0 ? (
                filtered.map((item, idx) => {
                  const active = idx === selectedIndex;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onMouseEnter={() => setSelectedIndex(idx)}
                      onClick={() => {
                        item.onSelect();
                        onClose();
                      }}
                      className={`w-full text-left px-3.5 py-2.5 rounded-xl flex items-start justify-between gap-3 transition-colors cursor-pointer ${
                        active ? 'bg-[#0071E3] text-white' : 'hover:bg-slate-100/90 text-slate-900'
                      }`}
                    >
                      <div className="flex items-start gap-3 min-w-0 flex-1">
                        <span
                          className={`mt-0.5 p-1.5 rounded-lg shrink-0 ${
                            active ? 'bg-white/20 [&>svg]:text-white' : 'bg-slate-100'
                          }`}
                        >
                          {categoryIcon(item.category)}
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="text-sm font-semibold truncate">{item.title}</div>
                          <div
                            className={`text-xs truncate ${
                              active ? 'text-sky-100' : 'text-slate-500'
                            }`}
                          >
                            {item.subtitle}
                          </div>
                          {item.latex && (
                            <div
                              className={`mt-1.5 px-2.5 py-1 rounded-lg text-xs overflow-x-auto ${
                                active
                                  ? 'bg-white/15 text-white [&_.katex]:text-white'
                                  : 'bg-slate-50 border border-slate-200/70 text-slate-800'
                              }`}
                            >
                              <MathSegment latex={item.latex} />
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0 self-center">
                        <span
                          className={`text-[10px] font-mono uppercase tracking-wide ${
                            active ? 'text-sky-100' : 'text-slate-400'
                          }`}
                        >
                          {item.category}
                        </span>
                        {active && <CornerDownLeft className="w-3.5 h-3.5 text-white" />}
                      </div>
                    </button>
                  );
                })
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    onOpenAiTeacher(query.trim());
                    onClose();
                  }}
                  className="w-full text-left px-4 py-4 rounded-xl bg-sky-50/90 hover:bg-sky-100/80 border border-sky-200 flex items-center justify-between gap-3 cursor-pointer"
                >
                  <div>
                    <div className="text-sm font-semibold text-slate-900">
                      Ask AI Maths Teacher: “{query}”
                    </div>
                    <div className="text-xs text-slate-600 mt-0.5">
                      Press Enter to open the floating AI Teacher window with this exact question
                    </div>
                  </div>
                  <CornerDownLeft className="w-4 h-4 text-[#0071E3] shrink-0" />
                </button>
              )}
            </div>

            {/* Footer Hints */}
            <div className="px-4 py-2 bg-slate-50/90 border-t border-slate-200/70 flex items-center justify-between text-[11px] text-slate-500">
              <span>MathsOS Spotlight · 13 Chapters · 50+ Repeated PYQs · All Formulas</span>
              <span className="hidden sm:inline font-mono">↑↓ Navigate · ↵ Open</span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
