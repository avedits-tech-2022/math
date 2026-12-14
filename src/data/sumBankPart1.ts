import { PracticeSum } from '../types';

export function gcd(a: number, b: number): number {
  let x = Math.abs(Math.round(a));
  let y = Math.abs(Math.round(b));
  while (y !== 0) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x || 1;
}

export function fmtFrac(num: number, den: number): string {
  if (den === 0) return '0';
  const sign = num * den < 0 ? '-' : '';
  const an = Math.abs(Math.round(num));
  const ad = Math.abs(Math.round(den));
  if (an === 0) return '0';
  const g = gcd(an, ad);
  const rn = an / g;
  const rd = ad / g;
  if (rd === 1) return `${sign}${rn}`;
  return `${sign}\\frac{${rn}}{${rd}}`;
}

export function signedTerm(coeff: number, variable: string, first = false): string {
  if (coeff === 0) return first ? '0' : '';
  const sign = coeff < 0 ? (first ? '-' : ' - ') : first ? '' : ' + ';
  const abs = Math.abs(coeff);
  if (!variable) return `${sign}${abs}`;
  return `${sign}${abs === 1 ? '' : abs}${variable}`;
}

function makeMcqOptions(correct: string, distractors: string[], seed: number): { options: string[]; correctIndex: number } {
  const unique: string[] = [correct];
  for (const d of distractors) {
    if (!unique.includes(d)) unique.push(d);
    if (unique.length === 4) break;
  }
  while (unique.length < 4) {
    unique.push(`$${unique.length + 7}$`);
  }
  const shift = seed % 4;
  const rotated = unique.map((_, i) => unique[(i + 4 - shift) % 4]);
  return { options: rotated, correctIndex: shift };
}

/* ============================================================================
   CH 1: RELATIONS & FUNCTIONS (80 Verified Sums)
   ============================================================================ */
export function generateCh1Sums(count: number): PracticeSum[] {
  const sums: PracticeSum[] = [];
  for (let i = 0; i < count; i++) {
    const num = i + 1;
    const type = i % 5;

    if (type === 0) {
      // 1M MCQ: Number of relations / functions / bijections
      const m = 2 + (i % 3); // 2, 3, 4
      const n = 2 + ((i * 2) % 3); // 2, 3, 4
      const askKind = Math.floor(i / 5) % 3;
      if (askKind === 0) {
        const ans = Math.pow(2, m * n);
        const mcq = makeMcqOptions(`$${ans}$`, [`$${Math.pow(n, m)}$`, `$${m * n}$`, `$${Math.pow(2, m + n)}$`], i);
        sums.push({
          id: `ch1-sum-${num}`,
          chapterId: 'ch1-relations',
          sumNumber: num,
          marksCategory: '1M MCQ',
          marksValue: 1,
          topicTag: 'Counting Relations',
          question: `If set $A$ has $${m}$ elements and set $B$ has $${n}$ elements, find the total number of relations from $A$ to $B$.`,
          ...mcq,
          openingHint: 'Total relations from $A$ to $B$ equals the number of subsets of $A \\times B$, which is $2^{n(A)\\cdot n(B)}$.',
          solutionSteps: [
            `Number of elements in $A \\times B = ${m} \\times ${n} = ${m * n}$.`,
            `Every subset of $A \\times B$ is a relation from $A$ to $B$.`,
            `Total relations $= 2^{${m * n}} = ${ans}$.`,
          ],
          finalAnswer: `$${ans}$`,
        });
      } else if (askKind === 1) {
        const ans = Math.pow(n, m);
        const mcq = makeMcqOptions(`$${ans}$`, [`$${Math.pow(m, n)}$`, `$${Math.pow(2, m * n)}$`, `$${m * n}$`], i);
        sums.push({
          id: `ch1-sum-${num}`,
          chapterId: 'ch1-relations',
          sumNumber: num,
          marksCategory: '1M MCQ',
          marksValue: 1,
          topicTag: 'Counting Functions',
          question: `Let $n(A) = ${m}$ and $n(B) = ${n}$. How many functions can be defined from $A$ to $B$?`,
          ...mcq,
          openingHint: 'Each of the $m$ elements in $A$ has $n$ independent image choices in $B \\implies n^m$.',
          solutionSteps: [
            `Each element of $A$ can map to any of the $${n}$ elements of $B$.`,
            `By multiplication principle, total functions $= ${n}^{${m}} = ${ans}$.`,
          ],
          finalAnswer: `$${ans}$`,
        });
      } else {
        const k = 3 + (i % 4); // 3,4,5,6
        const fact = k === 3 ? 6 : k === 4 ? 24 : k === 5 ? 120 : 720;
        const mcq = makeMcqOptions(`$${fact}$`, [`$${k * k}$`, `$${Math.pow(2, k)}$`, `$${fact / 2}$`], i);
        sums.push({
          id: `ch1-sum-${num}`,
          chapterId: 'ch1-relations',
          sumNumber: num,
          marksCategory: '1M MCQ',
          marksValue: 1,
          topicTag: 'Counting Bijections',
          question: `Find the number of bijective (one-one and onto) functions from a set $A$ of $${k}$ elements onto itself.`,
          ...mcq,
          openingHint: 'A bijection from a finite set of size $n$ to itself is a permutation: $n!$.',
          solutionSteps: [
            `For a bijection $f: A \\to A$ with $n(A) = ${k}$, the first element has $${k}$ choices, second has $${k - 1}$, etc.`,
            `Total bijections $= ${k}! = ${fact}$.`,
          ],
          finalAnswer: `$${fact}$`,
        });
      }
    } else if (type === 1) {
      // 2M: Equivalence class [r]
      const k = 3 + (Math.floor(i / 5) % 4); // 3,4,5,6
      const maxN = 10 + (Math.floor(i / 5) % 9); // 10..18
      const r = 1 + (i % (k - 1));
      const elems: number[] = [];
      for (let x = 0; x <= maxN; x++) {
        if (Math.abs(x - r) % k === 0) elems.push(x);
      }
      sums.push({
        id: `ch1-sum-${num}`,
        chapterId: 'ch1-relations',
        sumNumber: num,
        marksCategory: '2M',
        marksValue: 2,
        topicTag: 'Equivalence Class',
        question: `On $A = \\{x \\in \\mathbb{Z} : 0 \\le x \\le ${maxN}\\}$, let $R = \\{(a,b) : |a - b| \\text{ is a multiple of } ${k}\\}$. Find the equivalence class $[${r}]$.`,
        openingHint: `List all $x \\in A$ such that $|x - ${r}|$ is divisible by $${k}$ (jump in steps of $${k}$ from $${r}$).`,
        solutionSteps: [
          `By definition, $[${r}] = \\{x \\in A : (x, ${r}) \\in R\\} = \\{x \\in A : |x - ${r}| = ${k}m, \\; m \\in \\mathbb{Z}\\}$.`,
          `Testing values in $\\{0, 1, \\dots, ${maxN}\\}$ gives $x = ${elems.join(', ')}$.`,
          `Hence $[${r}] = \\{${elems.join(', ')}\\}$. [+2 Marks]`,
        ],
        finalAnswer: `$[${r}] = \\{${elems.join(', ')}\\}$`,
      });
    } else if (type === 2) {
      // 3M: One-one & Onto check for linear/quadratic
      const a = 2 + (Math.floor(i / 5) % 6);
      const b = 1 + (i % 7);
      const isQuad = Math.floor(i / 5) % 2 === 1;
      if (isQuad) {
        sums.push({
          id: `ch1-sum-${num}`,
          chapterId: 'ch1-relations',
          sumNumber: num,
          marksCategory: '3M',
          marksValue: 3,
          topicTag: 'Injectivity & Surjectivity',
          question: `Check whether $f: \\mathbb{R} \\to \\mathbb{R}$ defined by $f(x) = ${a}x^2 + ${b}$ is one-one and onto.`,
          openingHint: 'Test $f(1)$ vs $f(-1)$ for one-one, and check if $y = 0$ (or any value $< ' + b + '$) has a real pre-image for onto.',
          solutionSteps: [
            `One-One test: $f(1) = ${a + b}$ and $f(-1) = ${a + b}$, yet $1 \\neq -1 \\implies f$ is NOT one-one. [+1.5 Marks]`,
            `Onto test: Since $x^2 \\ge 0$, $f(x) = ${a}x^2 + ${b} \\ge ${b}$ for all $x \\in \\mathbb{R}$.`,
            `Value $y = ${b - 1} \\in \\mathbb{R}$ has no real pre-image ($${a}x^2 = -1$ impossible). Hence NOT onto. [+1.5 Marks]`,
          ],
          finalAnswer: 'Neither one-one nor onto',
        });
      } else {
        sums.push({
          id: `ch1-sum-${num}`,
          chapterId: 'ch1-relations',
          sumNumber: num,
          marksCategory: '3M',
          marksValue: 3,
          topicTag: 'Bijective Linear Function',
          question: `Prove that $f: \\mathbb{R} \\to \\mathbb{R}$ defined by $f(x) = ${a}x + ${b}$ is bijective.`,
          openingHint: 'Start with $f(x_1) = f(x_2)$ for one-one, then set $y = ' + a + 'x + ' + b + '$ and solve for $x$ in terms of $y$ for onto.',
          solutionSteps: [
            `One-One: Let $f(x_1) = f(x_2) \\implies ${a}x_1 + ${b} = ${a}x_2 + ${b} \\implies x_1 = x_2$. Hence one-one. [+1.5 Marks]`,
            `Onto: For any $y \\in \\mathbb{R}$, set $x = \\frac{y - ${b}}{${a}} \\in \\mathbb{R}$.`,
            `Verify: $f(x) = ${a}\\left(\\frac{y - ${b}}{${a}}\\right) + ${b} = y$. Hence onto, and therefore bijective. [+1.5 Marks]`,
          ],
          finalAnswer: 'Bijective (both one-one and onto)',
        });
      }
    } else if (type === 3) {
      // 4M/5M: Equivalence relation proof
      const k = 2 + (Math.floor(i / 5) % 6);
      const useOrderedPair = Math.floor(i / 5) % 2 === 1;
      if (useOrderedPair) {
        sums.push({
          id: `ch1-sum-${num}`,
          chapterId: 'ch1-relations',
          sumNumber: num,
          marksCategory: '4M/5M',
          marksValue: 5,
          topicTag: 'Equivalence on N × N',
          question: `Show that the relation $R$ on $\\mathbb{N} \\times \\mathbb{N}$ defined by $(a,b)\\,R\\,(c,d) \\iff a + d = b + c$ is an equivalence relation. Also find the equivalence class $[(1, ${k})]$.`,
          openingHint: 'Rewrite the relation mentally as $a - b = c - d$ (constant difference!), then prove Reflexive, Symmetric, Transitive.',
          solutionSteps: [
            `Reflexive: For any $(a,b) \\in \\mathbb{N}\\times\\mathbb{N}$, $a + b = b + a \\implies (a,b)R(a,b)$. [+1 Mark]`,
            `Symmetric: If $(a,b)R(c,d)$, then $a+d = b+c \\implies c+b = d+a \\implies (c,d)R(a,b)$. [+1 Mark]`,
            `Transitive: If $a+d = b+c$ and $c+f = d+e$, adding both gives $a+d+c+f = b+c+d+e \\implies a+f = b+e \\implies (a,b)R(e,f)$. [+2 Marks]`,
            `Equivalence class $[(1, ${k})]$: $x + ${k} = y + 1 \\implies y = x + ${k - 1}$, i.e., $\\{(1,${k}), (2,${k + 1}), (3,${k + 2}), \\dots\\}$. [+1 Mark]`,
          ],
          finalAnswer: `Equivalence relation; $[(1,${k})] = \\{(n, n + ${k - 1}) : n \\in \\mathbb{N}\\}$`,
        });
      } else {
        sums.push({
          id: `ch1-sum-${num}`,
          chapterId: 'ch1-relations',
          sumNumber: num,
          marksCategory: '4M/5M',
          marksValue: 5,
          topicTag: 'Equivalence Relation Proof',
          question: `Prove that $R = \\{(a,b) \\in \\mathbb{Z}\\times\\mathbb{Z} : ${k} \\text{ divides } (a - b)\\}$ is an equivalence relation on $\\mathbb{Z}$. Write the equivalence class $[0]$.`,
          openingHint: 'Use the exact 3-heading CBSE template: Reflexive ($0$ divisible by $k$), Symmetric ($-(a-b)$), Transitive (add equations).',
          solutionSteps: [
            `Reflexive: $a - a = 0 = ${k}\\cdot 0$, divisible by $${k} \\implies (a,a)\\in R$. [+1 Mark]`,
            `Symmetric: If $a-b = ${k}m$, then $b-a = ${k}(-m)$, divisible by $${k} \\implies (b,a)\\in R$. [+1 Mark]`,
            `Transitive: If $a-b = ${k}m_1$ and $b-c = ${k}m_2$, adding yields $a-c = ${k}(m_1+m_2) \\implies (a,c)\\in R$. [+2 Marks]`,
            `Equivalence class $[0] = \\{\\dots, -${2 * k}, -${k}, 0, ${k}, ${2 * k}, \\dots\\} = \\{${k}m : m \\in \\mathbb{Z}\\}$. [+1 Mark]`,
          ],
          finalAnswer: `Equivalence relation; $[0] = \\{${k}m : m \\in \\mathbb{Z}\\}$`,
        });
      }
    } else {
      // 4M/5M: Rational function bijectivity
      const a = 1 + (Math.floor(i / 5) % 4);
      const b = 2 + (Math.floor(i / 5) % 5);
      const d = 1 + ((Math.floor(i / 5) + 2) % 5);
      const diff = a * d + b; // ensures ad - (-b)(1) != 0 since f(x)=(ax-b)/(x-d) => numerator det = -ad + b
      const numConst = b === a * d ? b + 1 : b;
      sums.push({
        id: `ch1-sum-${num}`,
        chapterId: 'ch1-relations',
        sumNumber: num,
        marksCategory: '4M/5M',
        marksValue: 5,
        topicTag: 'Rational Bijection (5M Board Classic)',
        question: `Let $A = \\mathbb{R} - \\{${d}\\}$ and $B = \\mathbb{R} - \\{${a}\\}$. Show that $f: A \\to B$ given by $f(x) = \\frac{${a === 1 ? '' : a}x - ${numConst}}{x - ${d}}$ is both one-one and onto.`,
        openingHint: `For one-one cross-multiply $f(x_1)=f(x_2)$ cleanly; for onto solve $y = \\frac{${a === 1 ? '' : a}x - ${numConst}}{x - ${d}}$ for $x$ in terms of $y$ and confirm $x \\neq ${d}$.`,
        solutionSteps: [
          `One-One: $\\frac{${a === 1 ? '' : a}x_1 - ${numConst}}{x_1 - ${d}} = \\frac{${a === 1 ? '' : a}x_2 - ${numConst}}{x_2 - ${d}}$. Cross-multiplying cancels $${a}x_1x_2$ and constant terms, leaving $(${numConst - a * d})x_1 = (${numConst - a * d})x_2 \\implies x_1 = x_2$. [+2 Marks]`,
          `Onto: Set $y = \\frac{${a === 1 ? '' : a}x - ${numConst}}{x - ${d}} \\implies x(y - ${a}) = ${d}y - ${numConst} \\implies x = \\frac{${d}y - ${numConst}}{y - ${a}}$.`,
          `Since $y \\neq ${a}$, $x$ is real. Also $x \\neq ${d}$ (otherwise $-${numConst} = -${a * d}$, impossible since $${diff} \\neq 0$).`,
          `Substituting $x$ back gives $f(x) = y \\implies f$ is onto, hence bijective. [+3 Marks]`,
        ],
        finalAnswer: `Bijective with pre-image $x = \\frac{${d}y - ${numConst}}{y - ${a}}$`,
      });
    }
  }
  return sums;
}

