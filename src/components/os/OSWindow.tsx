import React from 'react';
import { motion, useDragControls } from 'motion/react';
import { X, Minus, Maximize2, Minimize2 } from 'lucide-react';

interface OSWindowProps {
  title: string;
  subtitle?: string;
  icon?: React.ReactNode;
  zIndex: number;
  isFocused: boolean;
  onFocus: () => void;
  onClose: () => void;
  onMinimize?: () => void;
  expanded?: boolean;
  onToggleExpand?: () => void;
  headerActions?: React.ReactNode;
  defaultPositionClass?: string;
  sizeClass?: string;
  darkTitleBar?: boolean;
  children: React.ReactNode;
}

export const OSWindow: React.FC<OSWindowProps> = ({
  title,
  subtitle,
  icon,
  zIndex,
  isFocused,
  onFocus,
  onClose,
  onMinimize,
  expanded = false,
  onToggleExpand,
  headerActions,
  defaultPositionClass = 'bottom-24 right-5',
  sizeClass = 'w-[min(460px,calc(100vw-2rem))] h-[min(640px,calc(100vh-8.5rem))]',
  darkTitleBar = false,
  children,
}) => {
  const dragControls = useDragControls();

  return (
    <motion.section
      role="dialog"
      aria-label={title}
      drag={!expanded}
      dragControls={dragControls}
      dragListener={false}
      dragMomentum={false}
      dragElastic={0.04}
      onPointerDown={onFocus}
      initial={{ opacity: 0, scale: 0.93, y: 24 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.92, y: 22 }}
      transition={{ type: 'spring', stiffness: 380, damping: 32 }}
      style={{ zIndex }}
      className={`fixed flex flex-col overflow-hidden os-window ${
        isFocused ? 'os-window-focused' : 'opacity-[0.98]'
      } ${
        expanded
          ? 'top-12 left-3 right-3 bottom-24 sm:left-6 sm:right-6 rounded-2xl'
          : `${defaultPositionClass} ${sizeClass} rounded-2xl`
      }`}
    >
      {/* Neubrutalist Draggable OS Window Title Bar */}
      <div
        onPointerDown={(e) => {
          onFocus();
          if (!expanded) dragControls.start(e);
        }}
        onDoubleClick={() => onToggleExpand?.()}
        className={`px-3.5 py-2.5 flex items-center justify-between gap-3 select-none shrink-0 border-b-[2.5px] border-[#09090B] ${
          !expanded ? 'cursor-grab active:cursor-grabbing' : ''
        } ${
          darkTitleBar
            ? 'bg-[#09090B] text-white'
            : 'bg-[#FFE500] text-[#09090B]'
        }`}
      >
        {/* Left: Bold Ink-Bordered Window Controls */}
        <div
          className="flex items-center gap-1.5 shrink-0 group"
          onPointerDown={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            onClick={onClose}
            aria-label={`Close ${title}`}
            title="Close window"
            className="w-4 h-4 rounded-full bg-[#FF5C5C] border-2 border-[#09090B] flex items-center justify-center text-[#09090B] cursor-pointer transition-transform active:scale-90"
          >
            <X className="w-2.5 h-2.5 opacity-0 group-hover:opacity-100 transition-opacity stroke-[3]" />
          </button>
          <button
            type="button"
            onClick={onMinimize ?? onClose}
            aria-label={`Minimize ${title}`}
            title="Minimize to Dock"
            className="w-4 h-4 rounded-full bg-[#FFE500] border-2 border-[#09090B] flex items-center justify-center text-[#09090B] cursor-pointer transition-transform active:scale-90"
          >
            <Minus className="w-2.5 h-2.5 opacity-0 group-hover:opacity-100 transition-opacity stroke-[3]" />
          </button>
          {onToggleExpand && (
            <button
              type="button"
              onClick={onToggleExpand}
              aria-label={expanded ? `Restore ${title}` : `Maximize ${title}`}
              title={expanded ? 'Restore size' : 'Maximize window'}
              className="w-4 h-4 rounded-full bg-[#34D399] border-2 border-[#09090B] flex items-center justify-center text-[#09090B] cursor-pointer transition-transform active:scale-90"
            >
              {expanded ? (
                <Minimize2 className="w-2 h-2 opacity-0 group-hover:opacity-100 transition-opacity stroke-[3]" />
              ) : (
                <Maximize2 className="w-2 h-2 opacity-0 group-hover:opacity-100 transition-opacity stroke-[3]" />
              )}
            </button>
          )}
        </div>

        {/* Center: Window App Icon & Title */}
        <div className="flex items-center gap-2 min-w-0 flex-1 justify-center">
          {icon && <span className="shrink-0">{icon}</span>}
          <div className="min-w-0 text-center">
            <div className={`font-display text-xs font-extrabold tracking-tight truncate ${darkTitleBar ? 'text-white' : 'text-[#09090B]'}`}>
              {title}
            </div>
            {subtitle && (
              <div className={`text-[10.5px] font-mono truncate ${darkTitleBar ? 'text-[#FFE500]' : 'text-[#09090B]/80'}`}>
                {subtitle}
              </div>
            )}
          </div>
        </div>

        {/* Right: Extra Window Toolbar Actions */}
        <div
          className="flex items-center gap-1 shrink-0 min-w-[48px] justify-end"
          onPointerDown={(e) => e.stopPropagation()}
        >
          {headerActions}
        </div>
      </div>

      {/* Window Body */}
      <div className="flex-1 flex flex-col min-h-0 overflow-hidden">{children}</div>
    </motion.section>
  );
};
