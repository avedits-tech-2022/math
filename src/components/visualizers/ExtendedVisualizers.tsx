import React, { useState } from 'react';
import { MathSegment } from '../MathText';

/* ============================================================================
   5. MATRICES & DETERMINANTS 2x2 TRANSFORMATION EXPLORER (Ch 3 & Ch 4)
   ============================================================================ */
export const MatrixDeterminantVisualizer: React.FC = () => {
  const [a, setA] = useState(2);
  const [b, setB] = useState(1);
  const [c, setC] = useState(0);
  const [d, setD] = useState(2);

  const det = a * d - b * c;
  const isSingular = det === 0;

  const toSvg = (x: number, y: number) => ({
    sx: 175 + x * 36,
    sy: 155 - y * 36,
  });

  const o = toSvg(0, 0);
  const e1 = toSvg(a, c);
  const e2 = toSvg(b, d);
  const sum = toSvg(a + b, c + d);
  const u1 = toSvg(1, 0);
  const u2 = toSvg(0, 1);
  const uSum = toSvg(1, 1);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
      <div className="lg:col-span-7 bg-slate-50/90 border border-slate-200/80 rounded-2xl p-4 flex flex-col justify-between">
        <div className="flex items-center justify-between text-xs mb-2">
          <span className="text-slate-500">2D Unit Square Warped by Matrix A</span>
          <span className={`font-semibold ${isSingular ? 'text-rose-700' : 'text-emerald-700'}`}>
            {isSingular ? 'Singular (|A| = 0 · Crushed Flat!)' : `Non-Singular · Area Scale = ${Math.abs(det)}×`}
          </span>
        </div>

        <svg viewBox="0 0 360 270" className="w-full h-60 select-none">
          {/* Grid */}
          {[-4, -3, -2, -1, 0, 1, 2, 3, 4].map((g) => (
            <g key={g} stroke={g === 0 ? '#94A3B8' : '#E2E8F0'} strokeWidth={g === 0 ? 1.4 : 1}>
              <line x1={toSvg(g, -4).sx} y1={15} x2={toSvg(g, 4).sx} y2={255} />
              <line x1={15} y1={toSvg(-4, g).sy} x2={345} y2={toSvg(4, g).sy} />
            </g>
          ))}

          {/* Original 1x1 Unit Square */}
          <polygon
            points={`${o.sx},${o.sy} ${u1.sx},${u1.sy} ${uSum.sx},${uSum.sy} ${u2.sx},${u2.sy}`}
            fill="rgba(100, 116, 139, 0.14)"
            stroke="#64748B"
            strokeDasharray="4 3"
            strokeWidth="1.4"
          />

          {/* Transformed Parallelogram */}
          <polygon
            points={`${o.sx},${o.sy} ${e1.sx},${e1.sy} ${sum.sx},${sum.sy} ${e2.sx},${e2.sy}`}
            fill={isSingular ? 'rgba(225, 29, 72, 0.25)' : 'rgba(0, 113, 227, 0.18)'}
            stroke={isSingular ? '#E11D48' : '#0071E3'}
            strokeWidth="2.5"
          />

          <circle cx={e1.sx} cy={e1.sy} r="4.5" fill="#0071E3" />
          <circle cx={e2.sx} cy={e2.sy} r="4.5" fill="#059669" />
        </svg>

        <div className="pt-2 border-t border-slate-200/70 flex justify-between items-center text-xs">
          <span className="text-slate-500">Dashed = Original 1×1 Square · Blue = Warped Area</span>
          <button
            type="button"
            onClick={() => { setA(2); setB(1); setC(2); setD(1); }}
            className="text-[#0071E3] font-medium hover:underline"
          >
            Test Singular (|A| = 0)
          </button>
        </div>
      </div>

      <div className="lg:col-span-5 flex flex-col justify-between gap-4">
        <div className="p-4 bg-white border border-slate-200/80 rounded-xl space-y-3">
          <div className="text-xs font-semibold text-slate-700">Adjust Matrix A Entries</div>
          <div className="grid grid-cols-2 gap-3">
            {[
              { lbl: 'a₁₁', val: a, set: setA },
              { lbl: 'a₁₂', val: b, set: setB },
              { lbl: 'a₂₁', val: c, set: setC },
              { lbl: 'a₂₂', val: d, set: setD },
            ].map((item) => (
              <label key={item.lbl} className="text-xs text-slate-600 flex flex-col gap-1">
                <span>{item.lbl}: <strong className="font-mono tabular-nums text-slate-900">{item.val}</strong></span>
                <input type="range" min={-3} max={3} step={1} value={item.val} onChange={(e) => item.set(Number(e.target.value))} />
              </label>
            ))}
          </div>
        </div>

        <div className="p-4 bg-slate-900 text-slate-100 rounded-xl space-y-2">
          <div className="flex justify-between items-center">
            <span className="text-xs text-slate-400">Determinant |A| = ad - bc</span>
            <span className={`font-mono tabular-nums text-xl font-bold ${isSingular ? 'text-rose-400' : 'text-sky-300'}`}>
              {det}
            </span>
          </div>
          <div className="pt-2 border-t border-slate-800 text-xs text-slate-300">
            {isSingular ? (
              <span>
                Because |A| = 0, the 2D tile collapsed into a 1D line! Division by |A| is impossible, so <strong className="text-rose-300">A⁻¹ does NOT exist</strong>.
              </span>
            ) : (
              <div className="bg-white/95 text-slate-900 rounded-lg px-3 py-1.5 mt-1">
                <MathSegment
                  display
                  latex={`A^{-1} = \\frac{1}{${det}}\\begin{pmatrix} ${d} & ${-b} \\\\ ${-c} & ${a} \\end{pmatrix}`}
                />
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
   6. CONTINUITY LHL = RHL = f(a) BRIDGE EXPLORER (Ch 5)
   ============================================================================ */
export const ContinuityVisualizer: React.FC = () => {
  const [kVal, setKVal] = useState(2.5);
  // f(x) = k*x + 1 for x <= 2;  f(x) = 3x - 1 for x > 2.
  // RHL at x=2 is 5. LHL = 2k + 1. Continuous when 2k + 1 = 5 => k = 2!
  const lhl = 2 * kVal + 1;
  const rhl = 5;
  const isContinuous = Math.abs(lhl - rhl) < 0.05;

  const toSvg = (x: number, y: number) => ({
    sx: 45 + (x / 4.2) * 320,
    sy: 235 - (y / 11) * 195,
  });

  const leftStart = toSvg(0, 1);
  const leftEnd = toSvg(2, lhl);
  const rightStart = toSvg(2, rhl);
  const rightEnd = toSvg(3.8, 3 * 3.8 - 1);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
      <div className="lg:col-span-7 bg-slate-50/90 border border-slate-200/80 rounded-2xl p-4 flex flex-col justify-between">
        <div className="flex items-center justify-between text-xs mb-2">
          <span className="text-slate-500">Piecewise Join at x = 2</span>
          <span className={`font-semibold ${isContinuous ? 'text-emerald-700' : 'text-rose-700'}`}>
            {isContinuous ? 'Continuous! LHL = RHL = f(2) = 5' : `Jump Gap = ${Math.abs(lhl - rhl).toFixed(1)} units`}
          </span>
        </div>

        <svg viewBox="0 0 390 255" className="w-full h-56 select-none">
          <line x1={35} y1={235} x2={375} y2={235} stroke="#64748B" strokeWidth="1.4" />
          <line x1={45} y1={235} x2={45} y2={20} stroke="#64748B" strokeWidth="1.4" />

          {/* Vertical x=2 dashed wall */}
          <line x1={leftEnd.sx} y1={25} x2={leftEnd.sx} y2={235} stroke="#CBD5E1" strokeDasharray="5 4" strokeWidth="1.5" />
          <text x={leftEnd.sx - 12} y={250} className="text-[11px] font-mono fill-slate-600">x = 2</text>

          {/* Left branch (x <= 2): kx + 1 */}
          <line x1={leftStart.sx} y1={leftStart.sy} x2={leftEnd.sx} y2={leftEnd.sy} stroke="#0071E3" strokeWidth="3" strokeLinecap="round" />
          <circle cx={leftEnd.sx} cy={leftEnd.sy} r="5.5" fill="#0071E3" />

          {/* Right branch (x > 2): 3x - 1 */}
          <line x1={rightStart.sx} y1={rightStart.sy} x2={rightEnd.sx} y2={rightEnd.sy} stroke="#059669" strokeWidth="3" strokeLinecap="round" />
          <circle cx={rightStart.sx} cy={rightStart.sy} r="5.5" fill={isContinuous ? '#059669' : '#FFFFFF'} stroke="#059669" strokeWidth="2.5" />
        </svg>
      </div>

      <div className="lg:col-span-5 flex flex-col justify-between gap-4">
        <div className="p-4 bg-white border border-slate-200/80 rounded-xl space-y-3">
          <MathSegment display latex={`f(x) = \\begin{cases} kx + 1, & x \\le 2 \\\\ 3x - 1, & x > 2 \\end{cases}`} />
          <label className="text-xs font-medium text-slate-700 flex flex-col gap-2">
            <div className="flex justify-between">
              <span>Tune parameter k to bridge the gap</span>
              <strong className="font-mono tabular-nums text-slate-900">k = {kVal.toFixed(1)}</strong>
            </div>
            <input type="range" min={0} max={4} step={0.1} value={kVal} onChange={(e) => setKVal(Number(e.target.value))} />
          </label>
          <button
            type="button"
            onClick={() => setKVal(2)}
            className="w-full py-1.5 text-xs font-medium bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-lg transition-colors"
          >
            Snap to Exact Solution (k = 2)
          </button>
        </div>

        <div className="p-4 bg-slate-900 text-slate-100 rounded-xl grid grid-cols-2 gap-3 text-xs">
          <div>
            <div className="text-slate-400">LHL = f(2) = 2k + 1</div>
            <div className="font-mono tabular-nums text-xl font-bold text-sky-300">{lhl.toFixed(1)}</div>
          </div>
          <div>
            <div className="text-slate-400">RHL = 3(2) - 1</div>
            <div className="font-mono tabular-nums text-xl font-bold text-emerald-300">{rhl.toFixed(1)}</div>
          </div>
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
   7. DIFFERENTIAL EQUATIONS SLOPE FIELD & CONSTANT C EXPLORER (Ch 9)
   ============================================================================ */
export const DiffEqVisualizer: React.FC = () => {
  // dy/dx + y = 2  => y(x) = 2 + C * e^(-x)
  const [y0, setY0] = useState(0); // initial condition at x = 0 => C = y0 - 2
  const C = y0 - 2;

  const toSvg = (x: number, y: number) => ({
    sx: 45 + (x / 4) * 320,
    sy: 235 - ((y + 2) / 7) * 210,
  });

  const curveD = Array.from({ length: 65 }, (_, i) => {
    const x = (i / 64) * 4;
    const y = 2 + C * Math.exp(-x);
    const p = toSvg(x, y);
    return `${i === 0 ? 'M' : 'L'} ${p.sx.toFixed(1)} ${p.sy.toFixed(1)}`;
  }).join(' ');

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
      <div className="lg:col-span-7 bg-slate-50/90 border border-slate-200/80 rounded-2xl p-4 flex flex-col justify-between">
        <div className="flex items-center justify-between text-xs mb-2">
          <span className="text-slate-500">Slope Field: dy/dx + y = 2 (Linear DE, IF = eˣ)</span>
          <span className="font-mono text-[#0071E3] font-semibold">y(0) = {y0} ⇒ C = {C}</span>
        </div>

        <svg viewBox="0 0 390 255" className="w-full h-56 select-none">
          {/* Slope field dashes */}
          {[0.4, 1.0, 1.6, 2.2, 2.8, 3.4].map((gx) =>
            [-1, 0, 1, 2, 3, 4].map((gy) => {
              const m = 2 - gy; // dy/dx = 2 - y
              const angle = Math.atan(m * 0.55);
              const center = toSvg(gx, gy);
              const len = 9;
              return (
                <line
                  key={`${gx}-${gy}`}
                  x1={center.sx - len * Math.cos(angle)}
                  y1={center.sy + len * Math.sin(angle)}
                  x2={center.sx + len * Math.cos(angle)}
                  y2={center.sy - len * Math.sin(angle)}
                  stroke="#CBD5E1"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                />
              );
            })
          )}

          {/* Equilibrium asymptote y = 2 */}
          <line x1={45} y1={toSvg(0, 2).sy} x2={370} y2={toSvg(4, 2).sy} stroke="#94A3B8" strokeDasharray="4 4" strokeWidth="1.2" />

          {/* Particular Solution Curve */}
          <path d={curveD} fill="none" stroke="#0071E3" strokeWidth="3" strokeLinecap="round" />
          <circle cx={toSvg(0, y0).sx} cy={toSvg(0, y0).sy} r="6" fill="#059669" stroke="#fff" strokeWidth="2" />
        </svg>
      </div>

      <div className="lg:col-span-5 flex flex-col justify-between gap-4">
        <div className="p-4 bg-white border border-slate-200/80 rounded-xl space-y-3">
          <div className="text-xs font-semibold text-slate-700">Initial Condition Picks Particular Solution</div>
          <label className="text-xs text-slate-600 flex flex-col gap-2">
            <div className="flex justify-between">
              <span>Starting value y(0)</span>
              <strong className="font-mono tabular-nums text-slate-900">{y0.toFixed(1)}</strong>
            </div>
            <input type="range" min={-1.5} max={4.5} step={0.5} value={y0} onChange={(e) => setY0(Number(e.target.value))} />
          </label>
          <MathSegment display latex={`y(x) = 2 ${C >= 0 ? '+' : ''} ${C.toFixed(1)}e^{-x}`} />
        </div>

        <div className="p-4 bg-slate-900 text-slate-100 rounded-xl text-xs space-y-1.5 leading-relaxed">
          <div className="font-semibold text-sky-300">Why Initial Conditions Matter:</div>
          <p className="text-slate-300">
            The General Solution <span className="font-mono text-white">y = 2 + Ce⁻ˣ</span> represents an infinite family of parallel curves following the slope dashes. Giving y(0) = {y0} locks in ONE unique curve with C = {C.toFixed(1)}!
          </p>
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
   8. RELATIONS EQUIVALENCE GRAPH CHECKER (Ch 1)
   ============================================================================ */
export const RelationsVisualizer: React.FC = () => {
  const [pairs, setPairs] = useState<string[]>(['1-1', '2-2', '3-3', '1-2', '2-1']);
  const elements = [1, 2, 3];

  const togglePair = (a: number, b: number) => {
    const key = `${a}-${b}`;
    setPairs((prev) => (prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]));
  };

  const has = (a: number, b: number) => pairs.includes(`${a}-${b}`);

  const isReflexive = elements.every((a) => has(a, a));
  const isSymmetric = elements.every((a) => elements.every((b) => !has(a, b) || has(b, a)));
  let transFail = '';
  let isTransitive = true;
  for (const a of elements) {
    for (const b of elements) {
      for (const c of elements) {
        if (has(a, b) && has(b, c) && !has(a, c)) {
          isTransitive = false;
          transFail = `(${a},${b}) & (${b},${c}) present, missing (${a},${c})`;
        }
      }
    }
  }
  const isEquivalence = isReflexive && isSymmetric && isTransitive;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
      <div className="lg:col-span-7 bg-slate-50/90 border border-slate-200/80 rounded-2xl p-5 flex flex-col justify-between">
        <div className="flex items-center justify-between text-xs mb-3">
          <span className="text-slate-500">Toggle Ordered Pairs (a, b) on Set A = {'{1, 2, 3}'}</span>
          <span className={`font-semibold ${isEquivalence ? 'text-emerald-700' : 'text-amber-700'}`}>
            {isEquivalence ? 'Valid Equivalence Relation!' : 'Not Yet Equivalence'}
          </span>
        </div>

        <div className="grid grid-cols-3 gap-2.5 my-2">
          {elements.map((a) =>
            elements.map((b) => {
              const active = has(a, b);
              return (
                <button
                  key={`${a}-${b}`}
                  type="button"
                  onClick={() => togglePair(a, b)}
                  className={`py-3 rounded-xl font-mono text-sm font-semibold border transition-all ${
                    active
                      ? 'bg-[#0071E3] text-white border-[#0071E3] shadow-xs'
                      : 'bg-white text-slate-600 border-slate-200 hover:border-slate-400'
                  }`}
                >
                  ({a}, {b})
                </button>
              );
            })
          )}
        </div>

        <div className="pt-3 flex gap-2">
          <button
            type="button"
            onClick={() => setPairs(['1-1', '2-2', '3-3', '1-2', '2-1'])}
            className="text-xs px-3 py-1.5 bg-white border border-slate-200 rounded-lg hover:bg-slate-100 text-slate-700"
          >
            Preset: Equivalence (5 pairs)
          </button>
          <button
            type="button"
            onClick={() => setPairs(['1-1', '2-2', '3-3', '1-2', '2-3'])}
            className="text-xs px-3 py-1.5 bg-white border border-slate-200 rounded-lg hover:bg-slate-100 text-slate-700"
          >
            Preset: Breaks Symmetry & Transitivity
          </button>
        </div>
      </div>

      <div className="lg:col-span-5 flex flex-col justify-between gap-3">
        {[
          {
            title: '1. Reflexive: (a, a) ∈ R for all a',
            pass: isReflexive,
            detail: isReflexive ? '(1,1), (2,2), (3,3) all present' : 'Missing at least one self-pair (a, a)',
          },
          {
            title: '2. Symmetric: (a, b) ⇒ (b, a)',
            pass: isSymmetric,
            detail: isSymmetric ? 'Every arrow has a matching reverse arrow' : 'Found one-way pair without its reverse',
          },
          {
            title: '3. Transitive: (a, b) & (b, c) ⇒ (a, c)',
            pass: isTransitive,
            detail: isTransitive ? 'All two-step shortcuts close properly' : transFail,
          },
        ].map((check) => (
          <div
            key={check.title}
            className={`p-3.5 rounded-xl border ${
              check.pass ? 'bg-emerald-50/70 border-emerald-200' : 'bg-rose-50/70 border-rose-200'
            }`}
          >
            <div className="flex items-center justify-between text-xs font-semibold">
              <span className="text-slate-900">{check.title}</span>
              <span className={check.pass ? 'text-emerald-700' : 'text-rose-700'}>
                {check.pass ? 'PASS' : 'FAIL'}
              </span>
            </div>
            <p className="text-xs text-slate-600 mt-1">{check.detail}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

/* ============================================================================
   9. PROBABILITY BAYES' THEOREM INTERACTIVE TREE (Ch 13)
   ============================================================================ */
export const ProbabilityBayesVisualizer: React.FC = () => {
  const [pE1Pct, setPE1Pct] = useState(50);
  const [pA1Pct, setPA1Pct] = useState(43); // ~3/7 red in Bag I
  const [pA2Pct, setPA2Pct] = useState(45); // ~5/11 red in Bag II

  const pE1 = pE1Pct / 100;
  const pE2 = 1 - pE1;
  const pA1 = pA1Pct / 100;
  const pA2 = pA2Pct / 100;

  const branch1 = pE1 * pA1;
  const branch2 = pE2 * pA2;
  const totalA = branch1 + branch2 || 0.0001;
  const postE1 = branch1 / totalA;
  const postE2 = branch2 / totalA;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
      <div className="lg:col-span-7 bg-slate-50/90 border border-slate-200/80 rounded-2xl p-4 flex flex-col justify-between">
        <div className="flex items-center justify-between text-xs mb-2">
          <span className="text-slate-500">Bayes’ Theorem Reverse-Inference Tree</span>
          <span className="font-mono text-slate-700">Total P(Red) = {(totalA * 100).toFixed(1)}%</span>
        </div>

        <svg viewBox="0 0 420 245" className="w-full h-56 select-none">
          {/* Root -> E1 & E2 */}
          <line x1={40} y1={122} x2={165} y2={62} stroke="#0071E3" strokeWidth={2 + pE1 * 4} />
          <line x1={40} y1={122} x2={165} y2={182} stroke="#059669" strokeWidth={2 + pE2 * 4} />

          {/* E1 -> Red (A) */}
          <line x1={165} y1={62} x2={315} y2={62} stroke="#0071E3" strokeWidth={1.5 + branch1 * 12} />
          {/* E2 -> Red (A) */}
          <line x1={165} y1={182} x2={315} y2={182} stroke="#059669" strokeWidth={1.5 + branch2 * 12} />

          {/* Nodes */}
          <circle cx={40} cy={122} r="8" fill="#0F172A" />
          <text x={18} y={145} className="text-[11px] font-semibold fill-slate-700">Start</text>

          <rect x={135} y={44} width={66} height={34} rx={8} fill="#FFFFFF" stroke="#0071E3" strokeWidth="2" />
          <text x={148} y={65} className="text-[12px] font-semibold fill-[#0071E3]">Bag I (E₁)</text>

          <rect x={135} y={164} width={66} height={34} rx={8} fill="#FFFFFF" stroke="#059669" strokeWidth="2" />
          <text x={145} y={185} className="text-[12px] font-semibold fill-emerald-700">Bag II (E₂)</text>

          <rect x={295} y={44} width={110} height={34} rx={8} fill="#EFF6FF" stroke="#0071E3" strokeWidth="1.5" />
          <text x={305} y={65} className="text-[11px] font-mono font-semibold fill-slate-900">
            Path 1: {(branch1 * 100).toFixed(1)}%
          </text>

          <rect x={295} y={164} width={110} height={34} rx={8} fill="#ECFDF5" stroke="#059669" strokeWidth="1.5" />
          <text x={305} y={185} className="text-[11px] font-mono font-semibold fill-slate-900">
            Path 2: {(branch2 * 100).toFixed(1)}%
          </text>

          {/* Branch Edge Labels */}
          <text x={78} y={76} className="text-[10px] font-mono fill-slate-700">P(E₁)={pE1.toFixed(2)}</text>
          <text x={78} y={172} className="text-[10px] font-mono fill-slate-700">P(E₂)={pE2.toFixed(2)}</text>
          <text x={212} y={53} className="text-[10px] font-mono fill-[#0071E3]">P(A|E₁)={pA1.toFixed(2)}</text>
          <text x={212} y={173} className="text-[10px] font-mono fill-emerald-700">P(A|E₂)={pA2.toFixed(2)}</text>
        </svg>
      </div>

      <div className="lg:col-span-5 flex flex-col justify-between gap-4">
        <div className="p-4 bg-white border border-slate-200/80 rounded-xl space-y-3">
          <label className="text-xs text-slate-600 flex flex-col gap-1">
            <div className="flex justify-between">
              <span>Prior P(E₁) — Bag I Choice</span>
              <strong className="font-mono tabular-nums text-slate-900">{pE1Pct}%</strong>
            </div>
            <input type="range" min={10} max={90} value={pE1Pct} onChange={(e) => setPE1Pct(Number(e.target.value))} />
          </label>
          <label className="text-xs text-slate-600 flex flex-col gap-1">
            <div className="flex justify-between">
              <span>Likelihood P(Red | E₁)</span>
              <strong className="font-mono tabular-nums text-[#0071E3]">{pA1Pct}%</strong>
            </div>
            <input type="range" min={5} max={95} value={pA1Pct} onChange={(e) => setPA1Pct(Number(e.target.value))} />
          </label>
          <label className="text-xs text-slate-600 flex flex-col gap-1">
            <div className="flex justify-between">
              <span>Likelihood P(Red | E₂)</span>
              <strong className="font-mono tabular-nums text-emerald-700">{pA2Pct}%</strong>
            </div>
            <input type="range" min={5} max={95} value={pA2Pct} onChange={(e) => setPA2Pct(Number(e.target.value))} />
          </label>
        </div>

        <div className="p-4 bg-slate-900 text-slate-100 rounded-xl space-y-2">
          <div className="text-xs text-slate-400">Reverse Posterior Probabilities (Given Red Drawn)</div>
          <div className="grid grid-cols-2 gap-3 font-mono tabular-nums pt-1">
            <div>
              <div className="text-[11px] font-sans text-slate-400">P(Bag I | Red)</div>
              <div className="text-xl font-bold text-sky-300">{(postE1 * 100).toFixed(1)}%</div>
            </div>
            <div>
              <div className="text-[11px] font-sans text-slate-400">P(Bag II | Red)</div>
              <div className="text-xl font-bold text-emerald-300">{(postE2 * 100).toFixed(1)}%</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