/* ============================================================================
   CH 2: INVERSE TRIGONOMETRIC FUNCTIONS (80 Verified Sums)
   ============================================================================ */
export function generateCh2Sums(count: number): PracticeSum[] {
  const sums: PracticeSum[] = [];
  const sinFoldCases = [
    { raw: '\\frac{2\\pi}{3}', ans: '\\frac{\\pi}{3}', alt: ['\\frac{2\\pi}{3}', '-\\frac{\\pi}{3}', '\\frac{\\pi}{6}'], step: '\\sin(\\pi - \\frac{\\pi}{3}) = \\sin\\frac{\\pi}{3}' },
    { raw: '\\frac{3\\pi}{4}', ans: '\\frac{\\pi}{4}', alt: ['\\frac{3\\pi}{4}', '-\\frac{\\pi}{4}', '\\frac{\\pi}{2}'], step: '\\sin(\\pi - \\frac{\\pi}{4}) = \\sin\\frac{\\pi}{4}' },
    { raw: '\\frac{5\\pi}{6}', ans: '\\frac{\\pi}{6}', alt: ['\\frac{5\\pi}{6}', '-\\frac{\\pi}{6}', '\\frac{\\pi}{3}'], step: '\\sin(\\pi - \\frac{\\pi}{6}) = \\sin\\frac{\\pi}{6}' },
    { raw: '\\frac{3\\pi}{5}', ans: '\\frac{2\\pi}{5}', alt: ['\\frac{3\\pi}{5}', '-\\frac{2\\pi}{5}', '\\frac{\\pi}{5}'], step: '\\sin(\\pi - \\frac{2\\pi}{5}) = \\sin\\frac{2\\pi}{5}' },
    { raw: '\\frac{4\\pi}{5}', ans: '\\frac{\\pi}{5}', alt: ['\\frac{4\\pi}{5}', '-\\frac{\\pi}{5}', '\\frac{2\\pi}{5}'], step: '\\sin(\\pi - \\frac{\\pi}{5}) = \\sin\\frac{\\pi}{5}' },
    { raw: '\\frac{7\\pi}{6}', ans: '-\\frac{\\pi}{6}', alt: ['\\frac{7\\pi}{6}', '\\frac{\\pi}{6}', '-\\frac{\\pi}{3}'], step: '\\sin(\\pi + \\frac{\\pi}{6}) = -\\sin\\frac{\\pi}{6} = \\sin(-\\frac{\\pi}{6})' },
    { raw: '\\frac{5\\pi}{4}', ans: '-\\frac{\\pi}{4}', alt: ['\\frac{5\\pi}{4}', '\\frac{\\pi}{4}', '-\\frac{3\\pi}{4}'], step: '\\sin(\\pi + \\frac{\\pi}{4}) = \\sin(-\\frac{\\pi}{4})' },
    { raw: '\\frac{4\\pi}{3}', ans: '-\\frac{\\pi}{3}', alt: ['\\frac{4\\pi}{3}', '\\frac{\\pi}{3}', '-\\frac{\\pi}{6}'], step: '\\sin(\\pi + \\frac{\\pi}{3}) = \\sin(-\\frac{\\pi}{3})' },
  ];
  const cosFoldCases = [
    { raw: '\\frac{7\\pi}{6}', ans: '\\frac{5\\pi}{6}', alt: ['\\frac{7\\pi}{6}', '-\\frac{\\pi}{6}', '\\frac{\\pi}{6}'], step: '\\cos(2\\pi - \\frac{5\\pi}{6}) = \\cos\\frac{5\\pi}{6}' },
    { raw: '\\frac{13\\pi}{6}', ans: '\\frac{\\pi}{6}', alt: ['\\frac{13\\pi}{6}', '\\frac{5\\pi}{6}', '-\\frac{\\pi}{6}'], step: '\\cos(2\\pi + \\frac{\\pi}{6}) = \\cos\\frac{\\pi}{6}' },
    { raw: '\\frac{5\\pi}{3}', ans: '\\frac{\\pi}{3}', alt: ['\\frac{5\\pi}{3}', '-\\frac{\\pi}{3}', '\\frac{2\\pi}{3}'], step: '\\cos(2\\pi - \\frac{\\pi}{3}) = \\cos\\frac{\\pi}{3}' },
    { raw: '\\frac{4\\pi}{3}', ans: '\\frac{2\\pi}{3}', alt: ['\\frac{4\\pi}{3}', '\\frac{\\pi}{3}', '-\\frac{2\\pi}{3}'], step: '\\cos(2\\pi - \\frac{2\\pi}{3}) = \\cos\\frac{2\\pi}{3}' },
    { raw: '\\frac{9\\pi}{4}', ans: '\\frac{\\pi}{4}', alt: ['\\frac{9\\pi}{4}', '\\frac{3\\pi}{4}', '-\\frac{\\pi}{4}'], step: '\\cos(2\\pi + \\frac{\\pi}{4}) = \\cos\\frac{\\pi}{4}' },
    { raw: '\\frac{11\\pi}{6}', ans: '\\frac{\\pi}{6}', alt: ['\\frac{11\\pi}{6}', '\\frac{5\\pi}{6}', '-\\frac{\\pi}{6}'], step: '\\cos(2\\pi - \\frac{\\pi}{6}) = \\cos\\frac{\\pi}{6}' },
    { raw: '\\frac{7\\pi}{4}', ans: '\\frac{\\pi}{4}', alt: ['\\frac{7\\pi}{4}', '\\frac{3\\pi}{4}', '-\\frac{\\pi}{4}'], step: '\\cos(2\\pi - \\frac{\\pi}{4}) = \\cos\\frac{\\pi}{4}' },
    { raw: '-\\frac{\\pi}{3}', ans: '\\frac{\\pi}{3}', alt: ['-\\frac{\\pi}{3}', '\\frac{2\\pi}{3}', '\\frac{\\pi}{6}'], step: '\\cos(-\\frac{\\pi}{3}) = \\cos\\frac{\\pi}{3}' },
  ];

  for (let i = 0; i < count; i++) {
    const num = i + 1;
    const type = i % 5;

    if (type === 0) {
      const idx = Math.floor(i / 5);
      const useCos = idx % 2 === 1;
      const item = useCos ? cosFoldCases[idx % cosFoldCases.length] : sinFoldCases[idx % sinFoldCases.length];
      const fn = useCos ? '\\cos' : '\\sin';
      const branch = useCos ? '[0, \\pi]' : '[-\\frac{\\pi}{2}, \\frac{\\pi}{2}]';
      const mcq = makeMcqOptions(`$${item.ans}$`, item.alt.map((a) => `$${a}$`), i);
      sums.push({
        id: `ch2-sum-${num}`,
        chapterId: 'ch2-itf',
        sumNumber: num,
        marksCategory: '1M MCQ',
        marksValue: 1,
        topicTag: 'Principal Value Folding',
        question: `Find the principal value of $${fn}^{-1}\\left(${fn}\\left(${item.raw}\\right)\\right)$.`,
        ...mcq,
        openingHint: `Check if $${item.raw}$ lies inside the principal branch $${branch}$. Fold it using $2\\pi \\pm \\theta$ or $\\pi \\pm \\theta$!`,
        solutionSteps: [
          `Principal value branch of $${fn}^{-1}$ is $${branch}$.`,
          `Rewrite using trig reduction: $${item.step}$.`,
          `Since $${item.ans} \\in ${branch}$, the principal value is $${item.ans}$.`,
        ],
        finalAnswer: `$${item.ans}$`,
      });
    } else if (type === 1) {
      // 1M MCQ: Domain of sin⁻¹(ax + b)
      const a = 2 + (Math.floor(i / 5) % 5);
      const b = 1 + (Math.floor(i / 5) % 4);
      const low = fmtFrac(-1 - b, a);
      const high = fmtFrac(1 - b, a);
      const ans = `$[${low}, ${high}]$`;
      const mcq = makeMcqOptions(
        ans,
        [`$[${fmtFrac(-1 + b, a)}, ${fmtFrac(1 + b, a)}]$`, `$[-1, 1]$`, `$[${fmtFrac(-b, a)}, ${fmtFrac(b, a)}]$`],
        i
      );
      sums.push({
        id: `ch2-sum-${num}`,
        chapterId: 'ch2-itf',
        sumNumber: num,
        marksCategory: '1M MCQ',
        marksValue: 1,
        topicTag: 'Domain of ITF',
        question: `Find the domain of the function $f(x) = \\sin^{-1}(${a}x + ${b})$.`,
        ...mcq,
        openingHint: `For $\\sin^{-1}(u)$ to be defined, enforce $-1 \\le u \\le 1$ and isolate $x$.`,
        solutionSteps: [
          `Set $-1 \\le ${a}x + ${b} \\le 1$.`,
          `Subtract $${b}$: $${-1 - b} \\le ${a}x \\le ${1 - b}$.`,
          `Divide by $${a}$: $${low} \\le x \\le ${high} \\implies x \\in [${low}, ${high}]$.`,
        ],
        finalAnswer: ans,
      });
    } else if (type === 2) {
      // 2M: Multi-term principal value evaluation
      const k = 1 + (Math.floor(i / 5) % 4);
      // k * tan⁻¹(1) + cos⁻¹(-1/2) + sin⁻¹(-1/2) = k(π/4) + 2π/3 - π/6 = kπ/4 + π/2 = (k+2)π/4
      const numPi = k + 2;
      const reduced = fmtFrac(numPi, 4);
      const finalExpr = reduced === '1' ? '\\pi' : `${reduced}\\pi`;
      sums.push({
        id: `ch2-sum-${num}`,
        chapterId: 'ch2-itf',
        sumNumber: num,
        marksCategory: '2M',
        marksValue: 2,
        topicTag: 'Principal Value Expression',
        question: `Evaluate: $${k === 1 ? '' : k}\\tan^{-1}(1) + \\cos^{-1}\\left(-\\frac{1}{2}\\right) + \\sin^{-1}\\left(-\\frac{1}{2}\\right)$.`,
        openingHint: 'Evaluate each term inside its own principal branch: $\\cos^{-1}(-x) = \\pi - \\cos^{-1}x$, while $\\sin^{-1}(-x) = -\\sin^{-1}x$.',
        solutionSteps: [
          `$\\tan^{-1}(1) = \\frac{\\pi}{4}$, $\\cos^{-1}\\left(-\\frac{1}{2}\\right) = \\pi - \\frac{\\pi}{3} = \\frac{2\\pi}{3}$, and $\\sin^{-1}\\left(-\\frac{1}{2}\\right) = -\\frac{\\pi}{6}$. [+1 Mark]`,
          `Sum: $${k}\\left(\\frac{\\pi}{4}\\right) + \\frac{2\\pi}{3} - \\frac{\\pi}{6} = \\frac{${k}\\pi}{4} + \\frac{\\pi}{2} = \\frac{${numPi}\\pi}{4} = ${finalExpr}$. [+1 Mark]`,
        ],
        finalAnswer: `$${finalExpr}$`,
      });
    } else if (type === 3) {
      // 3M: Simplifying algebraic ITF by trig substitution
      const a = 1 + (Math.floor(i / 5) % 7);
      const variant = Math.floor(i / 5) % 2;
      if (variant === 0) {
        sums.push({
          id: `ch2-sum-${num}`,
          chapterId: 'ch2-itf',
          sumNumber: num,
          marksCategory: '3M',
          marksValue: 3,
          topicTag: 'Trig Substitution Simplification',
          question: `Write in simplest form: $\\tan^{-1}\\left(\\frac{x}{\\sqrt{${a * a} - x^2}}\\right), \\; |x| < ${a}$.`,
          openingHint: `See $\\sqrt{${a * a} - x^2}$? Immediately substitute $x = ${a === 1 ? '' : a}\\sin\\theta$ with $\\theta \\in (-\\frac{\\pi}{2}, \\frac{\\pi}{2})$.`,
          solutionSteps: [
            `Put $x = ${a === 1 ? '' : a}\\sin\\theta \\implies \\theta = \\sin^{-1}\\left(\\frac{x}{${a}}\\right) \\in \\left(-\\frac{\\pi}{2}, \\frac{\\pi}{2}\\right)$. [+1 Mark]`,
            `Then $\\sqrt{${a * a} - x^2} = ${a === 1 ? '' : a}\\cos\\theta$ (positive since $\\cos\\theta > 0$).`,
            `$\\tan^{-1}\\left(\\frac{${a === 1 ? '' : a}\\sin\\theta}{${a === 1 ? '' : a}\\cos\\theta}\\right) = \\tan^{-1}(\\tan\\theta) = \\theta = \\sin^{-1}\\left(\\frac{x}{${a}}\\right)$. [+2 Marks]`,
          ],
          finalAnswer: `$\\sin^{-1}\\left(\\frac{x}{${a}}\\right)$`,
        });
      } else {
        sums.push({
          id: `ch2-sum-${num}`,
          chapterId: 'ch2-itf',
          sumNumber: num,
          marksCategory: '3M',
          marksValue: 3,
          topicTag: 'Half-Angle Simplification',
          question: `Express $\\tan^{-1}\\left(\\frac{\\cos ${a === 1 ? '' : a}x}{1 - \\sin ${a === 1 ? '' : a}x}\\right)$ in simplest form for $-\\frac{\\pi}{2} < ${a === 1 ? '' : a}x < \\frac{\\pi}{2}$.`,
          openingHint: 'Convert $\\cos\\theta = \\cos^2\\frac{\\theta}{2} - \\sin^2\\frac{\\theta}{2}$ and $1 - \\sin\\theta = (\\cos\\frac{\\theta}{2} - \\sin\\frac{\\theta}{2})^2$.',
          solutionSteps: [
            `Let $\\theta = ${a === 1 ? '' : a}x$. Then $\\frac{\\cos\\theta}{1 - \\sin\\theta} = \\frac{(\\cos\\frac{\\theta}{2} - \\sin\\frac{\\theta}{2})(\\cos\\frac{\\theta}{2} + \\sin\\frac{\\theta}{2})}{(\\cos\\frac{\\theta}{2} - \\sin\\frac{\\theta}{2})^2} = \\frac{\\cos\\frac{\\theta}{2} + \\sin\\frac{\\theta}{2}}{\\cos\\frac{\\theta}{2} - \\sin\\frac{\\theta}{2}}$. [+1.5 Marks]`,
            `Divide numerator & denominator by $\\cos\\frac{\\theta}{2}$: $\\frac{1 + \\tan\\frac{\\theta}{2}}{1 - \\tan\\frac{\\theta}{2}} = \\tan\\left(\\frac{\\pi}{4} + \\frac{\\theta}{2}\\right)$.`,
            `Hence $\\tan^{-1}\\left(\\tan\\left(\\frac{\\pi}{4} + \\frac{${a === 1 ? '' : a}x}{2}\\right)\\right) = \\frac{\\pi}{4} + \\frac{${a === 1 ? '' : a}x}{2}$. [+1.5 Marks]`,
          ],
          finalAnswer: `$\\frac{\\pi}{4} + \\frac{${a === 1 ? '' : a}x}{2}$`,
        });
      }
    } else {
      // 3M: Right-triangle evaluation sin(cos⁻¹(a/c)) or cos(tan⁻¹(a/b))
      const triples = [
        [3, 4, 5],
        [5, 12, 13],
        [8, 15, 17],
        [7, 24, 25],
        [6, 8, 10],
        [9, 12, 15],
        [12, 16, 20],
        [15, 20, 25],
      ];
      const [p, b, h] = triples[Math.floor(i / 5) % triples.length];
      const ans = fmtFrac(p, h);
      sums.push({
        id: `ch2-sum-${num}`,
        chapterId: 'ch2-itf',
        sumNumber: num,
        marksCategory: '3M',
        marksValue: 3,
        topicTag: 'Composite Trig-ITF Evaluation',
        question: `Find the exact value of $\\sin\\left(\\tan^{-1}\\left(\\frac{${p}}{${b}}\\right)\\right) + \\cos\\left(\\sin^{-1}\\left(\\frac{${b}}{${h}}\\right)\\right)$.`,
        openingHint: `Draw a right triangle with legs $${p}, ${b}$ and hypotenuse $\\sqrt{${p}^2+${b}^2} = ${h}$ to convert both angles cleanly!`,
        solutionSteps: [
          `Let $\\alpha = \\tan^{-1}\\left(\\frac{${p}}{${b}}\\right) \\implies \\tan\\alpha = \\frac{${p}}{${b}}$. Hypotenuse $= \\sqrt{${p}^2 + ${b}^2} = ${h}$, so $\\sin\\alpha = ${ans}$. [+1.5 Marks]`,
          `Let $\\beta = \\sin^{-1}\\left(\\frac{${b}}{${h}}\\right) \\implies \\cos\\beta = \\sqrt{1 - \\frac{${b * b}}{${h * h}}} = ${ans}$. [+1 Mark]`,
          `Sum $= ${ans} + ${ans} = ${fmtFrac(2 * p, h)}$. [+0.5 Mark]`,
        ],
        finalAnswer: `$${fmtFrac(2 * p, h)}$`,
      });
    }
  }
  return sums;
}

