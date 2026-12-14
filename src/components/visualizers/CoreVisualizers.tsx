import React, { useState, useMemo } from 'react';
import { MathSegment } from '../MathText';

/* ============================================================================
   1. 3D GEOMETRY & VECTORS INTERACTIVE PROJECTION EXPLORER (Ch 10 & Ch 11)
   ============================================================================ */
interface Vectors3DProps {
  mode: 'vectors' | 'geometry3d';
}

export const Vectors3DVisualizer: React.FC<Vectors3DProps> = ({ mode }) => {
  const [b1x, setB1x] = useState(2);
  const [b1y, setB1y] = useState(1);
  const [b1z, setB1z] = useState(1);

  const [b2x, setB2x] = useState(1);
  const [b2y, setB2y] = useState(2);
  const [b2z, setB2z] = useState(-1);

  const [sepZ, setSepZ] = useState(2);
  const [yaw, setYaw] = useState(32);

  // Project 3D (x, y, z) -> 2D SVG coordinates
  const project = (x: number, y: number, z: number) => {
    const rad = (yaw * Math.PI) / 180;
    const pitch = 0.42;
    const rx = x * Math.cos(rad) - y * Math.sin(rad);
    const ry = x * Math.sin(rad) + y * Math.cos(rad);
    const px = 210 + rx * 38;
    const py = 165 - z * 38 + ry * 38 * Math.sin(pitch);
    return { x: px, y: py };
  };

  const calc = useMemo(() => {
    const dot = b1x * b2x + b1y * b2y + b1z * b2z;
    const mag1 = Math.sqrt(b1x * b1x + b1y * b1y + b1z * b1z) || 0.001;
    const mag2 = Math.sqrt(b2x * b2x + b2y * b2y + b2z * b2z) || 0.001;
    const cosTheta = Math.max(-1, Math.min(1, dot / (mag1 * mag2)));
    const angleDeg = (Math.acos(cosTheta) * 180) / Math.PI;

    // Cross product b1 x b2
    const cx = b1y * b2z - b1z * b2y;
    const cy = b1z * b2x - b1x * b2z;
    const cz = b1x * b2y - b1y * b2x;
    const crossMag = Math.sqrt(cx * cx + cy * cy + cz * cz);

    // Line 1 passes through a1 = (0, 0, 0), Line 2 passes through a2 = (1, -1, sepZ)
    const aDiff = { x: 1, y: -1, z: sepZ };
    const isParallel = crossMag < 0.001;

    let shortestDist = 0;
    if (isParallel) {
      // |(a2 - a1) x b1| / |b1|
      const px = aDiff.y * b1z - aDiff.z * b1y;
      const py = aDiff.z * b1x - aDiff.x * b1z;
      const pz = aDiff.x * b1y - aDiff.y * b1x;
      shortestDist = Math.sqrt(px * px + py * py + pz * pz) / mag1;
    } else {
      const num = Math.abs(aDiff.x * cx + aDiff.y * cy + aDiff.z * cz);
      shortestDist = num / crossMag;
    }

    const projAonB = dot / mag2;
    return { dot, mag1, mag2, angleDeg, cx, cy, cz, crossMag, shortestDist, isParallel, projAonB };
  }, [b1x, b1y, b1z, b2x, b2y, b2z, sepZ]);

  const origin = project(0, 0, 0);
  const xAxis = project(3.4, 0, 0);
  const yAxis = project(0, 3.4, 0);
  const zAxis = project(0, 0, 3.2);

  // Vector endpoints or skew lines
  const pB1 = project(b1x, b1y, b1z);
  const pB2 = project(b2x, b2y, b2z);

  const l1Start = project(-b1x * 0.9, -b1y * 0.9, -b1z * 0.9);
  const l1End = project(b1x * 1.1, b1y * 1.1, b1z * 1.1);

  const a2 = { x: 1, y: -1, z: sepZ };
  const l2Start = project(a2.x - b2x * 0.9, a2.y - b2y * 0.9, a2.z - b2z * 0.9);
  const l2End = project(a2.x + b2x * 1.1, a2.y + b2y * 1.1, a2.z + b2z * 1.1);
  const a2Proj = project(a2.x, a2.y, a2.z);

  const crossScale = calc.crossMag > 0.01 ? 1.8 / calc.crossMag : 0;
  const pCross = project(calc.cx * crossScale, calc.cy * crossScale, calc.cz * crossScale);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
      {/* Left Interactive 3D Viewport */}
      <div className="lg:col-span-7 bg-slate-50/90 border border-slate-200/80 rounded-2xl p-4 flex flex-col justify-between">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-medium text-slate-500">
            {mode === 'geometry3d'
              ? '3D Isometric Projection · Skew Lines & Perpendicular Distance'
              : '3D Vector Space · Dot Angle & Cross Product Normal'}
          </span>
          <span className="text-xs font-mono tabular-nums text-slate-600">
            {calc.isParallel
              ? 'State: Parallel (b₁ × b₂ = 0)'
              : Math.abs(calc.dot) < 0.01
              ? 'State: Perpendicular (90°)'
              : mode === 'geometry3d'
              ? 'State: Skew / Non-Parallel'
              : `Angle θ = ${calc.angleDeg.toFixed(1)}°`}
          </span>
        </div>

        <svg viewBox="0 0 420 310" className="w-full h-64 sm:h-72 select-none">
          <defs>
            <marker id="arrowBlue" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#0071E3" />
            </marker>
            <marker id="arrowEmerald" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#059669" />
            </marker>
            <marker id="arrowAmber" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#D97706" />
            </marker>
          </defs>

          {/* Reference xy floor grid */}
          {[-2, -1, 0, 1, 2].map((g) => {
            const p1 = project(g, -2, 0);
            const p2 = project(g, 2, 0);
            const q1 = project(-2, g, 0);
            const q2 = project(2, g, 0);
            return (
              <g key={g} stroke="#E2E8F0" strokeWidth="1">
                <line x1={p1.x} y1={p1.y} x2={p2.x} y2={p2.y} />
                <line x1={q1.x} y1={q1.y} x2={q2.x} y2={q2.y} />
              </g>
            );
          })}

          {/* Coordinate Axes */}
          <line x1={origin.x} y1={origin.y} x2={xAxis.x} y2={xAxis.y} stroke="#94A3B8" strokeWidth="1.5" strokeDasharray="3 3" />
          <line x1={origin.x} y1={origin.y} x2={yAxis.x} y2={yAxis.y} stroke="#94A3B8" strokeWidth="1.5" strokeDasharray="3 3" />
          <line x1={origin.x} y1={origin.y} x2={zAxis.x} y2={zAxis.y} stroke="#94A3B8" strokeWidth="1.5" strokeDasharray="3 3" />
          <text x={xAxis.x + 5} y={xAxis.y + 4} className="text-[11px] fill-slate-500 font-mono">x</text>
          <text x={yAxis.x + 5} y={yAxis.y + 4} className="text-[11px] fill-slate-500 font-mono">y</text>
          <text x={zAxis.x + 5} y={zAxis.y - 2} className="text-[11px] fill-slate-500 font-mono">z</text>

          {mode === 'geometry3d' ? (
            <>
              {/* Line 1 */}
              <line x1={l1Start.x} y1={l1Start.y} x2={l1End.x} y2={l1End.y} stroke="#0071E3" strokeWidth="2.75" strokeLinecap="round" />
              <circle cx={origin.x} cy={origin.y} r="4.5" fill="#0071E3" />
              <text x={l1End.x + 6} y={l1End.y} className="text-[11px] font-semibold fill-[#0071E3]">L₁ (b₁)</text>

              {/* Line 2 */}
              <line x1={l2Start.x} y1={l2Start.y} x2={l2End.x} y2={l2End.y} stroke="#059669" strokeWidth="2.75" strokeLinecap="round" />
              <circle cx={a2Proj.x} cy={a2Proj.y} r="4.5" fill="#059669" />
              <text x={l2End.x + 6} y={l2End.y} className="text-[11px] font-semibold fill-[#059669]">L₂ (b₂)</text>

              {/* Connecting vector (a2 - a1) */}
              <line x1={origin.x} y1={origin.y} x2={a2Proj.x} y2={a2Proj.y} stroke="#D97706" strokeWidth="1.8" strokeDasharray="5 4" />
              <text x={(origin.x + a2Proj.x) / 2 + 6} y={(origin.y + a2Proj.y) / 2} className="text-[11px] font-medium fill-amber-700">
                a₂ - a₁
              </text>
            </>
          ) : (
            <>
              {/* Parallelogram spanned by b1 and b2 */}
              {(() => {
                const pSum = project(b1x + b2x, b1y + b2y, b1z + b2z);
                return (
                  <polygon
                    points={`${origin.x},${origin.y} ${pB1.x},${pB1.y} ${pSum.x},${pSum.y} ${pB2.x},${pB2.y}`}
                    fill="rgba(0, 113, 227, 0.09)"
                    stroke="rgba(0, 113, 227, 0.28)"
                    strokeWidth="1"
                  />
                );
              })()}
              {/* Vector b1 */}
              <line x1={origin.x} y1={origin.y} x2={pB1.x} y2={pB1.y} stroke="#0071E3" strokeWidth="2.8" markerEnd="url(#arrowBlue)" />
              <text x={pB1.x + 7} y={pB1.y} className="text-[12px] font-semibold fill-[#0071E3]">a</text>

              {/* Vector b2 */}
              <line x1={origin.x} y1={origin.y} x2={pB2.x} y2={pB2.y} stroke="#059669" strokeWidth="2.8" markerEnd="url(#arrowEmerald)" />
              <text x={pB2.x + 7} y={pB2.y} className="text-[12px] font-semibold fill-[#059669]">b</text>

              {/* Cross product normal */}
              {!calc.isParallel && (
                <>
                  <line x1={origin.x} y1={origin.y} x2={pCross.x} y2={pCross.y} stroke="#D97706" strokeWidth="2.2" strokeDasharray="4 3" markerEnd="url(#arrowAmber)" />
                  <text x={pCross.x + 6} y={pCross.y - 4} className="text-[11px] font-semibold fill-amber-700">a × b (⊥)</text>
                </>
              )}
            </>
          )}
        </svg>

        {/* Camera angle slider */}
        <div className="pt-2 border-t border-slate-200/70 flex items-center gap-4">
          <label className="text-xs font-medium text-slate-600 whitespace-nowrap">
            Rotate 3D View: <span className="font-mono tabular-nums text-slate-900">{yaw}°</span>
          </label>
          <input
            type="range"
            min={-60}
            max={120}
            value={yaw}
            onChange={(e) => setYaw(Number(e.target.value))}
            className="w-full"
          />
        </div>
      </div>

      {/* Right Control & Live Formula Deck */}
      <div className="lg:col-span-5 flex flex-col justify-between gap-4">
        <div className="space-y-4">
          {/* Vector 1 sliders */}
          <div className="p-4 bg-white border border-slate-200/80 rounded-xl space-y-2.5">
            <div className="flex items-center justify-between text-xs font-semibold text-[#0071E3]">
              <span>{mode === 'geometry3d' ? 'Direction Vector b₁' : 'Vector a'}</span>
              <span className="font-mono tabular-nums">({b1x}, {b1y}, {b1z})</span>
            </div>
            <div className="grid grid-cols-3 gap-3">
              {[
                { label: 'i', val: b1x, set: setB1x },
                { label: 'j', val: b1y, set: setB1y },
                { label: 'k', val: b1z, set: setB1z },
              ].map((c) => (
                <label key={c.label} className="text-xs text-slate-600 flex flex-col gap-1">
                  <span>{c.label}: <strong className="font-mono tabular-nums text-slate-900">{c.val}</strong></span>
                  <input type="range" min={-3} max={3} step={1} value={c.val} onChange={(e) => c.set(Number(e.target.value))} />
                </label>
              ))}
            </div>
          </div>

          {/* Vector 2 sliders */}
          <div className="p-4 bg-white border border-slate-200/80 rounded-xl space-y-2.5">
            <div className="flex items-center justify-between text-xs font-semibold text-emerald-700">
              <span>{mode === 'geometry3d' ? 'Direction Vector b₂' : 'Vector b'}</span>
              <span className="font-mono tabular-nums">({b2x}, {b2y}, {b2z})</span>
            </div>
            <div className="grid grid-cols-3 gap-3">
              {[
                { label: 'i', val: b2x, set: setB2x },
                { label: 'j', val: b2y, set: setB2y },
                { label: 'k', val: b2z, set: setB2z },
              ].map((c) => (
                <label key={c.label} className="text-xs text-slate-600 flex flex-col gap-1">
                  <span>{c.label}: <strong className="font-mono tabular-nums text-slate-900">{c.val}</strong></span>
                  <input type="range" min={-3} max={3} step={1} value={c.val} onChange={(e) => c.set(Number(e.target.value))} />
                </label>
              ))}
            </div>
          </div>

          {mode === 'geometry3d' && (
            <div className="p-3.5 bg-white border border-slate-200/80 rounded-xl flex items-center justify-between gap-4">
              <label className="text-xs font-medium text-slate-700 whitespace-nowrap">
                Line L₂ Height (z-offset): <span className="font-mono tabular-nums font-semibold text-slate-900">{sepZ}</span>
              </label>
              <input type="range" min={-2} max={3} step={1} value={sepZ} onChange={(e) => setSepZ(Number(e.target.value))} className="w-36" />
            </div>
          )}
        </div>

        {/* Live Computation Readout */}
        <div className="p-4 bg-slate-900 text-slate-100 rounded-xl space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Live Board Calculations</span>
            <span className="font-mono tabular-nums">θ = {calc.angleDeg.toFixed(1)}°</span>
          </div>
          <div className="grid grid-cols-2 gap-3 pt-1 text-xs">
            <div>
              <div className="text-slate-400">Dot Product</div>
              <div className="font-mono tabular-nums text-base font-semibold text-white">{calc.dot}</div>
            </div>
            <div>
              <div className="text-slate-400">Cross Product Magnitude</div>
              <div className="font-mono tabular-nums text-base font-semibold text-amber-300">
                {calc.crossMag.toFixed(2)}
              </div>
            </div>
            {mode === 'geometry3d' ? (
              <div className="col-span-2 pt-2 border-t border-slate-800 flex items-center justify-between">
                <div>
                  <div className="text-slate-400">Shortest Distance d</div>
                  <div className="text-xs text-slate-400">
                    {calc.isParallel ? 'Using Parallel Lines Formula' : 'Using Skew Lines Formula'}
                  </div>
                </div>
                <div className="font-mono tabular-nums text-xl font-bold text-sky-300">
                  {calc.shortestDist.toFixed(2)} units
                </div>
              </div>
            ) : (
              <div className="col-span-2 pt-2 border-t border-slate-800 flex items-center justify-between">
                <div>
                  <div className="text-slate-400">Projection of a on b</div>
                  <div className="text-xs text-slate-400">Area of Parallelogram = |a × b|</div>
                </div>
                <div className="font-mono tabular-nums text-xl font-bold text-sky-300">
                  {calc.projAonB.toFixed(2)}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
   2. LINEAR PROGRAMMING INTERACTIVE CONSTRAINT PLOTTER (Ch 12)
   ============================================================================ */
interface LppCorner {
  label: string;
  x: number;
  y: number;
}

export const LPPVisualizer: React.FC = () => {
  const [preset, setPreset] = useState<'bounded' | 'unbounded'>('bounded');
  const [coeffA, setCoeffA] = useState(4);
  const [coeffB, setCoeffB] = useState(1);
  const [selectedIdx, setSelectedIdx] = useState(1);

  const corners: LppCorner[] =
    preset === 'bounded'
      ? [
          { label: 'O', x: 0, y: 0 },
          { label: 'A', x: 30, y: 0 },
          { label: 'B', x: 20, y: 30 },
          { label: 'C', x: 0, y: 50 },
        ]
      : [
          { label: 'A', x: 60, y: 0 },
          { label: 'B', x: 20, y: 20 },
          { label: 'C', x: 0, y: 50 },
        ];

  const safeIdx = Math.min(selectedIdx, corners.length - 1);
  const activeCorner = corners[safeIdx];

  const evaluated = corners.map((c) => ({
    ...c,
    z: coeffA * c.x + coeffB * c.y,
  }));

  const optimalVal =
    preset === 'bounded'
      ? Math.max(...evaluated.map((e) => e.z))
      : Math.min(...evaluated.map((e) => e.z));

  // Coordinate mapping: x in [0, 70], y in [0, 100]
  const toSvg = (x: number, y: number) => ({
    sx: 48 + (x / 70) * 330,
    sy: 268 - (y / 100) * 235,
  });

  const activeZ = coeffA * activeCorner.x + coeffB * activeCorner.y;

  // Iso-profit line Z = activeZ endpoints inside plot
  const isoLine = useMemo(() => {
    const pts: Array<{ sx: number; sy: number }> = [];
    if (coeffB !== 0) {
      const yAt0 = activeZ / coeffB;
      if (yAt0 >= 0 && yAt0 <= 100) pts.push(toSvg(0, yAt0));
      const yAt70 = (activeZ - coeffA * 70) / coeffB;
      if (yAt70 >= 0 && yAt70 <= 100) pts.push(toSvg(70, yAt70));
    }
    if (coeffA !== 0) {
      const xAt0 = activeZ / coeffA;
      if (xAt0 > 0 && xAt0 < 70) pts.push(toSvg(xAt0, 0));
      const xAt100 = (activeZ - coeffB * 100) / coeffA;
      if (xAt100 > 0 && xAt100 < 70) pts.push(toSvg(xAt100, 100));
    }
    return pts.slice(0, 2);
  }, [activeZ, coeffA, coeffB]);

  const feasiblePolygon =
    preset === 'bounded'
      ? [toSvg(0, 0), toSvg(30, 0), toSvg(20, 30), toSvg(0, 50)]
          .map((p) => `${p.sx},${p.sy}`)
          .join(' ')
      : [toSvg(60, 0), toSvg(70, 0), toSvg(70, 100), toSvg(0, 100), toSvg(0, 50), toSvg(20, 20)]
          .map((p) => `${p.sx},${p.sy}`)
          .join(' ');

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
      <div className="lg:col-span-7 bg-slate-50/90 border border-slate-200/80 rounded-2xl p-4 flex flex-col justify-between">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg">
            <button
              type="button"
              onClick={() => {
                setPreset('bounded');
                setSelectedIdx(1);
              }}
              className={`px-3 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                preset === 'bounded' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Bounded (Maximize)
            </button>
            <button
              type="button"
              onClick={() => {
                setPreset('unbounded');
                setSelectedIdx(1);
              }}
              className={`px-3 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                preset === 'unbounded' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Unbounded (Minimize)
            </button>
          </div>
          <span className="text-xs text-slate-500">Click any corner vertex to inspect Z</span>
        </div>

        <svg viewBox="0 0 410 300" className="w-full h-64 sm:h-72 select-none">
          {/* Grid lines */}
          {[0, 20, 40, 60].map((gx) => {
            const p1 = toSvg(gx, 0);
            const p2 = toSvg(gx, 100);
            return (
              <g key={`gx-${gx}`}>
                <line x1={p1.sx} y1={p1.sy} x2={p2.sx} y2={p2.sy} stroke="#E2E8F0" strokeWidth="1" />
                <text x={p1.sx - 6} y={285} className="text-[10px] fill-slate-500 font-mono">{gx}</text>
              </g>
            );
          })}
          {[0, 25, 50, 75, 100].map((gy) => {
            const p1 = toSvg(0, gy);
            const p2 = toSvg(70, gy);
            return (
              <g key={`gy-${gy}`}>
                <line x1={p1.sx} y1={p1.sy} x2={p2.sx} y2={p2.sy} stroke="#E2E8F0" strokeWidth="1" />
                <text x={18} y={p1.sy + 3} className="text-[10px] fill-slate-500 font-mono">{gy}</text>
              </g>
            );
          })}

          {/* Axes */}
          <line x1={48} y1={268} x2={385} y2={268} stroke="#475569" strokeWidth="1.5" />
          <line x1={48} y1={268} x2={48} y2={25} stroke="#475569" strokeWidth="1.5" />

          {/* Feasible Region */}
          <polygon points={feasiblePolygon} fill="rgba(0, 113, 227, 0.14)" stroke="rgba(0, 113, 227, 0.45)" strokeWidth="1.5" />

          {/* Constraint lines */}
          {preset === 'bounded' ? (
            <>
              <line x1={toSvg(0, 50).sx} y1={toSvg(0, 50).sy} x2={toSvg(50, 0).sx} y2={toSvg(50, 0).sy} stroke="#0F172A" strokeWidth="1.6" />
              <line x1={toSvg(0, 90).sx} y1={toSvg(0, 90).sy} x2={toSvg(30, 0).sx} y2={toSvg(30, 0).sy} stroke="#0F172A" strokeWidth="1.6" />
            </>
          ) : (
            <>
              <line x1={toSvg(0, 30).sx} y1={toSvg(0, 30).sy} x2={toSvg(60, 0).sx} y2={toSvg(60, 0).sy} stroke="#0F172A" strokeWidth="1.6" />
              <line x1={toSvg(0, 50).sx} y1={toSvg(0, 50).sy} x2={toSvg(33.3, 0).sx} y2={toSvg(33.3, 0).sy} stroke="#0F172A" strokeWidth="1.6" />
            </>
          )}

          {/* Live Iso-Profit Line through selected corner */}
          {isoLine.length === 2 && (
            <line
              x1={isoLine[0].sx}
              y1={isoLine[0].sy}
              x2={isoLine[1].sx}
              y2={isoLine[1].sy}
              stroke="#D97706"
              strokeWidth="2"
              strokeDasharray="6 4"
            />
          )}

          {/* Clickable Corner Points */}
          {evaluated.map((c, idx) => {
            const p = toSvg(c.x, c.y);
            const isSelected = idx === safeIdx;
            const isOpt = c.z === optimalVal;
            return (
              <g key={c.label} onClick={() => setSelectedIdx(idx)} className="cursor-pointer">
                {isSelected && <circle cx={p.sx} cy={p.sy} r="13" fill="rgba(0, 113, 227, 0.2)" />}
                <circle
                  cx={p.sx}
                  cy={p.sy}
                  r={isSelected ? 7 : 5.5}
                  fill={isOpt ? '#059669' : isSelected ? '#0071E3' : '#FFFFFF'}
                  stroke={isOpt ? '#059669' : '#0071E3'}
                  strokeWidth="2.5"
                />
                <text
                  x={p.sx + 9}
                  y={p.sy - 7}
                  className="text-[11px] font-semibold fill-slate-900 font-mono"
                >
                  {c.label}({c.x},{c.y})
                </text>
              </g>
            );
          })}
        </svg>

        <div className="text-xs text-slate-600 pt-2 border-t border-slate-200/70 flex flex-wrap justify-between gap-2">
          <span>
            {preset === 'bounded'
              ? 'Constraints: x + y ≤ 50, 3x + y ≤ 90, x,y ≥ 0'
              : 'Constraints: x + 2y ≥ 60, 3x + 2y ≥ 100, x,y ≥ 0'}
          </span>
          <span className="font-medium text-amber-700">Dotted orange line: Z = {activeZ}</span>
        </div>
      </div>

      {/* Right Objective Controls + Corner Point Table */}
      <div className="lg:col-span-5 flex flex-col justify-between gap-4">
        <div className="p-4 bg-white border border-slate-200/80 rounded-xl space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-700">Objective Function</span>
            <MathSegment latex={`Z = ${coeffA}x + ${coeffB}y`} className="text-sm font-semibold" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <label className="text-xs text-slate-600 flex flex-col gap-1">
              <span>Coeff a: <strong className="font-mono tabular-nums text-slate-900">{coeffA}</strong></span>
              <input type="range" min={1} max={8} value={coeffA} onChange={(e) => setCoeffA(Number(e.target.value))} />
            </label>
            <label className="text-xs text-slate-600 flex flex-col gap-1">
              <span>Coeff b: <strong className="font-mono tabular-nums text-slate-900">{coeffB}</strong></span>
              <input type="range" min={1} max={8} value={coeffB} onChange={(e) => setCoeffB(Number(e.target.value))} />
            </label>
          </div>
        </div>

        {/* Live Corner Point Table */}
        <div className="bg-white border border-slate-200/80 rounded-xl overflow-hidden">
          <div className="px-4 py-2.5 border-b border-slate-200/70 bg-slate-50/70 text-xs font-semibold text-slate-700 flex justify-between">
            <span>Corner Point Table (Click row)</span>
            <span>{preset === 'bounded' ? 'Find Max' : 'Find Min'}</span>
          </div>
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs text-slate-500 border-b border-slate-100">
                <th className="py-2 px-4 font-medium">Vertex</th>
                <th className="py-2 px-4 font-medium">Z = {coeffA}x + {coeffB}y</th>
                <th className="py-2 px-4 font-medium text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-mono tabular-nums text-xs">
              {evaluated.map((row, idx) => {
                const isOpt = row.z === optimalVal;
                const isSelected = idx === safeIdx;
                return (
                  <tr
                    key={row.label}
                    onClick={() => setSelectedIdx(idx)}
                    className={`cursor-pointer transition-colors ${
                      isSelected ? 'bg-[#0071E3]/8' : 'hover:bg-slate-50'
                    }`}
                  >
                    <td className="py-2.5 px-4 font-semibold text-slate-900">
                      {row.label} ({row.x}, {row.y})
                    </td>
                    <td className="py-2.5 px-4 text-slate-800">{row.z}</td>
                    <td className="py-2.5 px-4 text-right font-sans">
                      {isOpt ? (
                        <span className="font-semibold text-emerald-700">
                          {preset === 'bounded' ? 'Optimal Max' : 'Optimal Min'}
                        </span>
                      ) : (
                        <span className="text-slate-400">Feasible</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="p-3.5 bg-slate-900 text-slate-100 rounded-xl text-xs leading-relaxed">
          <strong className="text-sky-300">Board Check: </strong>
          {preset === 'bounded'
            ? `Bounded polygon guarantees Z_max = ${optimalVal}. Click each corner to watch the dotted iso-profit line sweep outwards!`
            : `Unbounded region! Check dotted open half-plane ${coeffA}x + ${coeffB}y < ${optimalVal}: since a,b > 0, it lies strictly below the region with NO overlap ⇒ Z_min = ${optimalVal} exists!`}
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
   3. CALCULUS INTERACTIVE CURVE PLOTTER (Ch 6 AOD & Ch 7/8 Integrals & AOI)
   ============================================================================ */
interface CalculusVisProps {
  mode: 'aod' | 'integrals' | 'aoi';
}

export const CalculusVisualizer: React.FC<CalculusVisProps> = ({ mode }) => {
  // AOD State
  const [xVal, setXVal] = useState(1.2);

  // AOI / Integrals State
  const [curveType, setCurveType] = useState<'parabola' | 'circle' | 'ellipse'>(
    mode === 'integrals' ? 'parabola' : 'circle'
  );
  const [limitVal, setLimitVal] = useState(3);

  if (mode === 'aod') {
    // f(x) = (x^3)/3 - x^2 - 3x + 4  => f'(x) = x^2 - 2x - 3 = (x - 3)(x + 1)
    // Clean critical points at x = -1 (Local Max) and x = 3 (Local Min)
    const f = (x: number) => (x * x * x) / 3 - x * x - 3 * x + 4;
    const fp = (x: number) => x * x - 2 * x - 3;
    const fpp = (x: number) => 2 * x - 2;

    const toSvg = (x: number, y: number) => ({
      sx: 50 + ((x + 3) / 8) * 330,
      sy: 155 - y * 11,
    });

    const curvePath = Array.from({ length: 81 }, (_, i) => {
      const x = -2.8 + (i / 80) * 7.6;
      const p = toSvg(x, f(x));
      return `${i === 0 ? 'M' : 'L'} ${p.sx.toFixed(1)} ${p.sy.toFixed(1)}`;
    }).join(' ');

    const y0 = f(xVal);
    const slope = fp(xVal);
    const secondDeriv = fpp(xVal);
    const pt = toSvg(xVal, y0);
    const t1 = toSvg(xVal - 1.2, y0 - slope * 1.2);
    const t2 = toSvg(xVal + 1.2, y0 + slope * 1.2);

    const status =
      Math.abs(slope) < 0.18
        ? secondDeriv < 0
          ? { label: 'Local Maximum (f\' = 0, f\'\' < 0)', color: 'text-emerald-700' }
          : { label: 'Local Minimum (f\' = 0, f\'\' > 0)', color: 'text-emerald-700' }
        : slope > 0
        ? { label: 'Strictly Increasing (f\'(x) > 0)', color: 'text-[#0071E3]' }
        : { label: 'Strictly Decreasing (f\'(x) < 0)', color: 'text-amber-700' };

    return (
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-7 bg-slate-50/90 border border-slate-200/80 rounded-2xl p-4 flex flex-col justify-between">
          <div className="flex items-center justify-between text-xs mb-2">
            <span className="text-slate-500">Curve: f(x) = ⅓x³ - x² - 3x + 4</span>
            <span className={`font-semibold ${status.color}`}>{status.label}</span>
          </div>

          <svg viewBox="0 0 410 280" className="w-full h-64 select-none">
            {/* Axes */}
            <line x1={30} y1={toSvg(0, 0).sy} x2={395} y2={toSvg(0, 0).sy} stroke="#94A3B8" strokeWidth="1.2" />
            <line x1={toSvg(0, 0).sx} y1={20} x2={toSvg(0, 0).sx} y2={265} stroke="#94A3B8" strokeWidth="1.2" />

            {/* Critical point vertical guides */}
            {[-1, 3].map((cp) => {
              const p = toSvg(cp, f(cp));
              return (
                <g key={cp}>
                  <line x1={p.sx} y1={25} x2={p.sx} y2={260} stroke="#CBD5E1" strokeDasharray="4 4" />
                  <circle cx={p.sx} cy={p.sy} r="4.5" fill="#059669" />
                  <text x={p.sx - 22} y={cp === -1 ? p.sy - 12 : p.sy + 18} className="text-[10px] font-semibold fill-emerald-700">
                    {cp === -1 ? 'Max (-1)' : 'Min (3)'}
                  </text>
                </g>
              );
            })}

            {/* Function curve */}
            <path d={curvePath} fill="none" stroke="#0F172A" strokeWidth="2.5" strokeLinecap="round" />

            {/* Live tangent line */}
            <line
              x1={t1.sx}
              y1={t1.sy}
              x2={t2.sx}
              y2={t2.sy}
              stroke={slope >= 0 ? '#0071E3' : '#D97706'}
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            <circle cx={pt.sx} cy={pt.sy} r="6" fill={slope >= 0 ? '#0071E3' : '#D97706'} stroke="#fff" strokeWidth="2" />
          </svg>

          {/* Sign chart strip */}
          <div className="pt-2 border-t border-slate-200/70 grid grid-cols-3 text-center text-xs font-mono">
            <div className={`py-1 rounded-l-md ${xVal < -1 ? 'bg-[#0071E3]/15 font-semibold text-[#0071E3]' : 'text-slate-500'}`}>
              (-∞, -1) : f' &gt; 0 (↗)
            </div>
            <div className={`py-1 ${xVal > -1 && xVal < 3 ? 'bg-amber-100 font-semibold text-amber-800' : 'text-slate-500'}`}>
              (-1, 3) : f' &lt; 0 (↘)
            </div>
            <div className={`py-1 rounded-r-md ${xVal > 3 ? 'bg-[#0071E3]/15 font-semibold text-[#0071E3]' : 'text-slate-500'}`}>
              (3, ∞) : f' &gt; 0 (↗)
            </div>
          </div>
        </div>

        <div className="lg:col-span-5 flex flex-col justify-between gap-4">
          <div className="p-4 bg-white border border-slate-200/80 rounded-xl space-y-4">
            <label className="text-xs font-medium text-slate-700 flex flex-col gap-2">
              <div className="flex justify-between">
                <span>Slide x along the curve</span>
                <strong className="font-mono tabular-nums text-slate-900">x = {xVal.toFixed(1)}</strong>
              </div>
              <input
                type="range"
                min={-2.5}
                max={4.5}
                step={0.1}
                value={xVal}
                onChange={(e) => setXVal(Number(e.target.value))}
              />
            </label>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setXVal(-1)}
                className="flex-1 py-1.5 px-2.5 text-xs font-medium bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-lg transition-colors"
              >
                Jump to Max (x = -1)
              </button>
              <button
                type="button"
                onClick={() => setXVal(3)}
                className="flex-1 py-1.5 px-2.5 text-xs font-medium bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-lg transition-colors"
              >
                Jump to Min (x = 3)
              </button>
            </div>
          </div>

          <div className="p-4 bg-slate-900 text-slate-100 rounded-xl space-y-2.5">
            <div className="text-xs text-slate-400">Live Derivative Readout</div>
            <div className="grid grid-cols-2 gap-3 font-mono tabular-nums">
              <div>
                <div className="text-[11px] text-slate-400 font-sans">Slope f'(x)</div>
                <div className={`text-lg font-bold ${slope >= 0 ? 'text-sky-300' : 'text-amber-300'}`}>
                  {slope.toFixed(2)}
                </div>
              </div>
              <div>
                <div className="text-[11px] text-slate-400 font-sans">Concavity f''(x)</div>
                <div className="text-lg font-bold text-white">{secondDeriv.toFixed(2)}</div>
              </div>
            </div>
            <p className="text-xs text-slate-300 pt-2 border-t border-slate-800 leading-relaxed">
              Factoring <span className="font-mono text-white">f'(x) = (x - 3)(x + 1) = 0</span> pinpoints critical values immediately. Notice how f'(x) changes sign from + to − at x = -1 (Local Max)!
            </p>
          </div>
        </div>
      </div>
    );
  }

  // AOI / Integrals Shaded Area Mode
  const exactArea =
    curveType === 'parabola'
      ? (limitVal * limitVal * limitVal) / 3
      : curveType === 'circle'
      ? (Math.PI * limitVal * limitVal) / 4
      : (Math.PI * limitVal * (limitVal * 0.65)) / 4;

  const toSvgAoi = (x: number, y: number) => ({
    sx: 55 + (x / 5.2) * 320,
    sy: 255 - (y / 26) * 220,
  });

  const toSvgCircle = (x: number, y: number) => ({
    sx: 60 + (x / 5.5) * 300,
    sy: 255 - (y / 5.5) * 215,
  });

  const strips = 16;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
      <div className="lg:col-span-7 bg-slate-50/90 border border-slate-200/80 rounded-2xl p-4 flex flex-col justify-between">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg">
            {[
              { id: 'parabola', label: 'y = x²' },
              { id: 'circle', label: 'x² + y² = r²' },
              { id: 'ellipse', label: 'Ellipse (Q1)' },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setCurveType(item.id as 'parabola' | 'circle' | 'ellipse')}
                className={`px-3 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  curveType === item.id ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
          <span className="text-xs font-mono text-slate-500">Vertical dx Strips (First Quadrant)</span>
        </div>

        <svg viewBox="0 0 410 280" className="w-full h-64 select-none">
          {/* Axes */}
          <line x1={40} y1={255} x2={390} y2={255} stroke="#475569" strokeWidth="1.5" />
          <line x1={55} y1={255} x2={55} y2={20} stroke="#475569" strokeWidth="1.5" />

          {/* Vertical Riemann / Integration strips */}
          {Array.from({ length: strips }, (_, idx) => {
            const dx = limitVal / strips;
            const xm = (idx + 0.5) * dx;
            if (curveType === 'parabola') {
              const y = xm * xm;
              const pTop = toSvgAoi(idx * dx, y);
              const pBot = toSvgAoi((idx + 1) * dx, 0);
              return (
                <rect
                  key={idx}
                  x={pTop.sx}
                  y={pTop.sy}
                  width={Math.max(1, pBot.sx - pTop.sx - 1)}
                  height={Math.max(0, pBot.sy - pTop.sy)}
                  fill="rgba(0, 113, 227, 0.22)"
                  stroke="rgba(0, 113, 227, 0.55)"
                  strokeWidth="0.8"
                />
              );
            } else {
              const r = limitVal;
              const b = curveType === 'ellipse' ? r * 0.65 : r;
              const y = (b / r) * Math.sqrt(Math.max(0, r * r - xm * xm));
              const pTop = toSvgCircle(idx * dx, y);
              const pBot = toSvgCircle((idx + 1) * dx, 0);
              return (
                <rect
                  key={idx}
                  x={pTop.sx}
                  y={pTop.sy}
                  width={Math.max(1, pBot.sx - pTop.sx - 1)}
                  height={Math.max(0, pBot.sy - pTop.sy)}
                  fill="rgba(5, 150, 105, 0.2)"
                  stroke="rgba(5, 150, 105, 0.55)"
                  strokeWidth="0.8"
                />
              );
            }
          })}

          {/* Exact Curve Path */}
          {(() => {
            const d = Array.from({ length: 65 }, (_, i) => {
              if (curveType === 'parabola') {
                const x = (i / 64) * 5;
                const p = toSvgAoi(x, x * x);
                return `${i === 0 ? 'M' : 'L'} ${p.sx.toFixed(1)} ${p.sy.toFixed(1)}`;
              } else {
                const r = limitVal;
                const b = curveType === 'ellipse' ? r * 0.65 : r;
                const x = (i / 64) * r;
                const y = (b / r) * Math.sqrt(Math.max(0, r * r - x * x));
                const p = toSvgCircle(x, y);
                return `${i === 0 ? 'M' : 'L'} ${p.sx.toFixed(1)} ${p.sy.toFixed(1)}`;
              }
            }).join(' ');
            return <path d={d} fill="none" stroke="#0F172A" strokeWidth="2.5" strokeLinecap="round" />;
          })()}

          <text x={365} y={272} className="text-[11px] fill-slate-500 font-mono">x</text>
          <text x={42} y={32} className="text-[11px] fill-slate-500 font-mono">y</text>
        </svg>
      </div>

      <div className="lg:col-span-5 flex flex-col justify-between gap-4">
        <div className="p-4 bg-white border border-slate-200/80 rounded-xl space-y-3">
          <label className="text-xs font-medium text-slate-700 flex flex-col gap-2">
            <div className="flex justify-between">
              <span>{curveType === 'parabola' ? 'Upper Limit a' : 'Radius / Semi-Axis a'}</span>
              <strong className="font-mono tabular-nums text-slate-900">{limitVal.toFixed(1)} units</strong>
            </div>
            <input
              type="range"
              min={1}
              max={5}
              step={0.5}
              value={limitVal}
              onChange={(e) => setLimitVal(Number(e.target.value))}
            />
          </label>
          <div className="pt-2 border-t border-slate-100">
            <MathSegment
              display
              latex={
                curveType === 'parabola'
                  ? `\\int_0^{${limitVal}} x^2\\,dx = \\left[\\frac{x^3}{3}\\right]_0^{${limitVal}}`
                  : curveType === 'circle'
                  ? `\\int_0^{${limitVal}} \\sqrt{${limitVal}^2 - x^2}\\,dx = \\frac{\\pi (${limitVal})^2}{4}`
                  : `\\frac{b}{a}\\int_0^{${limitVal}} \\sqrt{a^2 - x^2}\\,dx = \\frac{\\pi a b}{4}`
              }
            />
          </div>
        </div>

        <div className="p-4 bg-slate-900 text-slate-100 rounded-xl space-y-2">
          <div className="text-xs text-slate-400">Exact Shaded Area (First Quadrant)</div>
          <div className="font-mono tabular-nums text-2xl font-bold text-sky-300">
            {exactArea.toFixed(2)} sq. units
          </div>
          {curveType !== 'parabola' && (
            <div className="text-xs text-emerald-300 font-mono tabular-nums">
              Full 4-Quadrant Area = 4 × Q1 = {(exactArea * 4).toFixed(2)} sq. units
            </div>
          )}
          <p className="text-xs text-slate-300 pt-2 border-t border-slate-800">
            Notice how vertical strips of height y and thickness dx stack cleanly from x = 0 to x = {limitVal}. Always write "sq. units" on Thursday!
          </p>
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
   4. INVERSE TRIG UNIT CIRCLE PRINCIPAL VALUE CHECKER (Ch 2)
   ============================================================================ */
export const InverseTrigVisualizer: React.FC = () => {
  const [fn, setFn] = useState<'sin' | 'cos' | 'tan'>('sin');
  const [testDeg, setTestDeg] = useState(120); // Default 2π/3 trap!

  const rad = (testDeg * Math.PI) / 180;
  const principalRad = useMemo(() => {
    if (fn === 'sin') return Math.asin(Math.sin(rad));
    if (fn === 'cos') return Math.acos(Math.cos(rad));
    return Math.atan(Math.tan(rad));
  }, [fn, rad]);

  const principalDeg = Math.round((principalRad * 180) / Math.PI);
  const inBranch = Math.abs(principalDeg - testDeg) < 1;

  const cx = 165;
  const cy = 140;
  const r = 98;

  const rawPt = {
    x: cx + r * Math.cos(rad),
    y: cy - r * Math.sin(rad),
  };
  const foldedPt = {
    x: cx + r * Math.cos(principalRad),
    y: cy - r * Math.sin(principalRad),
  };

  // Highlighted principal branch arc
  const branchArcPath =
    fn === 'cos'
      ? `M ${cx + r} ${cy} A ${r} ${r} 0 0 0 ${cx - r} ${cy}` // Top semicircle [0, π]
      : `M ${cx} ${cy + r} A ${r} ${r} 0 0 0 ${cx} ${cy - r}`; // Right semicircle [-π/2, π/2]

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
      <div className="lg:col-span-7 bg-slate-50/90 border border-slate-200/80 rounded-2xl p-4 flex flex-col justify-between">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
          <div className="flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg">
            {(['sin', 'cos', 'tan'] as const).map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setFn(f)}
                className={`px-3 py-1 text-xs font-medium rounded-md transition-colors ${
                  fn === f ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {f}⁻¹({f} θ)
              </button>
            ))}
          </div>
          <span className={`text-xs font-semibold ${inBranch ? 'text-emerald-700' : 'text-amber-700'}`}>
            {inBranch ? 'Inside Principal Branch' : 'Outside Branch → Folded!'}
          </span>
        </div>

        <svg viewBox="0 0 330 280" className="w-full h-64 select-none">
          {/* Axes */}
          <line x1={35} y1={cy} x2={295} y2={cy} stroke="#CBD5E1" strokeWidth="1.2" />
          <line x1={cx} y1={20} x2={cx} y2={260} stroke="#CBD5E1" strokeWidth="1.2" />

          {/* Base unit circle */}
          <circle cx={cx} cy={cy} r={r} fill="none" stroke="#CBD5E1" strokeWidth="2" />

          {/* Highlighted Principal Branch Arc */}
          <path d={branchArcPath} fill="none" stroke="#0071E3" strokeWidth="6" strokeLinecap="round" opacity="0.32" />

          {/* Raw Angle Ray */}
          <line x1={cx} y1={cy} x2={rawPt.x} y2={rawPt.y} stroke="#94A3B8" strokeWidth="2" strokeDasharray="4 3" />
          <circle cx={rawPt.x} cy={rawPt.y} r="5.5" fill="#64748B" />

          {/* Folded Principal Angle Ray */}
          <line x1={cx} y1={cy} x2={foldedPt.x} y2={foldedPt.y} stroke="#059669" strokeWidth="2.8" />
          <circle cx={foldedPt.x} cy={foldedPt.y} r="6.5" fill="#059669" stroke="#fff" strokeWidth="2" />

          {/* Labels */}
          <text x={cx + r + 8} y={cy + 4} className="text-[11px] fill-slate-600 font-mono">0</text>
          <text x={cx - 12} y={cy - r - 8} className="text-[11px] fill-slate-600 font-mono">π/2</text>
          <text x={cx - r - 18} y={cy + 4} className="text-[11px] fill-slate-600 font-mono">π</text>
          <text x={cx - 16} y={cy + r + 16} className="text-[11px] fill-slate-600 font-mono">-π/2</text>
        </svg>

        <div className="text-xs text-slate-600 pt-2 border-t border-slate-200/70 flex justify-between">
          <span>Blue shaded arc = Legal Principal Value Zone</span>
          <span className="font-mono text-emerald-700 font-semibold">Green ray = Output Angle</span>
        </div>
      </div>

      <div className="lg:col-span-5 flex flex-col justify-between gap-4">
        <div className="p-4 bg-white border border-slate-200/80 rounded-xl space-y-4">
          <label className="text-xs font-medium text-slate-700 flex flex-col gap-2">
            <div className="flex justify-between">
              <span>Test Input Angle θ</span>
              <strong className="font-mono tabular-nums text-slate-900">{testDeg}°</strong>
            </div>
            <input
              type="range"
              min={-150}
              max={390}
              step={15}
              value={testDeg}
              onChange={(e) => setTestDeg(Number(e.target.value))}
            />
          </label>

          <div className="space-y-1.5">
            <div className="text-xs text-slate-500">Classic CBSE Trap Presets:</div>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => { setFn('sin'); setTestDeg(120); }}
                className="py-1.5 px-2.5 text-xs font-medium bg-slate-100 hover:bg-slate-200 rounded-lg text-slate-800"
              >
                sin⁻¹(sin 120°)
              </button>
              <button
                type="button"
                onClick={() => { setFn('cos'); setTestDeg(390); }}
                className="py-1.5 px-2.5 text-xs font-medium bg-slate-100 hover:bg-slate-200 rounded-lg text-slate-800"
              >
                cos⁻¹(cos 390°)
              </button>
              <button
                type="button"
                onClick={() => { setFn('cos'); setTestDeg(-60); }}
                className="py-1.5 px-2.5 text-xs font-medium bg-slate-100 hover:bg-slate-200 rounded-lg text-slate-800"
              >
                cos⁻¹(cos -60°)
              </button>
              <button
                type="button"
                onClick={() => { setFn('tan'); setTestDeg(135); }}
                className="py-1.5 px-2.5 text-xs font-medium bg-slate-100 hover:bg-slate-200 rounded-lg text-slate-800"
              >
                tan⁻¹(tan 135°)
              </button>
            </div>
          </div>
        </div>

        <div className="p-4 bg-slate-900 text-slate-100 rounded-xl space-y-2">
          <div className="flex justify-between text-xs text-slate-400">
            <span>Allowed Principal Branch</span>
            <span className="font-mono text-sky-300">
              {fn === 'cos' ? '[0°, 180°] = [0, π]' : fn === 'sin' ? '[-90°, 90°] = [-π/2, π/2]' : '(-90°, 90°) = (-π/2, π/2)'}
            </span>
          </div>
          <div className="pt-2 flex items-baseline justify-between">
            <span className="text-xs text-slate-400">Principal Output</span>
            <span className="font-mono tabular-nums text-2xl font-bold text-emerald-300">
              {principalDeg}°
            </span>
          </div>
          <p className="text-xs text-slate-300 pt-2 border-t border-slate-800">
            {inBranch
              ? `${testDeg}° already sits on the blue arc, so ${fn}⁻¹(${fn} ${testDeg}°) cancels directly to ${principalDeg}°.`
              : `Trap avoided! ${testDeg}° is outside the blue arc, so it folds cleanly into ${principalDeg}°.`}
          </p>
        </div>
      </div>
    </div>
  );
};
