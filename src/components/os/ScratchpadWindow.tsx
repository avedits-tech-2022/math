import React, { useRef, useState, useEffect, useCallback } from 'react';
import {
  PenTool,
  Highlighter,
  Eraser,
  Undo2,
  Trash2,
  Download,
  Grid,
  Sparkles,
} from 'lucide-react';
import { OSWindow } from './OSWindow';

type DrawTool = 'pen' | 'highlighter' | 'eraser';
type PaperGrid = 'graph' | 'dots' | 'blank';

interface StrokePoint {
  x: number;
  y: number;
}

interface Stroke {
  tool: DrawTool;
  color: string;
  width: number;
  points: StrokePoint[];
}

interface ScratchpadWindowProps {
  open: boolean;
  zIndex: number;
  isFocused: boolean;
  onFocus: () => void;
  onClose: () => void;
  chapterTitle: string;
  onNotify?: (msg: string) => void;
  onAskAI?: (prompt: string) => void;
}

const PEN_COLORS = [
  { id: 'ink', label: 'Ink', value: '#0f172a' },
  { id: 'blue', label: 'Blue', value: '#0071E3' },
  { id: 'crimson', label: 'Red', value: '#e11d48' },
  { id: 'emerald', label: 'Green', value: '#059669' },
];

export const ScratchpadWindow: React.FC<ScratchpadWindowProps> = ({
  open,
  zIndex,
  isFocused,
  onFocus,
  onClose,
  chapterTitle,
  onNotify,
  onAskAI,
}) => {
  const [expanded, setExpanded] = useState(false);
  const [tool, setTool] = useState<DrawTool>('pen');
  const [color, setColor] = useState('#0f172a');
  const [paper, setPaper] = useState<PaperGrid>('graph');
  const [strokes, setStrokes] = useState<Stroke[]>([]);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const activeStrokeRef = useRef<Stroke | null>(null);
  const isDrawingRef = useRef(false);

  const redrawCanvas = useCallback(
    (strokeList: Stroke[], current?: Stroke | null) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const dpr = window.devicePixelRatio || 1;
      const w = canvas.width / dpr;
      const h = canvas.height / dpr;

      ctx.save();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // Paper base
      ctx.fillStyle = '#fcfdff';
      ctx.fillRect(0, 0, w, h);

      // Optional grid for LPP, AOI curves, 3D axes
      if (paper === 'graph') {
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.22)';
        ctx.lineWidth = 1;
        const step = 24;
        ctx.beginPath();
        for (let x = step; x < w; x += step) {
          ctx.moveTo(x, 0);
          ctx.lineTo(x, h);
        }
        for (let y = step; y < h; y += step) {
          ctx.moveTo(0, y);
          ctx.lineTo(w, y);
        }
        ctx.stroke();

        // Subtle major axes
        ctx.strokeStyle = 'rgba(0, 113, 227, 0.16)';
        ctx.beginPath();
        ctx.moveTo(0, Math.round(h / 2));
        ctx.lineTo(w, Math.round(h / 2));
        ctx.moveTo(Math.round(w / 2), 0);
        ctx.lineTo(Math.round(w / 2), h);
        ctx.stroke();
      } else if (paper === 'dots') {
        ctx.fillStyle = 'rgba(100, 116, 139, 0.30)';
        const step = 22;
        for (let x = step; x < w; x += step) {
          for (let y = step; y < h; y += step) {
            ctx.beginPath();
            ctx.arc(x, y, 1.15, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }

      const all = current ? [...strokeList, current] : strokeList;
      for (const s of all) {
        if (s.points.length < 1) continue;
        ctx.save();
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        if (s.tool === 'eraser') {
          ctx.strokeStyle = '#fcfdff';
          ctx.lineWidth = 22;
        } else if (s.tool === 'highlighter') {
          ctx.strokeStyle = s.color;
          ctx.globalAlpha = 0.26;
          ctx.lineWidth = 16;
        } else {
          ctx.strokeStyle = s.color;
          ctx.lineWidth = s.width;
        }

        ctx.beginPath();
        ctx.moveTo(s.points[0].x, s.points[0].y);
        for (let i = 1; i < s.points.length; i++) {
          const prev = s.points[i - 1];
          const curr = s.points[i];
          const midX = (prev.x + curr.x) / 2;
          const midY = (prev.y + curr.y) / 2;
          ctx.quadraticCurveTo(prev.x, prev.y, midX, midY);
        }
        if (s.points.length === 1) {
          ctx.lineTo(s.points[0].x + 0.5, s.points[0].y + 0.5);
        }
        ctx.stroke();
        ctx.restore();
      }

      ctx.restore();
    },
    [paper]
  );

  // Sync canvas physical dimensions with container
  useEffect(() => {
    if (!open) return;
    const resize = () => {
      const canvas = canvasRef.current;
      const container = containerRef.current;
      if (!canvas || !container) return;
      const rect = container.getBoundingClientRect();
      const dpr = window.devicePixelRatio || 1;
      canvas.width = Math.max(1, Math.floor(rect.width * dpr));
      canvas.height = Math.max(1, Math.floor(rect.height * dpr));
      redrawCanvas(strokes, activeStrokeRef.current);
    };

    const raf = window.requestAnimationFrame(resize);
    const observer = new ResizeObserver(resize);
    if (containerRef.current) observer.observe(containerRef.current);
    return () => {
      window.cancelAnimationFrame(raf);
      observer.disconnect();
    };
  }, [open, expanded, strokes, redrawCanvas]);

  useEffect(() => {
    if (open) redrawCanvas(strokes, activeStrokeRef.current);
  }, [open, strokes, paper, redrawCanvas]);

  const getLocalPoint = (e: React.PointerEvent<HTMLCanvasElement>): StrokePoint => {
    const rect = e.currentTarget.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    isDrawingRef.current = true;
    const pt = getLocalPoint(e);
    activeStrokeRef.current = {
      tool,
      color,
      width: tool === 'pen' ? 2.4 : 16,
      points: [pt],
    };
    redrawCanvas(strokes, activeStrokeRef.current);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current || !activeStrokeRef.current) return;
    const pt = getLocalPoint(e);
    activeStrokeRef.current.points.push(pt);
    redrawCanvas(strokes, activeStrokeRef.current);
  };

  const handlePointerUp = () => {
    if (!isDrawingRef.current || !activeStrokeRef.current) return;
    isDrawingRef.current = false;
    const finished = activeStrokeRef.current;
    activeStrokeRef.current = null;
    setStrokes((prev) => [...prev, finished]);
  };

  const handleUndo = () => {
    setStrokes((prev) => prev.slice(0, -1));
  };

  const handleClear = () => {
    setStrokes([]);
  };

  const handleDownload = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const url = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = url;
    a.download = `mathsmentor-roughwork-${Date.now()}.png`;
    a.click();
    onNotify?.('Rough-work sheet saved as PNG');
  };

  if (!open) return null;

  return (
    <OSWindow
      title="Maths Rough-Work Whiteboard"
      subtitle={`Scratchpad · ${chapterTitle}`}
      icon={<PenTool className="w-3.5 h-3.5 text-[#0071E3]" />}
      zIndex={zIndex}
      isFocused={isFocused}
      onFocus={onFocus}
      onClose={onClose}
      expanded={expanded}
      onToggleExpand={() => setExpanded((e) => !e)}
      defaultPositionClass="bottom-24 left-5"
      sizeClass="w-[min(540px,calc(100vw-2rem))] h-[min(520px,calc(100vh-9rem))]"
    >
      {/* Whiteboard Toolbar */}
      <div className="px-3 py-2 bg-slate-50/90 border-b border-slate-200/80 flex flex-wrap items-center justify-between gap-2 shrink-0">
        {/* Tools */}
        <div className="flex items-center gap-1 bg-slate-200/60 p-1 rounded-xl">
          {(
            [
              { id: 'pen', label: 'Pen', icon: PenTool },
              { id: 'highlighter', label: 'Highlight', icon: Highlighter },
              { id: 'eraser', label: 'Eraser', icon: Eraser },
            ] as const
          ).map((item) => {
            const Icon = item.icon;
            const active = tool === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTool(item.id)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold flex items-center gap-1 transition-all cursor-pointer ${
                  active
                    ? 'bg-white text-[#0071E3] shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">{item.label}</span>
              </button>
            );
          })}
        </div>

        {/* Ink Swatches */}
        <div className="flex items-center gap-1.5">
          {PEN_COLORS.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => {
                setColor(c.value);
                if (tool === 'eraser') setTool('pen');
              }}
              aria-label={`Color ${c.label}`}
              className={`w-5 h-5 rounded-full border-2 transition-transform cursor-pointer ${
                color === c.value && tool !== 'eraser'
                  ? 'border-[#0071E3] scale-115 shadow-xs'
                  : 'border-white shadow-xs hover:scale-110'
              }`}
              style={{ backgroundColor: c.value }}
            />
          ))}
        </div>

        {/* Paper Grid + Utility Actions */}
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() =>
              setPaper((p) => (p === 'graph' ? 'dots' : p === 'dots' ? 'blank' : 'graph'))
            }
            title="Switch paper grid (Graph / Dots / Blank)"
            className="px-2 py-1 rounded-lg bg-white border border-slate-200 text-[11px] font-medium text-slate-700 hover:bg-slate-100 flex items-center gap-1 cursor-pointer"
          >
            <Grid className="w-3.5 h-3.5 text-[#0071E3]" />
            <span className="capitalize">{paper}</span>
          </button>
          <button
            type="button"
            onClick={handleUndo}
            disabled={strokes.length === 0}
            title="Undo stroke"
            className="p-1.5 rounded-lg bg-white border border-slate-200 text-slate-600 hover:text-slate-900 disabled:opacity-40 cursor-pointer"
          >
            <Undo2 className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={handleClear}
            disabled={strokes.length === 0}
            title="Clear sheet"
            className="p-1.5 rounded-lg bg-white border border-slate-200 text-slate-600 hover:text-rose-600 disabled:opacity-40 cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={handleDownload}
            title="Save rough-work as PNG"
            className="p-1.5 rounded-lg bg-white border border-slate-200 text-slate-600 hover:text-[#0071E3] cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Interactive High-DPI Drawing Canvas */}
      <div ref={containerRef} className="flex-1 relative bg-[#fcfdff] touch-none select-none overflow-hidden">
        <canvas
          ref={canvasRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          className="w-full h-full block cursor-crosshair"
        />

        {strokes.length === 0 && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center p-6 text-center">
            <div className="bg-white/80 backdrop-blur-sm border border-slate-200/70 rounded-xl px-4 py-2.5 text-xs text-slate-500">
              Sketch LPP regions, AOI curves, matrices, or 3D lines here — works with mouse, trackpad, or touch!
            </div>
          </div>
        )}
      </div>

      {/* Quick Footer Bar */}
      {onAskAI && (
        <div className="px-3.5 py-2 bg-white/85 border-t border-slate-200/80 flex items-center justify-between gap-2 text-[11px] text-slate-500 shrink-0">
          <span>Use Graph mode for Ch 8 (AOI) &amp; Ch 12 (LPP) sketches</span>
          <button
            type="button"
            onClick={() =>
              onAskAI(
                `I'm sketching rough work for ${chapterTitle}. Walk me through the diagram/setup step I must draw on my CBSE answer sheet to earn full diagram & step marks!`
              )
            }
            className="text-[#0071E3] hover:text-[#0062C4] font-semibold flex items-center gap-1 cursor-pointer whitespace-nowrap"
          >
            <Sparkles className="w-3 h-3" />
            Ask AI What to Draw
          </button>
        </div>
      )}
    </OSWindow>
  );
};