/* ============================================================================
   CH 3: MATRICES (80 Verified Sums)
   ============================================================================ */
export function generateCh3Sums(count: number): PracticeSum[] {
  const sums: PracticeSum[] = [];
  for (let i = 0; i < count; i++) {
    const num = i + 1;
    const type = i % 5;

    if (type === 0) {
      // 1M MCQ: Order of matrix product / transpose
      const m = 2 + (i % 4);
      const n = 2 + ((i + 1) % 4);
      const p = 2 + ((i + 2) % 4);
      const ans = `$${p} \\times ${m}$`;
      const mcq = makeMcqOptions(ans, [`$${m} \\times ${p}$`, `$${n} \\times ${n}$`, `$${m} \\times ${n}$`], i);
      sums.push({
        id: `ch3-sum-${num}`,
        chapterId: 'ch3-matrices',
        sumNumber: num,
        marksCategory: '1M MCQ',
        marksValue: 1,
        topicTag: 'Matrix Order & Transpose',
        question: `If $A$ is a matrix of order $${m} \\times ${n}$ and $B$ is a matrix of order $${n} \\times ${p}$, what is the order of $(AB)^T$?`,
        ...mcq,
        openingHint: 'First find order of $AB$ by canceling inner dimensions, then swap rows and columns for transpose.',
        solutionSteps: [
          `Order of $AB = (${m} \\times ${n}) \\cdot (${n} \\times ${p}) = ${m} \\times ${p}$.`,
          `Transpose swaps rows and columns: order of $(AB)^T = ${p} \\times ${m}$.`,
        ],
        finalAnswer: ans,
      });
    } else if (type === 1) {
      // 2M: Construct 2x2 matrix from formula a_ij = |p*i - q*j|
      const p = 1 + (Math.floor(i / 5) % 4);
      const q = 2 + (Math.floor(i / 5) % 3);
      const a11 = Math.abs(p * 1 - q * 1);
      const a12 = Math.abs(p * 1 - q * 2);
      const a21 = Math.abs(p * 2 - q * 1);
      const a22 = Math.abs(p * 2 - q * 2);
      sums.push({
        id: `ch3-sum-${num}`,
        chapterId: 'ch3-matrices',
        sumNumber: num,
        marksCategory: '2M',
        marksValue: 2,
        topicTag: 'Constructing a Matrix',
        question: `Construct a $2 \\times 2$ matrix $A = [a_{ij}]$ whose elements are given by $a_{ij} = |${p === 1 ? '' : p}i - ${q}j|$.`,
        openingHint: 'Substitute $(i,j) = (1,1), (1,2), (2,1), (2,2)$ carefully and apply absolute value.',
        solutionSteps: [
          `$a_{11} = |${p}(1)-${q}(1)| = ${a11}$, $a_{12} = |${p}(1)-${q}(2)| = ${a12}$. [+1 Mark]`,
          `$a_{21} = |${p}(2)-${q}(1)| = ${a21}$, $a_{22} = |${p}(2)-${q}(2)| = ${a22}$.`,
          `Hence $A = \\begin{pmatrix} ${a11} & ${a12} \\\\ ${a21} & ${a22} \\end{pmatrix}$. [+1 Mark]`,
        ],
        finalAnswer: `$\\begin{pmatrix} ${a11} & ${a12} \\\\ ${a21} & ${a22} \\end{pmatrix}$`,
      });
    } else if (type === 2) {
      // 3M: Symmetric + Skew-Symmetric Decomposition
      const a = 2 + (Math.floor(i / 5) % 5) * 2;
      const b = 2 + ((Math.floor(i / 5) + 1) % 5) * 2;
      const c = ((Math.floor(i / 5) + 2) % 4) * 2;
      const d = 4 + (Math.floor(i / 5) % 4) * 2;
      const p12 = (b + c) / 2;
      const q12 = (b - c) / 2;
      sums.push({
        id: `ch3-sum-${num}`,
        chapterId: 'ch3-matrices',
        sumNumber: num,
        marksCategory: '3M',
        marksValue: 3,
        topicTag: 'Symmetric & Skew-Symmetric Split',
        question: `Express $A = \\begin{pmatrix} ${a} & ${b} \\\\ ${c} & ${d} \\end{pmatrix}$ as the sum of a symmetric and a skew-symmetric matrix.`,
        openingHint: 'Write $A = P + Q$ where $P = \\frac{1}{2}(A + A^T)$ and $Q = \\frac{1}{2}(A - A^T)$, and verify $P^T = P$, $Q^T = -Q$.',
        solutionSteps: [
          `$A^T = \\begin{pmatrix} ${a} & ${c} \\\\ ${b} & ${d} \\end{pmatrix}$.`,
          `$P = \\frac{1}{2}(A + A^T) = \\begin{pmatrix} ${a} & ${p12} \\\\ ${p12} & ${d} \\end{pmatrix}$ (Symmetric since $P^T = P$). [+1.5 Marks]`,
          `$Q = \\frac{1}{2}(A - A^T) = \\begin{pmatrix} 0 & ${q12} \\\\ ${-q12} & 0 \\end{pmatrix}$ (Skew-symmetric since $Q^T = -Q$). Verify $P + Q = A$. [+1.5 Marks]`,
        ],
        finalAnswer: `$P = \\begin{pmatrix} ${a} & ${p12} \\\\ ${p12} & ${d} \\end{pmatrix}, \\; Q = \\begin{pmatrix} 0 & ${q12} \\\\ ${-q12} & 0 \\end{pmatrix}$`,
      });
    } else if (type === 3) {
      // 3M/5M: Matrix Polynomial Cayley-Hamilton + Hence find A^-1
      const a = 2 + (Math.floor(i / 5) % 4);
      const b = 1 + (Math.floor(i / 5) % 3);
      const c = -1;
      const d = 1 + ((Math.floor(i / 5) + 1) % 4);
      const tr = a + d;
      const det = a * d - b * c; // always >= 2 + 1 = 3 != 0
      const a2_11 = a * a + b * c;
      const a2_12 = a * b + b * d;
      const a2_21 = c * a + d * c;
      const a2_22 = c * b + d * d;
      sums.push({
        id: `ch3-sum-${num}`,
        chapterId: 'ch3-matrices',
        sumNumber: num,
        marksCategory: '4M/5M',
        marksValue: 5,
        topicTag: 'Matrix Polynomial & Inverse Shortcut',
        question: `If $A = \\begin{pmatrix} ${a} & ${b} \\\\ ${c} & ${d} \\end{pmatrix}$, show that $A^2 - ${tr}A + ${det}I = O$. Hence find $A^{-1}$.`,
        openingHint: 'Compute $A^2$ via row-by-column multiplication, verify $= O$, then pre-multiply the whole equation by $A^{-1}$!',
        solutionSteps: [
          `$A^2 = \\begin{pmatrix} ${a2_11} & ${a2_12} \\\\ ${a2_21} & ${a2_22} \\end{pmatrix}$. [+1.5 Marks]`,
          `Verify $A^2 - ${tr}A + ${det}I = \\begin{pmatrix} ${a2_11 - tr * a + det} & ${a2_12 - tr * b} \\\\ ${a2_21 - tr * c} & ${a2_22 - tr * d + det} \\end{pmatrix} = O$. [+1.5 Marks]`,
          `Multiply by $A^{-1}$: $A - ${tr}I + ${det}A^{-1} = O \\implies A^{-1} = \\frac{1}{${det}}(${tr}I - A) = \\frac{1}{${det}}\\begin{pmatrix} ${tr - a} & ${-b} \\\\ ${-c} & ${tr - d} \\end{pmatrix}$. [+2 Marks]`,
        ],
        finalAnswer: `$A^{-1} = \\frac{1}{${det}}\\begin{pmatrix} ${d} & ${-b} \\\\ ${-c} & ${a} \\end{pmatrix}$`,
      });
    } else {
      // 2M: Solve 2X + Y = M1 and X - Y = M2
      const x11 = 1 + (Math.floor(i / 5) % 4);
      const x12 = 2 + (Math.floor(i / 5) % 3);
      const y11 = 2 + ((Math.floor(i / 5) + 1) % 4);
      const y12 = -1 + (Math.floor(i / 5) % 3);
      const s11 = 2 * x11 + y11;
      const s12 = 2 * x12 + y12;
      const d11 = x11 - y11;
      const d12 = x12 - y12;
      sums.push({
        id: `ch3-sum-${num}`,
        chapterId: 'ch3-matrices',
        sumNumber: num,
        marksCategory: '2M',
        marksValue: 2,
        topicTag: 'Matrix Linear Equations',
        question: `Find matrices $X$ and $Y$ if $2X + Y = \\begin{pmatrix} ${s11} & ${s12} \\end{pmatrix}$ and $X - Y = \\begin{pmatrix} ${d11} & ${d12} \\end{pmatrix}$.`,
        openingHint: 'Add both matrix equations to eliminate $Y$ immediately: $3X = (2X + Y) + (X - Y)$.',
        solutionSteps: [
          `Adding both equations: $3X = \\begin{pmatrix} ${s11 + d11} & ${s12 + d12} \\end{pmatrix} \\implies X = \\begin{pmatrix} ${x11} & ${x12} \\end{pmatrix}$. [+1 Mark]`,
          `Then $Y = X - \\begin{pmatrix} ${d11} & ${d12} \\end{pmatrix} = \\begin{pmatrix} ${y11} & ${y12} \\end{pmatrix}$. [+1 Mark]`,
        ],
        finalAnswer: `$X = \\begin{pmatrix} ${x11} & ${x12} \\end{pmatrix}, \\; Y = \\begin{pmatrix} ${y11} & ${y12} \\end{pmatrix}$`,
      });
    }
  }
  return sums;
}

/* ============================================================================
   CH 4: DETERMINANTS (80 Verified Sums)
   ============================================================================ */
export function generateCh4Sums(count: number): PracticeSum[] {
  const sums: PracticeSum[] = [];
  // Clean 3x3 base matrices with known small non-zero determinants
  const baseMats = [
    { A: [[1, 1, 1], [1, 2, 3], [1, 3, 4]], det: -1 },
    { A: [[2, 1, 1], [1, -1, 1], [3, 1, 1]], det: 2 },
    { A: [[1, 2, 1], [2, 3, 1], [1, 1, 2]], det: -2 },
    { A: [[2, 3, 1], [1, 2, 2], [1, 1, 1]], det: 2 },
    { A: [[1, -1, 1], [2, 1, -3], [1, 1, 1]], det: 10 },
    { A: [[2, -3, 5], [3, 2, -4], [1, 1, -2]], det: -1 },
  ];

  for (let i = 0; i < count; i++) {
    const num = i + 1;
    const type = i % 5;

    if (type === 0) {
      // 1M MCQ: |kA| or |adj A|
      const detA = 2 + (Math.floor(i / 5) % 5);
      const k = 2 + (Math.floor(i / 5) % 3);
      const isAdj = Math.floor(i / 5) % 2 === 1;
      if (isAdj) {
        const ans = detA * detA;
        const mcq = makeMcqOptions(`$${ans}$`, [`$${detA}$`, `$${detA * detA * detA}$`, `$${3 * detA}$`], i);
        sums.push({
          id: `ch4-sum-${num}`,
          chapterId: 'ch4-determinants',
          sumNumber: num,
          marksCategory: '1M MCQ',
          marksValue: 1,
          topicTag: 'Adjoint Determinant Identity',
          question: `If $A$ is a square matrix of order $3$ with $|A| = ${detA}$, find the value of $|\\operatorname{adj}(A)|$.`,
          ...mcq,
          openingHint: 'Recall $|\\operatorname{adj}(A)| = |A|^{n - 1}$ for a square matrix of order $n$.',
          solutionSteps: [
            `Here order $n = 3$, so $|\\operatorname{adj}(A)| = |A|^{3 - 1} = |A|^2$.`,
            `Substitute $|A| = ${detA}$: $|\\operatorname{adj}(A)| = ${detA}^2 = ${ans}$.`,
          ],
          finalAnswer: `$${ans}$`,
        });
      } else {
        const ans = Math.pow(k, 3) * detA;
        const mcq = makeMcqOptions(`$${ans}$`, [`$${k * detA}$`, `$${k * k * detA}$`, `$${k + detA}$`], i);
        sums.push({
          id: `ch4-sum-${num}`,
          chapterId: 'ch4-determinants',
          sumNumber: num,
          marksCategory: '1M MCQ',
          marksValue: 1,
          topicTag: 'Scalar Multiple Identity',
          question: `If $A$ is a $3 \\times 3$ matrix such that $|A| = ${detA}$, what is the value of $|${k}A|$?`,
          ...mcq,
          openingHint: 'Pulling a scalar $k$ out of an $n \\times n$ determinant multiplies by $k^n$: $|kA| = k^n |A|$.',
          solutionSteps: [
            `Since order $n = 3$, $|${k}A| = ${k}^3 |A| = ${Math.pow(k, 3)} \\times ${detA} = ${ans}$.`,
          ],
          finalAnswer: `$${ans}$`,
        });
      }
    } else if (type === 1) {
      // 2M: Singular matrix find k
      const a = 2 + (Math.floor(i / 5) % 5);
      const b = 1 + (Math.floor(i / 5) % 4);
      const c = 3 + (Math.floor(i / 5) % 5);
      // det([[a, b], [c, k]]) = ak - bc = 0 => k = bc/a
      const kAns = fmtFrac(b * c, a);
      sums.push({
        id: `ch4-sum-${num}`,
        chapterId: 'ch4-determinants',
        sumNumber: num,
        marksCategory: '2M',
        marksValue: 2,
        topicTag: 'Singular Matrix Condition',
        question: `Find the value of $k$ for which the matrix $A = \\begin{pmatrix} ${a} & ${b} \\\\ ${c} & k \\end{pmatrix}$ is singular.`,
        openingHint: 'A square matrix is singular if and only if its determinant $|A| = 0$.',
        solutionSteps: [
          `Set $|A| = 0 \\implies ${a}k - (${b})(${c}) = 0$. [+1 Mark]`,
          `Solve: $${a}k = ${b * c} \\implies k = ${kAns}$. [+1 Mark]`,
        ],
        finalAnswer: `$k = ${kAns}$`,
      });
    } else if (type === 2) {
      // 2M: Area of Triangle using Determinant
      const x1 = 1 + (Math.floor(i / 5) % 4);
      const y1 = 0;
      const x2 = x1 + 3 + (Math.floor(i / 5) % 3);
      const y2 = 0;
      const x3 = x1 + 1;
      const y3 = 2 + (Math.floor(i / 5) % 5);
      const detVal = (x2 - x1) * y3;
      const area = fmtFrac(detVal, 2);
      sums.push({
        id: `ch4-sum-${num}`,
        chapterId: 'ch4-determinants',
        sumNumber: num,
        marksCategory: '2M',
        marksValue: 2,
        topicTag: 'Area of Triangle',
        question: `Using determinants, find the area of the triangle with vertices $(${x1}, ${y1})$, $(${x2}, ${y2})$, and $(${x3}, ${y3})$.`,
        openingHint: 'Use $\\Delta = \\frac{1}{2}\\left|\\begin{vmatrix}x_1&y_1&1\\\\x_2&y_2&1\\\\x_3&y_3&1\\end{vmatrix}\\right|$ and expand along the column with zeros!',
        solutionSteps: [
          `$\\Delta = \\frac{1}{2}\\left|\\begin{vmatrix} ${x1} & ${y1} & 1 \\\\ ${x2} & ${y2} & 1 \\\\ ${x3} & ${y3} & 1 \\end{vmatrix}\\right|$. [+1 Mark]`,
          `Expanding along Column 2: $\\Delta = \\frac{1}{2}|-${y3}(${x1} - ${x2})| = \\frac{1}{2}(${detVal}) = ${area}$ sq. units. [+1 Mark]`,
        ],
        finalAnswer: `$${area}$ sq. units`,
      });
    } else if (type === 3) {
      // 3M: Inverse of 2x2 matrix & verify A · adj(A) = |A|I
      const a = 2 + (Math.floor(i / 5) % 5);
      const b = 1 + (Math.floor(i / 5) % 3);
      const c = 1;
      const d = 2 + ((Math.floor(i / 5) + 2) % 4);
      const det = a * d - b * c;
      sums.push({
        id: `ch4-sum-${num}`,
        chapterId: 'ch4-determinants',
        sumNumber: num,
        marksCategory: '3M',
        marksValue: 3,
        topicTag: 'Adjoint & Inverse',
        question: `Find $A^{-1}$ for $A = \\begin{pmatrix} ${a} & ${b} \\\\ ${c} & ${d} \\end{pmatrix}$ and verify that $A\\cdot A^{-1} = I$.`,
        openingHint: 'For a $2\\times 2$ matrix, swap the main diagonal ($a \\leftrightarrow d$) and negate the off-diagonal ($-b, -c$) to get $\\operatorname{adj}(A)$ instantly!',
        solutionSteps: [
          `Compute $|A| = (${a})(${d}) - (${b})(${c}) = ${det} \\neq 0 \\implies A^{-1}$ exists. [+1 Mark]`,
          `$\\operatorname{adj}(A) = \\begin{pmatrix} ${d} & ${-b} \\\\ ${-c} & ${a} \\end{pmatrix} \\implies A^{-1} = \\frac{1}{${det}}\\begin{pmatrix} ${d} & ${-b} \\\\ ${-c} & ${a} \\end{pmatrix}$. [+1 Mark]`,
          `Verify: $A\\cdot A^{-1} = \\frac{1}{${det}}\\begin{pmatrix} ${det} & 0 \\\\ 0 & ${det} \\end{pmatrix} = I$. [+1 Mark]`,
        ],
        finalAnswer: `$A^{-1} = \\frac{1}{${det}}\\begin{pmatrix} ${d} & ${-b} \\\\ ${-c} & ${a} \\end{pmatrix}$`,
      });
    } else {
      // 4M/5M: Full 3x3 Matrix Method AX = B with exact integer solutions!
      const idx = Math.floor(i / 5);
      const { A, det } = baseMats[idx % baseMats.length];
      const xSol = 1 + (idx % 3);
      const ySol = -1 + ((idx + 1) % 4);
      const zSol = 1 + ((idx + 2) % 3);
      const rhs = A.map((row) => row[0] * xSol + row[1] * ySol + row[2] * zSol);
      const eq = (row: number[], r: number) =>
        `${signedTerm(row[0], 'x', true)}${signedTerm(row[1], 'y')}${signedTerm(row[2], 'z')} = ${r}`;

      sums.push({
        id: `ch4-sum-${num}`,
        chapterId: 'ch4-determinants',
        sumNumber: num,
        marksCategory: '4M/5M',
        marksValue: 5,
        topicTag: '5M Matrix Method AX = B',
        question: `Solve the system of linear equations using the matrix method: $${eq(A[0], rhs[0])}$, $${eq(A[1], rhs[1])}$, $${eq(A[2], rhs[2])}$.`,
        openingHint: 'Write $AX = B$, compute $|A| \\neq 0$, find all 9 cofactors with checkerboard signs, transpose to $\\operatorname{adj}(A)$, and compute $X = A^{-1}B$.',
        solutionSteps: [
          `Write $A = \\begin{pmatrix} ${A[0].join(' & ')} \\\\ ${A[1].join(' & ')} \\\\ ${A[2].join(' & ')} \\end{pmatrix}$, $X = \\begin{pmatrix} x \\\\ y \\\\ z \\end{pmatrix}$, $B = \\begin{pmatrix} ${rhs[0]} \\\\ ${rhs[1]} \\\\ ${rhs[2]} \\end{pmatrix}$. [+0.5 Mark]`,
          `Compute determinant: $|A| = ${det} \\neq 0 \\implies A^{-1}$ exists and system has a unique solution. [+1 Mark]`,
          `Compute all 9 cofactors $C_{ij}$ and transpose to obtain $\\operatorname{adj}(A) = C^T$. [+2 Marks]`,
          `Multiply $X = \\frac{1}{${det}}\\operatorname{adj}(A) B = \\begin{pmatrix} ${xSol} \\\\ ${ySol} \\\\ ${zSol} \\end{pmatrix}$. Quick check in Eq. 1: $${A[0][0]}(${xSol}) + (${A[0][1]})(${ySol}) + (${A[0][2]})(${zSol}) = ${rhs[0]}$. [+1.5 Marks]`,
        ],
        finalAnswer: `$x = ${xSol}, \\; y = ${ySol}, \\; z = ${zSol}$`,
      });
    }
  }
  return sums;
}

/* ============================================================================
   CH 5: CONTINUITY & DIFFERENTIABILITY (80 Verified Sums)
   ============================================================================ */
export function generateCh5Sums(count: number): PracticeSum[] {
  const sums: PracticeSum[] = [];
  for (let i = 0; i < count; i++) {
    const num = i + 1;
    const type = i % 5;

    if (type === 0) {
      // 1M MCQ: Continuity unknown k in piecewise polynomial
      const a = 1 + (Math.floor(i / 5) % 4);
      const m = 2 + (Math.floor(i / 5) % 5);
      const c = 1 + (i % 6);
      // f(x) = kx + 1 (x <= a), mx + c (x > a) => ka + 1 = ma + c => k = (ma + c - 1)/a
      const kNum = m * a + c - 1;
      const ans = `$${fmtFrac(kNum, a)}$`;
      const mcq = makeMcqOptions(
        ans,
        [`$${fmtFrac(kNum + 1, a)}$`, `$${fmtFrac(m * a - c, a)}$`, `$${m}$`],
        i
      );
      sums.push({
        id: `ch5-sum-${num}`,
        chapterId: 'ch5-continuity',
        sumNumber: num,
        marksCategory: '1M MCQ',
        marksValue: 1,
        topicTag: 'Continuity at a Point',
        question: `Find $k$ if $f(x) = \\begin{cases} kx + 1, & x \\le ${a} \\\\ ${m}x + ${c}, & x > ${a} \\end{cases}$ is continuous at $x = ${a}$.`,
        ...mcq,
        openingHint: `Set $\\text{LHL} = \\text{RHL} = f(${a})$ at $x = ${a}$ and solve the linear equation for $k$.`,
        solutionSteps: [
          `$\\text{LHL} = f(${a}) = ${a}k + 1$, and $\\text{RHL} = ${m}(${a}) + ${c} = ${m * a + c}$.`,
          `For continuity: $${a}k + 1 = ${m * a + c} \\implies ${a}k = ${kNum} \\implies k = ${fmtFrac(kNum, a)}$.`,
        ],
        finalAnswer: `$k = ${fmtFrac(kNum, a)}$`,
      });
    } else if (type === 1) {
      // 2M: Chain rule & trig/exp differentiation
      const a = 2 + (Math.floor(i / 5) % 6);
      const b = 1 + (Math.floor(i / 5) % 4);
      sums.push({
        id: `ch5-sum-${num}`,
        chapterId: 'ch5-continuity',
        sumNumber: num,
        marksCategory: '2M',
        marksValue: 2,
        topicTag: 'Chain & Product Rule',
        question: `Find $\\frac{dy}{dx}$ if $y = e^{${a}x} \\sin(${b === 1 ? '' : b}x)$.`,
        openingHint: 'Apply Product Rule $(uv)\' = u\'v + uv\'$ and remember the inner chain factor on both $e^{ax}$ and $\\sin(bx)$.',
        solutionSteps: [
          `$\\frac{dy}{dx} = \\frac{d}{dx}(e^{${a}x})\\sin(${b === 1 ? '' : b}x) + e^{${a}x}\\frac{d}{dx}(\\sin ${b === 1 ? '' : b}x)$. [+1 Mark]`,
          `$\\frac{dy}{dx} = e^{${a}x}\\left[${a}\\sin(${b === 1 ? '' : b}x) + ${b === 1 ? '' : b}\\cos(${b === 1 ? '' : b}x)\\right]$. [+1 Mark]`,
        ],
        finalAnswer: `$e^{${a}x}[${a}\\sin(${b === 1 ? '' : b}x) + ${b === 1 ? '' : b}\\cos(${b === 1 ? '' : b}x)]$`,
      });
    } else if (type === 2) {
      // 3M: Implicit Differentiation
      const a = 2 + (Math.floor(i / 5) % 5);
      const b = 3 + (Math.floor(i / 5) % 4);
      const c = 1 + (Math.floor(i / 5) % 6);
      sums.push({
        id: `ch5-sum-${num}`,
        chapterId: 'ch5-continuity',
        sumNumber: num,
        marksCategory: '3M',
        marksValue: 3,
        topicTag: 'Implicit Differentiation',
        question: `Find $\\frac{dy}{dx}$ if $${a}x^2 + ${b}xy + ${c === 1 ? '' : c}y^2 = 10$.`,
        openingHint: 'Differentiate term by term with respect to $x$, apply Product Rule on $xy$, and group all $\\frac{dy}{dx}$ terms on LHS.',
        solutionSteps: [
          `Differentiating w.r.t. $x$: $${2 * a}x + ${b}\\left(y + x\\frac{dy}{dx}\\right) + ${2 * c}y\\frac{dy}{dx} = 0$. [+1.5 Marks]`,
          `Group $\\frac{dy}{dx}$: $(${b}x + ${2 * c}y)\\frac{dy}{dx} = -(${2 * a}x + ${b}y)$.`,
          `$\\frac{dy}{dx} = -\\frac{${2 * a}x + ${b}y}{${b}x + ${2 * c}y}$. [+1.5 Marks]`,
        ],
        finalAnswer: `$-\\frac{${2 * a}x + ${b}y}{${b}x + ${2 * c}y}$`,
      });
    } else if (type === 3) {
      // 3M: Parametric Differentiation (including d²y/dx² trap!)
      const a = 2 + (Math.floor(i / 5) % 6);
      sums.push({
        id: `ch5-sum-${num}`,
        chapterId: 'ch5-continuity',
        sumNumber: num,
        marksCategory: '3M',
        marksValue: 3,
        topicTag: 'Parametric Second Derivative',
        question: `If $x = ${a}t^2$ and $y = ${2 * a}t$, find $\\frac{dy}{dx}$ and $\\frac{d^2y}{dx^2}$ at $t = 1$.`,
        openingHint: 'Compute $\\frac{dy}{dx} = \\frac{dy/dt}{dx/dt}$, then for $\\frac{d^2y}{dx^2}$ NEVER forget to multiply by $\\frac{dt}{dx} = \\frac{1}{dx/dt}$!',
        solutionSteps: [
          `$\\frac{dx}{dt} = ${2 * a}t$ and $\\frac{dy}{dt} = ${2 * a} \\implies \\frac{dy}{dx} = \\frac{1}{t}$. [+1 Mark]`,
          `$\\frac{d^2y}{dx^2} = \\frac{d}{dt}\\left(\\frac{1}{t}\\right)\\cdot\\frac{1}{dx/dt} = \\left(-\\frac{1}{t^2}\\right)\\cdot\\frac{1}{${2 * a}t} = -\\frac{1}{${2 * a}t^3}$. [+1.5 Marks]`,
          `At $t = 1$: $\\frac{dy}{dx} = 1$ and $\\frac{d^2y}{dx^2} = -\\frac{1}{${2 * a}}$. [+0.5 Mark]`,
        ],
        finalAnswer: `$\\frac{dy}{dx}\\Big|_{t=1} = 1, \\quad \\frac{d^2y}{dx^2}\\Big|_{t=1} = -\\frac{1}{${2 * a}}$`,
      });
    } else {
      // 4M/5M: Second-order Prove-That or Log Differentiation
      const m = 2 + (Math.floor(i / 5) % 5);
      const A = 3 + (Math.floor(i / 5) % 4);
      const B = 2 + ((Math.floor(i / 5) + 1) % 4);
      sums.push({
        id: `ch5-sum-${num}`,
        chapterId: 'ch5-continuity',
        sumNumber: num,
        marksCategory: '4M/5M',
        marksValue: 5,
        topicTag: 'Second-Order Derivative Proof',
        question: `If $y = ${A}\\cos(${m}x) + ${B}\\sin(${m}x)$, prove that $\\frac{d^2y}{dx^2} + ${m * m}y = 0$.`,
        openingHint: 'Differentiate twice cleanly via chain rule — notice the minus signs pull out $-m^2$ times the original $y$!',
        solutionSteps: [
          `First derivative: $\\frac{dy}{dx} = -${A * m}\\sin(${m}x) + ${B * m}\\cos(${m}x)$. [+2 Marks]`,
          `Second derivative: $\\frac{d^2y}{dx^2} = -${A * m * m}\\cos(${m}x) - ${B * m * m}\\sin(${m}x) = -${m * m}[${A}\\cos(${m}x) + ${B}\\sin(${m}x)] = -${m * m}y$. [+2 Marks]`,
          `Transpose to LHS: $\\frac{d^2y}{dx^2} + ${m * m}y = 0$. Hence Proved. [+1 Mark]`,
        ],
        finalAnswer: `$\\frac{d^2y}{dx^2} + ${m * m}y = 0$ (Proved)`,
      });
    }
  }
  return sums;
}

/* ============================================================================
   CH 6: APPLICATION OF DERIVATIVES (80 Verified Sums — NO Tangents/Normals!)
   ============================================================================ */
export function generateCh6Sums(count: number): PracticeSum[] {
  const sums: PracticeSum[] = [];
  for (let i = 0; i < count; i++) {
    const num = i + 1;
    const type = i % 5;

    if (type === 0) {
      // 1M MCQ: Rate of change of circle area / sphere volume
      const r = 2 + (Math.floor(i / 5) % 8);
      const drdt = 1 + (i % 4);
      const ans = `$${2 * r * drdt}\\pi$ cm²/s`;
      const mcq = makeMcqOptions(
        ans,
        [`$${r * drdt}\\pi$ cm²/s`, `$${r * r * drdt}\\pi$ cm²/s`, `$${4 * r * drdt}\\pi$ cm²/s`],
        i
      );
      sums.push({
        id: `ch6-sum-${num}`,
        chapterId: 'ch6-aod',
        sumNumber: num,
        marksCategory: '1M MCQ',
        marksValue: 1,
        topicTag: 'Rate of Change',
        question: `The radius of a circle is increasing uniformly at the rate of $${drdt}\\text{ cm/s}$. Find the rate at which its area is increasing when radius $r = ${r}\\text{ cm}$.`,
        ...mcq,
        openingHint: 'Differentiate $A = \\pi r^2$ with respect to time $t$: $\\frac{dA}{dt} = 2\\pi r \\frac{dr}{dt}$.',
        solutionSteps: [
          `Given $\\frac{dr}{dt} = ${drdt}$ cm/s and $A = \\pi r^2$.`,
          `$\\frac{dA}{dt} = 2\\pi r\\frac{dr}{dt} = 2\\pi(${r})(${drdt}) = ${2 * r * drdt}\\pi\\text{ cm}^2/\\text{s}$.`,
        ],
        finalAnswer: ans,
      });
    } else if (type === 1) {
      // 2M: Strictly Increasing / Decreasing quadratic
      const a = 1 + (Math.floor(i / 5) % 4);
      const crit = 1 + (Math.floor(i / 5) % 6);
      const b = -2 * a * crit;
      const c = 3 + (i % 5);
      sums.push({
        id: `ch6-sum-${num}`,
        chapterId: 'ch6-aod',
        sumNumber: num,
        marksCategory: '2M',
        marksValue: 2,
        topicTag: 'Increasing / Decreasing Intervals',
        question: `Find the intervals in which $f(x) = ${a === 1 ? '' : a}x^2 ${b}x + ${c}$ is (a) strictly increasing, and (b) strictly decreasing.`,
        openingHint: 'Find $f\'(x)$ and solve $f\'(x) = 0$ to split $(-\\infty, \\infty)$ into two clean intervals.',
        solutionSteps: [
          `$f'(x) = ${2 * a}x ${b} = ${2 * a}(x - ${crit}) = 0 \\implies x = ${crit}$. [+1 Mark]`,
          `For $x > ${crit}$, $f'(x) > 0 \\implies$ Strictly increasing on $(${crit}, \\infty)$.`,
          `For $x < ${crit}$, $f'(x) < 0 \\implies$ Strictly decreasing on $(-\\infty, ${crit})$. [+1 Mark]`,
        ],
        finalAnswer: `Increasing: $(${crit}, \\infty)$; Decreasing: $(-\\infty, ${crit})$`,
      });
    } else if (type === 2) {
      // 3M: Cubic Increasing / Decreasing with exact integer roots r1 < r2
      const r1 = -2 + (Math.floor(i / 5) % 3); // -2, -1, 0
      const r2 = r1 + 2 + (Math.floor(i / 5) % 3); // guarantees r2 > r1
      // f'(x) = 6(x - r1)(x - r2) = 6x^2 - 6(r1+r2)x + 6 r1 r2
      // f(x) = 2x^3 - 3(r1+r2)x^2 + 6 r1 r2 x + 5
      const c2 = -3 * (r1 + r2);
      const c1 = 6 * r1 * r2;
      sums.push({
        id: `ch6-sum-${num}`,
        chapterId: 'ch6-aod',
        sumNumber: num,
        marksCategory: '3M',
        marksValue: 3,
        topicTag: 'Cubic Sign Chart Analysis',
        question: `Find the intervals where $f(x) = 2x^3${signedTerm(c2, 'x^2')}${signedTerm(c1, 'x')} + 5$ is strictly increasing or strictly decreasing.`,
        openingHint: 'Differentiate and factor out $6$ so $f\'(x) = 6(x - r_1)(x - r_2)$ splits $\\mathbb{R}$ cleanly.',
        solutionSteps: [
          `$f'(x) = 6x^2${signedTerm(2 * c2, 'x')}${signedTerm(c1, '')} = 6(x ${r1 < 0 ? `+ ${-r1}` : `- ${r1}`})(x - ${r2})$. [+1 Mark]`,
          `Critical points: $x = ${r1}$ and $x = ${r2}$.`,
          `Sign chart: $f'(x) > 0$ on $(-\\infty, ${r1}) \\cup (${r2}, \\infty)$ (Strictly Increasing) and $f'(x) < 0$ on $(${r1}, ${r2})$ (Strictly Decreasing). [+2 Marks]`,
        ],
        finalAnswer: `Inc: $(-\\infty, ${r1}) \\cup (${r2}, \\infty)$; Dec: $(${r1}, ${r2})$`,
      });
    } else if (type === 3) {
      // 3M: Local Minimum of x + a²/x (x > 0)
      const a = 2 + (Math.floor(i / 5) % 8);
      sums.push({
        id: `ch6-sum-${num}`,
        chapterId: 'ch6-aod',
        sumNumber: num,
        marksCategory: '3M',
        marksValue: 3,
        topicTag: 'Second Derivative Test',
        question: `Find the local minimum value of $f(x) = x + \\frac{${a * a}}{x}$ for $x > 0$ using the Second Derivative Test.`,
        openingHint: 'Solve $f\'(x) = 1 - \\frac{a^2}{x^2} = 0$ for $x > 0$, then verify $f\'\'(x) = \\frac{2a^2}{x^3} > 0$.',
        solutionSteps: [
          `$f'(x) = 1 - \\frac{${a * a}}{x^2} = 0 \\implies x^2 = ${a * a} \\implies x = ${a}$ (since $x > 0$). [+1 Mark]`,
          `$f''(x) = \\frac{${2 * a * a}}{x^3}$. At $x = ${a}$, $f''(${a}) = \\frac{2}{${a}} > 0 \\implies$ Local Minimum! [+1 Mark]`,
          `Minimum value: $f(${a}) = ${a} + \\frac{${a * a}}{${a}} = ${2 * a}$. [+1 Mark]`,
        ],
        finalAnswer: `Local Minimum $= ${2 * a}$ at $x = ${a}$`,
      });
    } else {
      // 4M/5M: Classic Perimeter-Fixed Rectangle Max Area / Case Study Optimization
      const P = 20 + (Math.floor(i / 5) % 10) * 4; // 20, 24, ..., 56 (divisible by 4!)
      const side = P / 4;
      const maxArea = side * side;
      sums.push({
        id: `ch6-sum-${num}`,
        chapterId: 'ch6-aod',
        sumNumber: num,
        marksCategory: '4M/5M',
        marksValue: 5,
        topicTag: '5M Maxima / Minima Case Study',
        question: `A rectangular park is to be fenced with a fixed perimeter of $${P}\\text{ m}$. Using derivatives, find the dimensions that maximize its area and compute the maximum area.`,
        openingHint: `Write constraint $2(x + y) = ${P} \\implies y = ${P / 2} - x$, express Area $A(x) = x(${P / 2} - x)$, solve $A'(x)=0$, and prove $A''(x) < 0$!`,
        solutionSteps: [
          `Constraint: $2(x + y) = ${P} \\implies y = ${P / 2} - x$. [+1 Mark]`,
          `Target Area in one variable: $A(x) = x(${P / 2} - x) = ${P / 2}x - x^2$. [+1 Mark]`,
          `$A'(x) = ${P / 2} - 2x = 0 \\implies x = ${side}\\text{ m}$, so $y = ${P / 2} - ${side} = ${side}\\text{ m}$ (a square!). [+1.5 Marks]`,
          `$A''(x) = -2 < 0 \\implies$ Area is Maximum. Maximum Area $= ${side} \\times ${side} = ${maxArea}\\text{ m}^2$. [+1.5 Marks]`,
        ],
        finalAnswer: `Dimensions $${side}\\text{ m} \\times ${side}\\text{ m}$; Max Area $= ${maxArea}\\text{ m}^2$`,
      });
    }
  }
  return sums;
}
