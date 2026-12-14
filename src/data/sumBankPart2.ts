import { PracticeSum } from '../types';
import { fmtFrac, signedTerm } from './sumBankPart1';

function makeMcqOptions(correct: string, distractors: string[], seed: number): { options: string[]; correctIndex: number } {
  const unique: string[] = [correct];
  for (const d of distractors) {
    if (!unique.includes(d)) unique.push(d);
    if (unique.length === 4) break;
  }
  while (unique.length < 4) {
    unique.push(`$${unique.length + 5}$`);
  }
  const shift = seed % 4;
  const rotated = unique.map((_, i) => unique[(i + 4 - shift) % 4]);
  return { options: rotated, correctIndex: shift };
}

/* ============================================================================
   CH 7: INTEGRALS (80 Verified Sums — NO Limit of Sum!)
   ============================================================================ */
export function generateCh7Sums(count: number): PracticeSum[] {
  const sums: PracticeSum[] = [];
  for (let i = 0; i < count; i++) {
    const num = i + 1;
    const type = i % 5;

    if (type === 0) {
      // 1M MCQ: e^x [f(x) + f'(x)] or Odd definite integral
      const idx = Math.floor(i / 5);
      const isOdd = idx % 2 === 1;
      if (isOdd) {
        const p = 3 + (idx % 5) * 2; // odd power 3, 5, 7, 9, 11
        const a = 1 + (idx % 4);
        const mcq = makeMcqOptions('$0$', [`$${2 * a}$`, `$${fmtFrac(2, p + 1)}$`, `$${a * a}$`], i);
        sums.push({
          id: `ch7-sum-${num}`,
          chapterId: 'ch7-integrals',
          sumNumber: num,
          marksCategory: '1M MCQ',
          marksValue: 1,
          topicTag: 'Odd Function Property',
          question: `Evaluate $\\int_{-${a}}^{${a}} x^{${p}} \\cos x\\,dx$.`,
          ...mcq,
          openingHint: 'Symmetric limits $[-a, a]$! Always test $f(-x)$ first before integrating.',
          solutionSteps: [
            `Let $f(x) = x^{${p}}\\cos x$. Then $f(-x) = (-x)^{${p}}\\cos(-x) = -x^{${p}}\\cos x = -f(x)$ (Odd function).`,
            `By property $\\int_{-a}^{a} f(x)\\,dx = 0$ for odd $f$, the integral is $0$.`,
          ],
          finalAnswer: '$0$',
        });
      } else {
        const k = 1 + (idx % 6);
        const ans = `$\\frac{e^x}{x^{${k}}} + C$`;
        const mcq = makeMcqOptions(
          ans,
          [`$-\\frac{e^x}{x^{${k}}} + C$`, `$\\frac{${k}e^x}{x^{${k + 1}}} + C$`, `$e^x x^{${k}} + C$`],
          i
        );
        sums.push({
          id: `ch7-sum-${num}`,
          chapterId: 'ch7-integrals',
          sumNumber: num,
          marksCategory: '1M MCQ',
          marksValue: 1,
          topicTag: 'eˣ[f(x) + f\'(x)] Pattern',
          question: `Evaluate $\\int e^x\\left(\\frac{1}{x^{${k}}} - \\frac{${k}}{x^{${k + 1}}}\\right)dx$.`,
          ...mcq,
          openingHint: `Spot $\\int e^x[f(x) + f'(x)]\\,dx = e^x f(x) + C$ with $f(x) = x^{-${k}}$.`,
          solutionSteps: [
            `Take $f(x) = \\frac{1}{x^{${k}}} \\implies f'(x) = -\\frac{${k}}{x^{${k + 1}}}$.`,
            `Applying $\\int e^x[f(x)+f'(x)]\\,dx = e^x f(x) + C$ yields $\\frac{e^x}{x^{${k}}} + C$.`,
          ],
          finalAnswer: ans,
        });
      }
    } else if (type === 1) {
      // 2M: Special 9 Forms (1/(x² + a²) or 1/√(a² - x²))
      const a = 2 + (Math.floor(i / 5) % 8);
      const useSqrt = Math.floor(i / 5) % 2 === 1;
      if (useSqrt) {
        sums.push({
          id: `ch7-sum-${num}`,
          chapterId: 'ch7-integrals',
          sumNumber: num,
          marksCategory: '2M',
          marksValue: 2,
          topicTag: 'Special Form Integral',
          question: `Evaluate $\\int_0^{${a}} \\frac{dx}{\\sqrt{${a * a} - x^2}}$.`,
          openingHint: `Recall $\\int \\frac{dx}{\\sqrt{a^2 - x^2}} = \\sin^{-1}\\left(\\frac{x}{a}\\right)$ with $a = ${a}$.`,
          solutionSteps: [
            `Antiderivative: $\\left[\\sin^{-1}\\left(\\frac{x}{${a}}\\right)\\right]_0^{${a}}$. [+1 Mark]`,
            `Substitute limits: $\\sin^{-1}(1) - \\sin^{-1}(0) = \\frac{\\pi}{2} - 0 = \\frac{\\pi}{2}$. [+1 Mark]`,
          ],
          finalAnswer: `$\\frac{\\pi}{2}$`,
        });
      } else {
        sums.push({
          id: `ch7-sum-${num}`,
          chapterId: 'ch7-integrals',
          sumNumber: num,
          marksCategory: '2M',
          marksValue: 2,
          topicTag: 'Special Form Definite Integral',
          question: `Evaluate $\\int_0^{${a}} \\frac{dx}{x^2 + ${a * a}}$.`,
          openingHint: `Recall $\\int \\frac{dx}{x^2 + a^2} = \\frac{1}{a}\\tan^{-1}\\left(\\frac{x}{a}\\right)$ with $a = ${a}$.`,
          solutionSteps: [
            `Antiderivative: $\\frac{1}{${a}}\\left[\\tan^{-1}\\left(\\frac{x}{${a}}\\right)\\right]_0^{${a}}$. [+1 Mark]`,
            `Substitute limits: $\\frac{1}{${a}}(\\tan^{-1}(1) - 0) = \\frac{\\pi}{${4 * a}}$. [+1 Mark]`,
          ],
          finalAnswer: `$\\frac{\\pi}{${4 * a}}$`,
        });
      }
    } else if (type === 2) {
      // 3M: Integration by Parts (ILATE): ∫ x e^(ax) dx
      const a = 2 + (Math.floor(i / 5) % 6);
      sums.push({
        id: `ch7-sum-${num}`,
        chapterId: 'ch7-integrals',
        sumNumber: num,
        marksCategory: '3M',
        marksValue: 3,
        topicTag: 'Integration by Parts (ILATE)',
        question: `Evaluate $\\int x e^{${a}x}\\,dx$ using Integration by Parts.`,
        openingHint: 'By ILATE, Algebraic ($u = x$) comes before Exponential ($v = e^{ax}$).',
        solutionSteps: [
          `Choose $u = x$ and $v = e^{${a}x}$. Apply $\\int uv\\,dx = u\\int v\\,dx - \\int(u'\\int v\\,dx)\\,dx$. [+1 Mark]`,
          `$I = x\\cdot\\frac{e^{${a}x}}{${a}} - \\int 1\\cdot\\frac{e^{${a}x}}{${a}}\\,dx$. [+1 Mark]`,
          `$I = \\frac{x e^{${a}x}}{${a}} - \\frac{e^{${a}x}}{${a * a}} + C = \\frac{e^{${a}x}}{${a * a}}(${a}x - 1) + C$. [+1 Mark]`,
        ],
        finalAnswer: `$\\frac{e^{${a}x}}{${a * a}}(${a}x - 1) + C$`,
      });
    } else if (type === 3) {
      // 3M: Partial Fractions with clean integer A, B!
      const r1 = 1 + (Math.floor(i / 5) % 4);
      const r2 = r1 + 1 + (Math.floor(i / 5) % 3);
      const A = 1 + (Math.floor(i / 5) % 4);
      const B = 2 + ((Math.floor(i / 5) + 1) % 3);
      // A/(x-r1) + B/(x-r2) = ((A+B)x - (A*r2 + B*r1)) / ((x-r1)(x-r2))
      const p = A + B;
      const q = -(A * r2 + B * r1);
      sums.push({
        id: `ch7-sum-${num}`,
        chapterId: 'ch7-integrals',
        sumNumber: num,
        marksCategory: '3M',
        marksValue: 3,
        topicTag: 'Partial Fractions',
        question: `Evaluate $\\int \\frac{${p}x ${q}}{(x - ${r1})(x - ${r2})}\\,dx$.`,
        openingHint: `Split as $\\frac{A}{x - ${r1}} + \\frac{B}{x - ${r2}}$ and plug $x = ${r1}$ and $x = ${r2}$ to read $A, B$ in 5 seconds!`,
        solutionSteps: [
          `Write $\\frac{${p}x ${q}}{(x-${r1})(x-${r2})} = \\frac{A}{x-${r1}} + \\frac{B}{x-${r2}} \\implies ${p}x ${q} = A(x-${r2}) + B(x-${r1})$. [+1 Mark]`,
          `Put $x = ${r1} \\implies A = ${A}$. Put $x = ${r2} \\implies B = ${B}$. [+1 Mark]`,
          `Integrate: $${A}\\ln|x - ${r1}| + ${B}\\ln|x - ${r2}| + C$. [+1 Mark]`,
        ],
        finalAnswer: `$${A}\\ln|x - ${r1}| + ${B}\\ln|x - ${r2}| + C$`,
      });
    } else {
      // 4M/5M: King's Property Definite Integral
      const n = 2 + (Math.floor(i / 5) % 7);
      const a = 1 + (Math.floor(i / 5) % 4);
      const b = a + 2 + (Math.floor(i / 5) % 5);
      const useTrig = Math.floor(i / 5) % 2 === 0;
      if (useTrig) {
        sums.push({
          id: `ch7-sum-${num}`,
          chapterId: 'ch7-integrals',
          sumNumber: num,
          marksCategory: '4M/5M',
          marksValue: 5,
          topicTag: '5M King’s Property Definite Integral',
          question: `Using properties of definite integrals, evaluate $I = \\int_0^{\\pi/2} \\frac{\\sin^{${n}} x}{\\sin^{${n}} x + \\cos^{${n}} x}\\,dx$.`,
          openingHint: 'Name it $I$, state King’s property $\\int_0^a f(x)dx = \\int_0^a f(a-x)dx$, substitute $x \\to \\frac{\\pi}{2} - x$, and add $I + I = 2I$!',
          solutionSteps: [
            `Let $I = \\int_0^{\\pi/2} \\frac{\\sin^{${n}} x}{\\sin^{${n}} x + \\cos^{${n}} x}\\,dx \\quad \\cdots (1)$. [+0.5 Mark]`,
            `Applying $\\int_0^a f(x)\\,dx = \\int_0^a f(a-x)\\,dx$: $I = \\int_0^{\\pi/2} \\frac{\\cos^{${n}} x}{\\cos^{${n}} x + \\sin^{${n}} x}\\,dx \\quad \\cdots (2)$. [+2 Marks]`,
            `Adding (1) + (2): $2I = \\int_0^{\\pi/2} 1\\,dx = \\frac{\\pi}{2}$. [+1.5 Marks]`,
            `Divide by $2$: $I = \\frac{\\pi}{4}$. [+1 Mark]`,
          ],
          finalAnswer: `$\\frac{\\pi}{4}$`,
        });
      } else {
        const halfDiff = fmtFrac(b - a, 2);
        sums.push({
          id: `ch7-sum-${num}`,
          chapterId: 'ch7-integrals',
          sumNumber: num,
          marksCategory: '4M/5M',
          marksValue: 5,
          topicTag: '5M King’s Property [a, b]',
          question: `Evaluate $I = \\int_{${a}}^{${b}} \\frac{\\sqrt{x}}{\\sqrt{x} + \\sqrt{${a + b} - x}}\\,dx$.`,
          openingHint: `Apply $\\int_a^b f(x)dx = \\int_a^b f(a + b - x)dx$ with $a + b = ${a + b}$, then add both equations!`,
          solutionSteps: [
            `Let $I$ be Eq. (1). Replace $x$ by $(${a} + ${b} - x) = (${a + b} - x)$: $I = \\int_{${a}}^{${b}} \\frac{\\sqrt{${a + b}-x}}{\\sqrt{${a + b}-x} + \\sqrt{x}}\\,dx \\quad \\cdots (2)$. [+2 Marks]`,
            `Adding (1) + (2): $2I = \\int_{${a}}^{${b}} 1\\,dx = [x]_{${a}}^{${b}} = ${b - a}$. [+2 Marks]`,
            `Hence $I = ${halfDiff}$. [+1 Mark]`,
          ],
          finalAnswer: `$${halfDiff}$`,
        });
      }
    }
  }
  return sums;
}

/* ============================================================================
   CH 8: APPLICATION OF INTEGRALS (80 Verified Sums — Single Curves Only!)
   ============================================================================ */
export function generateCh8Sums(count: number): PracticeSum[] {
  const sums: PracticeSum[] = [];
  for (let i = 0; i < count; i++) {
    const num = i + 1;
    const type = i % 5;

    if (type === 0) {
      // 1M MCQ: Area of circle / ellipse sanity-check or line under x-axis
      const r = 2 + (Math.floor(i / 5) % 8);
      const ans = `$${r * r}\\pi$ sq. units`;
      const mcq = makeMcqOptions(
        ans,
        [`$${2 * r}\\pi$ sq. units`, `$${fmtFrac(r * r, 4)}\\pi$ sq. units`, `$${r * r}$ sq. units`],
        i
      );
      sums.push({
        id: `ch8-sum-${num}`,
        chapterId: 'ch8-aoi',
        sumNumber: num,
        marksCategory: '1M MCQ',
        marksValue: 1,
        topicTag: 'Circle Region Area',
        question: `Using integration, the area of the entire region bounded by the circle $x^2 + y^2 = ${r * r}$ is:`,
        ...mcq,
        openingHint: `Radius $r = \\sqrt{${r * r}} = ${r}$, and total area $= 4\\int_0^{${r}} \\sqrt{${r * r} - x^2}\\,dx = \\pi r^2$.`,
        solutionSteps: [
          `Area $= 4\\int_0^{${r}} \\sqrt{${r}^2 - x^2}\\,dx = 4\\left(\\frac{\\pi\\cdot ${r}^2}{4}\\right) = ${r * r}\\pi$ sq. units.`,
        ],
        finalAnswer: ans,
      });
    } else if (type === 1) {
      // 2M: Area under parabola y = k x^2 from x = 0 to b
      const k = 1 + (Math.floor(i / 5) % 4);
      const b = 2 + (Math.floor(i / 5) % 5);
      const area = fmtFrac(k * b * b * b, 3);
      sums.push({
        id: `ch8-sum-${num}`,
        chapterId: 'ch8-aoi',
        sumNumber: num,
        marksCategory: '2M',
        marksValue: 2,
        topicTag: 'Area Under Parabola',
        question: `Find the area bounded by the curve $y = ${k === 1 ? '' : k}x^2$, the $x$-axis, and the ordinates $x = 0$ and $x = ${b}$.`,
        openingHint: `Since $y \\ge 0$ on $[0, ${b}]$, integrate $\\int_0^{${b}} ${k === 1 ? '' : k}x^2\\,dx$ directly.`,
        solutionSteps: [
          `Area $= \\int_0^{${b}} ${k === 1 ? '' : k}x^2\\,dx = ${k === 1 ? '' : k}\\left[\\frac{x^3}{3}\\right]_0^{${b}}$. [+1 Mark]`,
          `Evaluate: $\\frac{${k * b * b * b}}{3} = ${area}$ sq. units. [+1 Mark]`,
        ],
        finalAnswer: `$${area}$ sq. units`,
      });
    } else if (type === 2) {
      // 3M: Area bounded by y = x (or y = mx) crossing x-axis from -a to b (Modulus Trap!)
      const a = 1 + (Math.floor(i / 5) % 4);
      const b = 2 + (Math.floor(i / 5) % 5);
      const m = 1 + (Math.floor(i / 5) % 3);
      const area = fmtFrac(m * (a * a + b * b), 2);
      sums.push({
        id: `ch8-sum-${num}`,
        chapterId: 'ch8-aoi',
        sumNumber: num,
        marksCategory: '3M',
        marksValue: 3,
        topicTag: 'Sign-Change Area Splitting',
        question: `Find the area bounded by the line $y = ${m === 1 ? '' : m}x$, the $x$-axis, and the vertical lines $x = -${a}$ and $x = ${b}$.`,
        openingHint: 'The line crosses the $x$-axis at $x = 0$! Split the integral into $[-a, 0]$ (take $|\\cdot|$) plus $[0, b]$.',
        solutionSteps: [
          `Split at $x = 0$: $\\text{Area} = \\left|\\int_{-${a}}^{0} ${m === 1 ? '' : m}x\\,dx\\right| + \\int_0^{${b}} ${m === 1 ? '' : m}x\\,dx$. [+1 Mark]`,
          `Left lobe $= \\left|-\\frac{${m * a * a}}{2}\\right| = ${fmtFrac(m * a * a, 2)}$; Right lobe $= ${fmtFrac(m * b * b, 2)}$. [+1 Mark]`,
          `Total Area $= ${fmtFrac(m * a * a, 2)} + ${fmtFrac(m * b * b, 2)} = ${area}$ sq. units. [+1 Mark]`,
        ],
        finalAnswer: `$${area}$ sq. units`,
      });
    } else if (type === 3) {
      // 4M/5M: Full Ellipse Area via Integration
      const a = 2 + (Math.floor(i / 5) % 6);
      const b = 1 + ((Math.floor(i / 5) + 2) % 5);
      const areaNum = a * b;
      sums.push({
        id: `ch8-sum-${num}`,
        chapterId: 'ch8-aoi',
        sumNumber: num,
        marksCategory: '4M/5M',
        marksValue: 5,
        topicTag: '5M Single-Curve Ellipse Area',
        question: `Using integration, find the area of the region bounded by the ellipse $\\frac{x^2}{${a * a}} + \\frac{y^2}{${b * b}} = 1$.`,
        openingHint: `Sketch the 4 symmetric quadrants with intercepts $(\\pm ${a}, 0), (0, \\pm ${b})$ and evaluate $4\\cdot\\frac{${b}}{${a}}\\int_0^{${a}} \\sqrt{${a}^2 - x^2}\\,dx$.`,
        solutionSteps: [
          `Sketch shaded ellipse; in Q1, $y = \\frac{${b}}{${a}}\\sqrt{${a * a} - x^2}$. [+1 Mark]`,
          `By 4-quadrant symmetry: $\\text{Area} = 4\\cdot\\frac{${b}}{${a}}\\int_0^{${a}} \\sqrt{${a}^2 - x^2}\\,dx$. [+1 Mark]`,
          `Apply $\\int\\sqrt{a^2-x^2}dx = \\frac{x}{2}\\sqrt{a^2-x^2} + \\frac{a^2}{2}\\sin^{-1}\\frac{x}{a}$ from $0$ to $${a}$. [+1.5 Marks]`,
          `$\\text{Area} = \\frac{${4 * b}}{${a}}\\left(0 + \\frac{${a * a}}{2}\\cdot\\frac{\\pi}{2}\\right) = ${areaNum}\\pi$ sq. units. (Check: $\\pi ab = ${areaNum}\\pi$!) [+1.5 Marks]`,
        ],
        finalAnswer: `$${areaNum}\\pi$ sq. units`,
      });
    } else {
      // 4M/5M: Parabola y² = 4ax bounded by x = 0 and x = c (first quadrant or full)
      const c = 1 + (Math.floor(i / 5) % 4);
      const xEnd = c * c; // clean square root!
      // y² = 4 x (let coeff = 4*k^2 so sqrt(4k^2 x) = 2k sqrt(x))
      const k = 1 + (Math.floor(i / 5) % 3);
      const fourA = 4 * k * k;
      // Full area (both above and below x-axis) = 2 * ∫_0^(c^2) 2k x^(1/2) dx = 4k * (2/3) * c^3 = (8 k c^3)/3
      const ans = fmtFrac(8 * k * c * c * c, 3);
      sums.push({
        id: `ch8-sum-${num}`,
        chapterId: 'ch8-aoi',
        sumNumber: num,
        marksCategory: '4M/5M',
        marksValue: 5,
        topicTag: '5M Parabola & Vertical Line',
        question: `Using integration, find the total area of the region bounded by the parabola $y^2 = ${fourA}x$ and the line $x = ${xEnd}$.`,
        openingHint: `The parabola is symmetric about the $x$-axis! Use $\\text{Area} = 2\\int_0^{${xEnd}} \\sqrt{${fourA}x}\\,dx$.`,
        solutionSteps: [
          `Sketch the right-opening parabola $y^2 = ${fourA}x$ cut by $x = ${xEnd}$. In Q1, $y = ${2 * k}\\sqrt{x}$. [+1 Mark]`,
          `By symmetry about the $x$-axis: $\\text{Area} = 2\\int_0^{${xEnd}} ${2 * k}x^{1/2}\\,dx = ${4 * k}\\left[\\frac{2}{3}x^{3/2}\\right]_0^{${xEnd}}$. [+2 Marks]`,
          `Since $(${xEnd})^{3/2} = ${c}^3 = ${c * c * c}$, $\\text{Area} = \\frac{${8 * k}}{3}(${c * c * c}) = ${ans}$ sq. units. [+2 Marks]`,
        ],
        finalAnswer: `$${ans}$ sq. units`,
      });
    }
  }
  return sums;
}

/* ============================================================================
   CH 9: DIFFERENTIAL EQUATIONS (80 Verified Sums — NO Formation of DE!)
   ============================================================================ */
export function generateCh9Sums(count: number): PracticeSum[] {
  const sums: PracticeSum[] = [];
  for (let i = 0; i < count; i++) {
    const num = i + 1;
    const type = i % 5;

    if (type === 0) {
      // 1M MCQ: Order & Degree (mix of polynomial & "Not Defined" trap!)
      const idx = Math.floor(i / 5);
      const ord = 2 + (idx % 2); // 2 or 3
      const deg = 1 + (idx % 3);
      const isTrap = idx % 2 === 1;
      if (isTrap) {
        const ans = `Order ${ord}, Degree Not Defined`;
        const mcq = makeMcqOptions(
          ans,
          [`Order ${ord}, Degree 1`, `Order ${ord}, Degree ${deg}`, `Order 1, Degree ${ord}`],
          i
        );
        sums.push({
          id: `ch9-sum-${num}`,
          chapterId: 'ch9-diffeq',
          sumNumber: num,
          marksCategory: '1M MCQ',
          marksValue: 1,
          topicTag: 'Order & Degree Trap',
          question: `Find the order and degree of the differential equation $\\left(\\frac{d^{${ord}}y}{dx^{${ord}}}\\right)^{${deg}} + \\sin\\left(\\frac{dy}{dx}\\right) = 0$.`,
          ...mcq,
          openingHint: 'Check if the equation is a POLYNOMIAL in derivatives! Any derivative trapped inside $\\sin, \\cos, e^u, \\log$ makes Degree Not Defined.',
          solutionSteps: [
            `Highest order derivative is $\\frac{d^{${ord}}y}{dx^{${ord}}} \\implies \\text{Order} = ${ord}$.`,
            `Because $\\frac{dy}{dx}$ sits inside $\\sin(\\cdot)$, it is not a polynomial in derivatives $\\implies$ Degree is Not Defined.`,
          ],
          finalAnswer: ans,
        });
      } else {
        const ans = `Order ${ord}, Degree ${deg}`;
        const mcq = makeMcqOptions(
          ans,
          [`Order ${deg}, Degree ${ord}`, `Order ${ord}, Degree Not Defined`, `Order ${ord}, Degree ${deg + 1}`],
          i
        );
        sums.push({
          id: `ch9-sum-${num}`,
          chapterId: 'ch9-diffeq',
          sumNumber: num,
          marksCategory: '1M MCQ',
          marksValue: 1,
          topicTag: 'Order & Degree',
          question: `Determine the order and degree of $\\left(\\frac{d^{${ord}}y}{dx^{${ord}}}\\right)^{${deg}} + 3\\left(\\frac{dy}{dx}\\right)^4 + y = 0$.`,
          ...mcq,
          openingHint: 'Degree is the exponent of the HIGHEST-order derivative — ignore higher powers on lower-order derivatives!',
          solutionSteps: [
            `Highest order derivative present is $\\frac{d^{${ord}}y}{dx^{${ord}}} \\implies \\text{Order} = ${ord}$.`,
            `Its exponent is $${deg}$ (ignore the power $4$ on $\\frac{dy}{dx}$) $\\implies \\text{Degree} = ${deg}$.`,
          ],
          finalAnswer: ans,
        });
      }
    } else if (type === 1) {
      // 1M MCQ: Integrating Factor (IF) of Linear DE
      const n = 1 + (Math.floor(i / 5) % 6);
      const neg = Math.floor(i / 5) % 2 === 1;
      const ans = neg ? `$\\frac{1}{x^{${n}}}$` : `$x^{${n}}$`;
      const mcq = makeMcqOptions(
        ans,
        [neg ? `$x^{${n}}$` : `$\\frac{1}{x^{${n}}}$`, `$e^{${n}x}$`, `$${n}\\ln x$`],
        i
      );
      sums.push({
        id: `ch9-sum-${num}`,
        chapterId: 'ch9-diffeq',
        sumNumber: num,
        marksCategory: '1M MCQ',
        marksValue: 1,
        topicTag: 'Integrating Factor (IF)',
        question: `Find the Integrating Factor (IF) of the linear differential equation $x\\frac{dy}{dx} ${neg ? '-' : '+'} ${n === 1 ? '' : n}y = x^3$ ($x > 0$).`,
        ...mcq,
        openingHint: 'FIRST divide the entire equation by $x$ to put it into standard form $\\frac{dy}{dx} + P(x)y = Q(x)$!',
        solutionSteps: [
          `Divide by $x$: $\\frac{dy}{dx} ${neg ? '-' : '+'} \\frac{${n}}{x}y = x^2 \\implies P(x) = ${neg ? '-' : ''}\\frac{${n}}{x}$.`,
          `$\\text{IF} = e^{\\int ${neg ? '-' : ''}\\frac{${n}}{x}dx} = e^{${neg ? '-' : ''}${n}\\ln x} = ${neg ? `\\frac{1}{x^{${n}}}` : `x^{${n}}`}$.`,
        ],
        finalAnswer: ans,
      });
    } else if (type === 2) {
      // 2M: Variable Separable with Particular Solution
      const k = 2 + (Math.floor(i / 5) % 6);
      const y0 = 1 + (Math.floor(i / 5) % 4);
      // dy/dx = k x y => ln|y| = (k/2) x^2 + C; at x=0, y=y0 => y = y0 * e^((k/2) x^2)
      const halfK = fmtFrac(k, 2);
      sums.push({
        id: `ch9-sum-${num}`,
        chapterId: 'ch9-diffeq',
        sumNumber: num,
        marksCategory: '2M',
        marksValue: 2,
        topicTag: 'Variable Separable',
        question: `Find the particular solution of $\\frac{dy}{dx} = ${k}xy$, given that $y = ${y0}$ when $x = 0$.`,
        openingHint: 'Separate $y$ to LHS and $x$ to RHS: $\\frac{dy}{y} = kx\\,dx$, integrate both sides, then plug $(0, y_0)$.',
        solutionSteps: [
          `Separate variables: $\\int \\frac{dy}{y} = \\int ${k}x\\,dx \\implies \\ln|y| = ${halfK}x^2 + C$. [+1 Mark]`,
          `At $x = 0, y = ${y0}$: $C = \\ln(${y0}) \\implies y = ${y0}e^{${halfK}x^2}$. [+1 Mark]`,
        ],
        finalAnswer: `$y = ${y0}e^{${halfK}x^2}$`,
      });
    } else if (type === 3) {
      // 3M: Homogeneous DE setup & solve (x dy/dx = y + k x)
      const k = 1 + (Math.floor(i / 5) % 7);
      const y1 = 2 + (Math.floor(i / 5) % 5);
      // x dy/dx = y + k x => dy/dx = y/x + k. Put y = vx => v + x dv/dx = v + k => dv = (k/x) dx => v = k ln|x| + C => y = x(k ln|x| + C)
      // At x = 1, y = y1 => C = y1
      sums.push({
        id: `ch9-sum-${num}`,
        chapterId: 'ch9-diffeq',
        sumNumber: num,
        marksCategory: '3M',
        marksValue: 3,
        topicTag: 'Homogeneous DE (y = vx)',
        question: `Solve the homogeneous differential equation $x\\frac{dy}{dx} = y + ${k === 1 ? '' : k}x$ ($x > 0$), given $y = ${y1}$ when $x = 1$.`,
        openingHint: 'Divide by $x$ to see $\\frac{y}{x}$, then substitute $y = vx$ and $\\frac{dy}{dx} = v + x\\frac{dv}{dx}$.',
        solutionSteps: [
          `Rewrite: $\\frac{dy}{dx} = \\frac{y}{x} + ${k}$. Put $y = vx \\implies v + x\\frac{dv}{dx} = v + ${k}$. [+1 Mark]`,
          `Cancel $v$: $\\int dv = \\int \\frac{${k}}{x}\\,dx \\implies \\frac{y}{x} = ${k === 1 ? '' : k}\\ln x + C$. [+1 Mark]`,
          `At $x = 1, y = ${y1}$: $C = ${y1} \\implies y = x(${k === 1 ? '' : k}\\ln x + ${y1})$. [+1 Mark]`,
        ],
        finalAnswer: `$y = x(${k === 1 ? '' : k}\\ln x + ${y1})$`,
      });
    } else {
      // 4M/5M: Full Linear DE dy/dx + (a)y = b e^(kx) with particular solution
      const a = 1 + (Math.floor(i / 5) % 4);
      const k = 1 + ((Math.floor(i / 5) + 1) % 3);
      const coeff = a + k; // ensures b/(a+k) is exact integer!
      const mult = 1 + (Math.floor(i / 5) % 3);
      const b = coeff * mult;
      const y0 = mult + 1 + (Math.floor(i / 5) % 4);
      const C = y0 - mult;
      // y * e^(ax) = ∫ b e^((a+k)x) dx + C = mult * e^((a+k)x) + C => y = mult * e^(kx) + C e^(-ax)
      sums.push({
        id: `ch9-sum-${num}`,
        chapterId: 'ch9-diffeq',
        sumNumber: num,
        marksCategory: '4M/5M',
        marksValue: 5,
        topicTag: '5M Linear DE Particular Solution',
        question: `Find the particular solution of $\\frac{dy}{dx} + ${a === 1 ? '' : a}y = ${b}e^{${k === 1 ? '' : k}x}$, given that $y = ${y0}$ when $x = 0$.`,
        openingHint: `Standard Linear DE with $P = ${a}$ and $Q = ${b}e^{${k === 1 ? '' : k}x}$. Compute $\\text{IF} = e^{${a === 1 ? '' : a}x}$!`,
        solutionSteps: [
          `Identify $P(x) = ${a}$, $Q(x) = ${b}e^{${k === 1 ? '' : k}x}$. [+0.5 Mark]`,
          `$\\text{IF} = e^{\\int ${a}\\,dx} = e^{${a === 1 ? '' : a}x}$. [+1.5 Marks]`,
          `Solution: $y\\cdot e^{${a === 1 ? '' : a}x} = \\int ${b}e^{${coeff}x}\\,dx + C = ${mult === 1 ? '' : mult}e^{${coeff}x} + C$. [+2 Marks]`,
          `Plug $x = 0, y = ${y0}$: $${y0} = ${mult} + C \\implies C = ${C}$. Thus $y = ${mult === 1 ? '' : mult}e^{${k === 1 ? '' : k}x} + ${C}e^{-${a === 1 ? '' : a}x}$. [+1 Mark]`,
        ],
        finalAnswer: `$y = ${mult === 1 ? '' : mult}e^{${k === 1 ? '' : k}x} + ${C}e^{-${a === 1 ? '' : a}x}$`,
      });
    }
  }
  return sums;
}

/* ============================================================================
   CH 10: VECTOR ALGEBRA (80 Verified Sums — NO Scalar Triple Product!)
   ============================================================================ */
export function generateCh10Sums(count: number): PracticeSum[] {
  const sums: PracticeSum[] = [];
  for (let i = 0; i < count; i++) {
    const num = i + 1;
    const type = i % 5;

    if (type === 0) {
      // 1M MCQ: Perpendicular vectors find λ
      const a1 = 2 + (Math.floor(i / 5) % 4);
      const a2 = 1 + (Math.floor(i / 5) % 3);
      const a3 = 1 + ((Math.floor(i / 5) + 1) % 3);
      const b1 = 1 + (Math.floor(i / 5) % 3);
      const b3 = -2 - (Math.floor(i / 5) % 3);
      // a1*b1 + a2*λ + a3*b3 = 0 => λ = -(a1*b1 + a3*b3) / a2
      const lam = fmtFrac(-(a1 * b1 + a3 * b3), a2);
      const ans = `$${lam}$`;
      const mcq = makeMcqOptions(
        ans,
        [`$${fmtFrac(a1 * b1 + a3 * b3, a2)}$`, `$${fmtFrac(a1 * b1 - a3 * b3, a2)}$`, `$0$`],
        i
      );
      sums.push({
        id: `ch10-sum-${num}`,
        chapterId: 'ch10-vectors',
        sumNumber: num,
        marksCategory: '1M MCQ',
        marksValue: 1,
        topicTag: 'Perpendicular Vectors',
        question: `Find $\\lambda$ if vectors $\\vec{a} = ${a1}\\hat{i} + ${a2 === 1 ? '' : a2}\\hat{j} + ${a3 === 1 ? '' : a3}\\hat{k}$ and $\\vec{b} = ${b1 === 1 ? '' : b1}\\hat{i} + \\lambda\\hat{j} ${b3}\\hat{k}$ are perpendicular.`,
        ...mcq,
        openingHint: 'Two non-zero vectors are perpendicular if and only if $\\vec{a}\\cdot\\vec{b} = 0$.',
        solutionSteps: [
          `Set $\\vec{a}\\cdot\\vec{b} = 0 \\implies (${a1})(${b1}) + (${a2})\\lambda + (${a3})(${b3}) = 0$.`,
          `Solve: $${a2}\\lambda = ${-(a1 * b1 + a3 * b3)} \\implies \\lambda = ${lam}$.`,
        ],
        finalAnswer: `$\\lambda = ${lam}$`,
      });
    } else if (type === 1) {
      // 2M: Projection of a ON b
      const a1 = 1 + (Math.floor(i / 5) % 4);
      const a2 = 2 + (Math.floor(i / 5) % 3);
      const a3 = 1 + ((Math.floor(i / 5) + 1) % 4);
      const bTriples = [
        [1, 2, 2, 3],
        [2, 3, 6, 7],
        [2, 1, 2, 3],
        [3, 4, 0, 5],
        [1, 4, 8, 9],
      ];
      const [b1, b2, b3, bMag] = bTriples[Math.floor(i / 5) % bTriples.length];
      const dot = a1 * b1 + a2 * b2 + a3 * b3;
      const ans = fmtFrac(dot, bMag);
      sums.push({
        id: `ch10-sum-${num}`,
        chapterId: 'ch10-vectors',
        sumNumber: num,
        marksCategory: '2M',
        marksValue: 2,
        topicTag: 'Projection of a on b',
        question: `Find the projection of $\\vec{a} = ${a1}\\hat{i} + ${a2}\\hat{j} + ${a3}\\hat{k}$ on $\\vec{b} = ${b1}\\hat{i} + ${b2}\\hat{j} + ${b3}\\hat{k}$.`,
        openingHint: 'Divide by the magnitude of the vector AFTER the word "on": $\\frac{\\vec{a}\\cdot\\vec{b}}{|\\vec{b}|}$.',
        solutionSteps: [
          `$\\vec{a}\\cdot\\vec{b} = ${a1}(${b1}) + ${a2}(${b2}) + ${a3}(${b3}) = ${dot}$. [+1 Mark]`,
          `$|\\vec{b}| = \\sqrt{${b1}^2 + ${b2}^2 + ${b3}^2} = ${bMag} \\implies \\text{Projection} = ${ans}$. [+1 Mark]`,
        ],
        finalAnswer: `$${ans}$`,
      });
    } else if (type === 2) {
      // 2M: Area of Parallelogram (Adjacent sides vs Diagonals)
      const isDiag = Math.floor(i / 5) % 2 === 1;
      const a1 = 1 + (Math.floor(i / 5) % 3);
      const a2 = 2;
      const a3 = -1;
      const b1 = 2;
      const b2 = -1;
      const b3 = 1 + (Math.floor(i / 5) % 3);
      const cx = a2 * b3 - a3 * b2;
      const cy = a3 * b1 - a1 * b3;
      const cz = a1 * b2 - a2 * b1;
      const sq = cx * cx + cy * cy + cz * cz;
      const finalAns = isDiag ? `$\\frac{\\sqrt{${sq}}}{2}$ sq. units` : `$\\sqrt{${sq}}$ sq. units`;
      sums.push({
        id: `ch10-sum-${num}`,
        chapterId: 'ch10-vectors',
        sumNumber: num,
        marksCategory: '2M',
        marksValue: 2,
        topicTag: isDiag ? 'Area via Diagonals' : 'Area via Adjacent Sides',
        question: `Find the area of the parallelogram whose ${isDiag ? '**diagonals**' : '**adjacent sides**'} are $\\vec{u} = ${a1}\\hat{i} + ${a2}\\hat{j} - \\hat{k}$ and $\\vec{v} = ${b1}\\hat{i} - \\hat{j} + ${b3}\\hat{k}$.`,
        openingHint: isDiag
          ? 'Diagonals require the $\\frac{1}{2}$ factor: $\\text{Area} = \\frac{1}{2}|\\vec{u}\\times\\vec{v}|$!'
          : 'Adjacent sides use $\\text{Area} = |\\vec{u}\\times\\vec{v}|$ (no $\\frac{1}{2}$ factor).',
        solutionSteps: [
          `$\\vec{u}\\times\\vec{v} = \\begin{vmatrix}\\hat{i}&\\hat{j}&\\hat{k}\\\\${a1}&${a2}&${a3}\\\\${b1}&${b2}&${b3}\\end{vmatrix} = ${signedTerm(cx, '\\hat{i}', true)}${signedTerm(cy, '\\hat{j}')}${signedTerm(cz, '\\hat{k}')}$. [+1 Mark]`,
          `$|\\vec{u}\\times\\vec{v}| = \\sqrt{${cx * cx} + ${cy * cy} + ${cz * cz}} = \\sqrt{${sq}}$.`,
          `Area $= ${isDiag ? `\\frac{1}{2}\\sqrt{${sq}}` : `\\sqrt{${sq}}`}$ sq. units. [+1 Mark]`,
        ],
        finalAnswer: finalAns,
      });
    } else if (type === 3) {
      // 3M: Unit vector perpendicular to both a and b
      const k = 1 + (Math.floor(i / 5) % 5);
      // a = (k, 0, k), b = (0, k, k) => a x b = (-k^2, -k^2, k^2) => unit = ±(-1/√3, -1/√3, 1/√3)
      // Vary slightly: a = (k, k, 0), b = (0, k, k) => a x b = (k^2, -k^2, k^2)
      const cx = k * k;
      const cy = -k * k;
      const cz = k * k;
      sums.push({
        id: `ch10-sum-${num}`,
        chapterId: 'ch10-vectors',
        sumNumber: num,
        marksCategory: '3M',
        marksValue: 3,
        topicTag: 'Perpendicular Unit Vector',
        question: `Find a unit vector perpendicular to both $\\vec{a} = ${k === 1 ? '' : k}\\hat{i} + ${k === 1 ? '' : k}\\hat{j}$ and $\\vec{b} = ${k === 1 ? '' : k}\\hat{j} + ${k === 1 ? '' : k}\\hat{k}$.`,
        openingHint: 'Compute $\\vec{a}\\times\\vec{b}$, divide by $|\\vec{a}\\times\\vec{b}|$, and remember $\\pm$!',
        solutionSteps: [
          `$\\vec{a}\\times\\vec{b} = \\begin{vmatrix}\\hat{i}&\\hat{j}&\\hat{k}\\\\${k}&${k}&0\\\\0&${k}&${k}\\end{vmatrix} = ${cx}\\hat{i} ${cy}\\hat{j} + ${cz}\\hat{k}$. [+1.5 Marks]`,
          `$|\\vec{a}\\times\\vec{b}| = ${k * k}\\sqrt{1+1+1} = ${k * k}\\sqrt{3}$. [+0.5 Mark]`,
          `Unit vector $\\hat{n} = \\pm\\frac{1}{\\sqrt{3}}(\\hat{i} - \\hat{j} + \\hat{k})$. [+1 Mark]`,
        ],
        finalAnswer: `$\\pm\\frac{1}{\\sqrt{3}}(\\hat{i} - \\hat{j} + \\hat{k})$`,
      });
    } else {
      // 3M: Identity |a + b + c|² = 0
      const m1 = 1 + (Math.floor(i / 5) % 4);
      const m2 = 2 + (Math.floor(i / 5) % 4);
      const m3 = 3 + (Math.floor(i / 5) % 4);
      const sqSum = m1 * m1 + m2 * m2 + m3 * m3;
      const ans = fmtFrac(-sqSum, 2);
      sums.push({
        id: `ch10-sum-${num}`,
        chapterId: 'ch10-vectors',
        sumNumber: num,
        marksCategory: '3M',
        marksValue: 3,
        topicTag: 'Vector Sum Identity',
        question: `If $\\vec{a} + \\vec{b} + \\vec{c} = \\vec{0}$ and $|\\vec{a}| = ${m1}$, $|\\vec{b}| = ${m2}$, $|\\vec{c}| = ${m3}$, find the value of $\\vec{a}\\cdot\\vec{b} + \\vec{b}\\cdot\\vec{c} + \\vec{c}\\cdot\\vec{a}$.`,
        openingHint: 'Take the dot product of $(\\vec{a}+\\vec{b}+\\vec{c})$ with itself: $|\\vec{a}+\\vec{b}+\\vec{c}|^2 = 0$!',
        solutionSteps: [
          `Square both sides: $|\\vec{a}|^2 + |\\vec{b}|^2 + |\\vec{c}|^2 + 2(\\vec{a}\\cdot\\vec{b} + \\vec{b}\\cdot\\vec{c} + \\vec{c}\\cdot\\vec{a}) = 0$. [+1.5 Marks]`,
          `Substitute magnitudes: $${m1 * m1} + ${m2 * m2} + ${m3 * m3} + 2(\\sum \\vec{a}\\cdot\\vec{b}) = 0 \\implies ${sqSum} + 2(\\sum \\vec{a}\\cdot\\vec{b}) = 0$.`,
          `Hence $\\vec{a}\\cdot\\vec{b} + \\vec{b}\\cdot\\vec{c} + \\vec{c}\\cdot\\vec{a} = ${ans}$. [+1.5 Marks]`,
        ],
        finalAnswer: `$${ans}$`,
      });
    }
  }
  return sums;
}

/* ============================================================================
   CH 11: 3D GEOMETRY (80 Verified Sums — LINES ONLY, NO PLANES!)
   ============================================================================ */
export function generateCh11Sums(count: number): PracticeSum[] {
  const sums: PracticeSum[] = [];
  for (let i = 0; i < count; i++) {
    const num = i + 1;
    const type = i % 5;

    if (type === 0) {
      // 1M MCQ: Standard form Cartesian line direction ratios trap!
      const p = 2 + (Math.floor(i / 5) % 5);
      const q = 3 + (Math.floor(i / 5) % 4);
      const r = 1 + (Math.floor(i / 5) % 6);
      const ans = `$(-${p}, ${q}, ${r})$`;
      const mcq = makeMcqOptions(ans, [`$(${p}, ${q}, ${r})$`, `$(-${p}, -${q}, ${r})$`, `$(${p}, -${q}, -${r})$`], i);
      sums.push({
        id: `ch11-sum-${num}`,
        chapterId: 'ch11-3d',
        sumNumber: num,
        marksCategory: '1M MCQ',
        marksValue: 1,
        topicTag: 'Standard Cartesian Line Trap',
        question: `Find the direction ratios of the line $\\frac{4 - x}{${p}} = \\frac{y + 2}{${q}} = \\frac{z - 1}{${r}}$.`,
        ...mcq,
        openingHint: 'In standard form, $x, y, z$ MUST have coefficient $+1$! Rewrite $\\frac{4-x}{p} = \\frac{x-4}{-p}$.',
        solutionSteps: [
          `Rewrite the first term with $+x$: $\\frac{x - 4}{-${p}} = \\frac{y + 2}{${q}} = \\frac{z - 1}{${r}}$.`,
          `Read denominators directly: direction ratios are $(-${p}, ${q}, ${r})$.`,
        ],
        finalAnswer: ans,
      });
    } else if (type === 1) {
      // 2M: Perpendicular Lines find k
      const a1 = 2 + (Math.floor(i / 5) % 4);
      const b1 = -3;
      const c1 = 1 + (Math.floor(i / 5) % 3);
      const b2 = 2;
      const c2 = 2 + (Math.floor(i / 5) % 4);
      // a1*k + b1*b2 + c1*c2 = 0 => k = (6 - c1*c2)/a1
      const kAns = fmtFrac(-(b1 * b2 + c1 * c2), a1);
      sums.push({
        id: `ch11-sum-${num}`,
        chapterId: 'ch11-3d',
        sumNumber: num,
        marksCategory: '2M',
        marksValue: 2,
        topicTag: 'Perpendicular 3D Lines',
        question: `Find $k$ so that the lines $\\frac{x-1}{${a1}} = \\frac{y-2}{${b1}} = \\frac{z-3}{${c1}}$ and $\\frac{x+1}{k} = \\frac{y-5}{${b2}} = \\frac{z+2}{${c2}}$ are perpendicular.`,
        openingHint: 'Two lines are perpendicular iff $\\vec{b}_1\\cdot\\vec{b}_2 = a_1a_2 + b_1b_2 + c_1c_2 = 0$.',
        solutionSteps: [
          `Set $a_1a_2 + b_1b_2 + c_1c_2 = 0 \\implies (${a1})k + (${b1})(${b2}) + (${c1})(${c2}) = 0$. [+1 Mark]`,
          `Solve: $${a1}k = ${-(b1 * b2 + c1 * c2)} \\implies k = ${kAns}$. [+1 Mark]`,
        ],
        finalAnswer: `$k = ${kAns}$`,
      });
    } else if (type === 2) {
      // 3M: Shortest Distance Between Parallel Lines
      const s = 1 + (Math.floor(i / 5) % 5);
      // a1 = (1, 2, 0), a2 = (1 + s, 2, 0) => a2 - a1 = (s, 0, 0); b = (0, 3, 4) (|b|=5)
      // (a2 - a1) x b = (0, -4s, 3s), mag = 5s => d = 5s/5 = s! Let's vary slightly with b = (1, 2, 2) (|b|=3)
      // a2 - a1 = (s, 0, 0) => (s,0,0) x (1,2,2) = (0, -2s, 2s) => mag = 2√2 s => d = (2√2 s)/3
      sums.push({
        id: `ch11-sum-${num}`,
        chapterId: 'ch11-3d',
        sumNumber: num,
        marksCategory: '3M',
        marksValue: 3,
        topicTag: 'Parallel Lines Distance',
        question: `Find the shortest distance between the parallel lines $\\vec{r} = (\\hat{i} + 2\\hat{j}) + \\lambda(\\hat{i} + 2\\hat{j} + 2\\hat{k})$ and $\\vec{r} = (${1 + s}\\hat{i} + 2\\hat{j}) + \\mu(2\\hat{i} + 4\\hat{j} + 4\\hat{k})$.`,
        openingHint: 'Notice $\\vec{b}_2 = 2\\vec{b}_1$! Use the PARALLEL lines formula $d = \\frac{|(\\vec{a}_2 - \\vec{a}_1)\\times\\vec{b}|}{|\\vec{b}|}$ with $\\vec{b} = \\hat{i}+2\\hat{j}+2\\hat{k}$.',
        solutionSteps: [
          `Identify parallel direction $\\vec{b} = (1, 2, 2)$ ($|\\vec{b}| = 3$) and $\\vec{a}_2 - \\vec{a}_1 = (${s}, 0, 0)$. [+1 Mark]`,
          `Compute $(\\vec{a}_2 - \\vec{a}_1)\\times\\vec{b} = (0, -${2 * s}, ${2 * s})$, magnitude $= ${2 * s}\\sqrt{2}$. [+1 Mark]`,
          `$d = \\frac{${2 * s}\\sqrt{2}}{3}$ units. [+1 Mark]`,
        ],
        finalAnswer: `$\\frac{${2 * s}\\sqrt{2}}{3}$ units`,
      });
    } else if (type === 3) {
      // 4M/5M: Skew Lines Shortest Distance (Guaranteed 5M!)
      const dz = 1 + (Math.floor(i / 5) % 6);
      const dx = 1 + (Math.floor(i / 5) % 4);
      // b1 = (1, -1, 1), b2 = (2, 1, 2) => b1 x b2 = (-3, 0, 3), |b1 x b2| = 3√2
      // a1 = (1, 2, 1), a2 = (1 + dx, 0, 1 + dz) => a2 - a1 = (dx, -2, dz)
      // dot = -3*dx + 3*dz = 3(dz - dx) => d = |dz - dx| / √2 (ensure dz != dx)
      const safeDz = dz === dx ? dz + 2 : dz;
      const diff = Math.abs(safeDz - dx);
      const numDot = 3 * (safeDz - dx);
      sums.push({
        id: `ch11-sum-${num}`,
        chapterId: 'ch11-3d',
        sumNumber: num,
        marksCategory: '4M/5M',
        marksValue: 5,
        topicTag: '5M Skew Lines Shortest Distance',
        question: `Find the shortest distance between the skew lines $\\vec{r} = (\\hat{i} + 2\\hat{j} + \\hat{k}) + \\lambda(\\hat{i} - \\hat{j} + \\hat{k})$ and $\\vec{r} = (${1 + dx}\\hat{i} + ${1 + safeDz}\\hat{k}) + \\mu(2\\hat{i} + \\hat{j} + 2\\hat{k})$.`,
        openingHint: 'State $d = \\left|\\frac{(\\vec{a}_2 - \\vec{a}_1)\\cdot(\\vec{b}_1\\times\\vec{b}_2)}{|\\vec{b}_1\\times\\vec{b}_2|}\\right|$ immediately (+1M), then compute $(\\vec{a}_2-\\vec{a}_1)$ and $\\vec{b}_1\\times\\vec{b}_2$.',
        solutionSteps: [
          `$\\vec{a}_2 - \\vec{a}_1 = (${dx}, -2, ${safeDz})$. [+1 Mark]`,
          `$\\vec{b}_1\\times\\vec{b}_2 = \\begin{vmatrix}\\hat{i}&\\hat{j}&\\hat{k}\\\\1&-1&1\\\\2&1&2\\end{vmatrix} = -3\\hat{i} + 0\\hat{j} + 3\\hat{k}$, so $|\\vec{b}_1\\times\\vec{b}_2| = 3\\sqrt{2}$. [+2 Marks]`,
          `Dot product $= -3(${dx}) + 0(-2) + 3(${safeDz}) = ${numDot}$. [+1 Mark]`,
          `$d = \\left|\\frac{${numDot}}{3\\sqrt{2}}\\right| = \\frac{${diff}}{\\sqrt{2}} = \\frac{${diff}\\sqrt{2}}{2}$ units. [+1 Mark]`,
        ],
        finalAnswer: `$\\frac{${diff}\\sqrt{2}}{2}$ units`,
      });
    } else {
      // 4M/5M: Foot of Perpendicular Q & Mirror Image P' (Engineered for exact integer Q & P'!)
      const lam = 1 + (Math.floor(i / 5) % 4);
      // Line: (x - 0)/1 = (y - 1)/2 = (z - 2)/3 => Q(lam) = (lam, 2lam+1, 3lam+2), b = (1, 2, 3)
      // Choose normal vector n perp to b: n = (1, 1, -1) since 1(1)+2(1)+3(-1) = 0! Scale by s
      const s = 1 + (Math.floor(i / 5) % 3);
      const qx = lam;
      const qy = 2 * lam + 1;
      const qz = 3 * lam + 2;
      const px = qx + s;
      const py = qy + s;
      const pz = qz - s;
      const imx = 2 * qx - px;
      const imy = 2 * qy - py;
      const imz = 2 * qz - pz;
      sums.push({
        id: `ch11-sum-${num}`,
        chapterId: 'ch11-3d',
        sumNumber: num,
        marksCategory: '4M/5M',
        marksValue: 5,
        topicTag: '5M Foot of Perpendicular & Image',
        question: `Find the foot of the perpendicular $Q$ and the mirror image $P'$ of the point $P(${px}, ${py}, ${pz})$ in the line $\\frac{x}{1} = \\frac{y - 1}{2} = \\frac{z - 2}{3}$.`,
        openingHint: 'Write general point $Q(\\lambda, 2\\lambda+1, 3\\lambda+2)$ on the line, set $\\overrightarrow{PQ}\\cdot(1,2,3) = 0$ to find $\\lambda$, then $P\' = 2Q - P$!',
        solutionSteps: [
          `Any point on the line is $Q(\\lambda, 2\\lambda+1, 3\\lambda+2)$ with $\\vec{b} = (1, 2, 3)$. [+1 Mark]`,
          `$\\overrightarrow{PQ} = (\\lambda - ${px}, 2\\lambda ${1 - py >= 0 ? `+ ${1 - py}` : 1 - py}, 3\\lambda ${2 - pz >= 0 ? `+ ${2 - pz}` : 2 - pz})$.`,
          `Set $\\overrightarrow{PQ}\\cdot\\vec{b} = 0 \\implies 14\\lambda = ${14 * lam} \\implies \\lambda = ${lam}$. [+2 Marks]`,
          `Foot $Q = (${qx}, ${qy}, ${qz})$. Mirror Image $P' = 2Q - P = (${imx}, ${imy}, ${imz})$. [+2 Marks]`,
        ],
        finalAnswer: `Foot $Q(${qx}, ${qy}, ${qz})$, Image $P'(${imx}, ${imy}, ${imz})$`,
      });
    }
  }
  return sums;
}

/* ============================================================================
   CH 12: LINEAR PROGRAMMING (80 Verified Sums — Graphical Constraints Given!)
   ============================================================================ */
export function generateCh12Sums(count: number): PracticeSum[] {
  const sums: PracticeSum[] = [];
  for (let i = 0; i < count; i++) {
    const num = i + 1;
    const type = i % 5;

    if (type === 0) {
      // 1M MCQ: Optimal value from given corner points
      const a = 2 + (Math.floor(i / 5) % 5);
      const b = 3 + (Math.floor(i / 5) % 4);
      const pts = [
        [0, 0],
        [4, 0],
        [3, 4],
        [0, 5],
      ];
      const vals = pts.map(([x, y]) => a * x + b * y);
      const maxZ = Math.max(...vals);
      const mcq = makeMcqOptions(`$${maxZ}$`, [`$${vals[1]}$`, `$${vals[3]}$`, `$${maxZ + a}$`], i);
      sums.push({
        id: `ch12-sum-${num}`,
        chapterId: 'ch12-lpp',
        sumNumber: num,
        marksCategory: '1M MCQ',
        marksValue: 1,
        topicTag: 'Corner Point Evaluation',
        question: `The corner points of a bounded feasible region are $(0,0)$, $(4,0)$, $(3,4)$, and $(0,5)$. Find the maximum value of $Z = ${a}x + ${b}y$.`,
        ...mcq,
        openingHint: 'Evaluate $Z = ax + by$ at every vertex and pick the largest value.',
        solutionSteps: [
          `$Z(0,0)=0$, $Z(4,0)=${vals[1]}$, $Z(3,4)=${vals[2]}$, $Z(0,5)=${vals[3]}$.`,
          `Maximum value is $Z_{\\max} = ${maxZ}$.`,
        ],
        finalAnswer: `$${maxZ}$`,
      });
    } else if (type === 1) {
      // 1M MCQ: Tied optimal value relation between p and q
      const k = 2 + (Math.floor(i / 5) % 5);
      const x1 = 4;
      const y1 = 2;
      const x2 = 2;
      const y2 = 2 + 2 * k;
      // 4p + 2q = 2p + (2+2k)q => 2p = 2kq => p = kq
      const ans = `$p = ${k}q$`;
      const mcq = makeMcqOptions(ans, [`$q = ${k}p$`, `$p = ${k + 1}q$`, `$p = q$`], i);
      sums.push({
        id: `ch12-sum-${num}`,
        chapterId: 'ch12-lpp',
        sumNumber: num,
        marksCategory: '1M MCQ',
        marksValue: 1,
        topicTag: 'Multiple Optimal Solutions',
        question: `If $Z = px + qy$ ($p, q > 0$) attains its maximum at both corner points $(${x1}, ${y1})$ and $(${x2}, ${y2})$, find the relation between $p$ and $q$.`,
        ...mcq,
        openingHint: `Equate $Z(${x1}, ${y1}) = Z(${x2}, ${y2})$ and simplify!`,
        solutionSteps: [
          `$${x1}p + ${y1}q = ${x2}p + ${y2}q \\implies ${x1 - x2}p = ${y2 - y1}q$.`,
          `Divide by $2$: $p = ${k}q$.`,
        ],
        finalAnswer: ans,
      });
    } else if (type === 2) {
      // 3M: Bounded Minimization Graphical LPP
      const a = 3 + (Math.floor(i / 5) % 5);
      const b = 2 + (Math.floor(i / 5) % 4);
      // Constraints: x + y <= 10, x >= 2, y >= 3 => corners (2,3), (7,3), (2,8)
      const z1 = a * 2 + b * 3;
      const z2 = a * 7 + b * 3;
      const z3 = a * 2 + b * 8;
      sums.push({
        id: `ch12-sum-${num}`,
        chapterId: 'ch12-lpp',
        sumNumber: num,
        marksCategory: '3M',
        marksValue: 3,
        topicTag: 'Bounded Minimization LPP',
        question: `Minimize $Z = ${a}x + ${b}y$ subject to $x + y \\le 10$, $x \\ge 2$, $y \\ge 3$.`,
        openingHint: 'Plot the triangle formed by $x = 2$, $y = 3$, and $x + y = 10$, then test all 3 vertices.',
        solutionSteps: [
          `Bounded triangular feasible region has vertices $A(2,3)$, $B(7,3)$, $C(2,8)$. [+1.5 Marks]`,
          `Corner table: $Z(2,3) = ${z1}$, $Z(7,3) = ${z2}$, $Z(2,8) = ${z3}$. [+1 Mark]`,
          `Minimum is $Z_{\\min} = ${z1}$ at $(2, 3)$. [+0.5 Mark]`,
        ],
        finalAnswer: `$Z_{\\min} = ${z1}$ at $(2, 3)$`,
      });
    } else if (type === 3) {
      // 4M/5M: Bounded Maximization LPP with exact integer intersection!
      const s = 1 + (Math.floor(i / 5) % 5);
      // L1: x + y <= 10s; L2: 3x + y <= 18s => intersection (4s, 6s)
      const c1 = 10 * s;
      const c2 = 18 * s;
      const ix = 4 * s;
      const iy = 6 * s;
      const a = 5 + (Math.floor(i / 5) % 4);
      const b = 3 + (Math.floor(i / 5) % 3);
      const zA = a * (6 * s);
      const zB = a * ix + b * iy;
      const zC = b * c1;
      const best = Math.max(zA, zB, zC);
      const bestPt = best === zB ? `(${ix}, ${iy})` : best === zA ? `(${6 * s}, 0)` : `(0, ${c1})`;
      sums.push({
        id: `ch12-sum-${num}`,
        chapterId: 'ch12-lpp',
        sumNumber: num,
        marksCategory: '4M/5M',
        marksValue: 5,
        topicTag: '5M Bounded Graphical LPP',
        question: `Solve graphically: Maximize $Z = ${a}x + ${b}y$ subject to $x + y \\le ${c1}$, $3x + y \\le ${c2}$, $x \\ge 0, y \\ge 0$.`,
        openingHint: 'Find intercepts of both lines, shade toward $(0,0)$, solve $L_2 - L_1$ for exact corner $B$, and build the Corner Point Table.',
        solutionSteps: [
          `Intercepts: $L_1: (${c1},0), (0,${c1})$; $L_2: (${6 * s},0), (0,${c2})$. [+1 Mark]`,
          `Solve $L_2 - L_1$: $2x = ${8 * s} \\implies x = ${ix}, y = ${iy}$. Bounded polygon corners: $O(0,0), A(${6 * s},0), B(${ix},${iy}), C(0,${c1})$. [+2 Marks]`,
          `Table: $Z(O)=0$, $Z(A)=${zA}$, $Z(B)=${zB}$, $Z(C)=${zC}$. [+1.5 Marks]`,
          `Since region is bounded, $Z_{\\max} = ${best}$ at $${bestPt}$. [+0.5 Mark]`,
        ],
        finalAnswer: `$Z_{\\max} = ${best}$ at $${bestPt}$`,
      });
    } else {
      // 4M/5M: Unbounded Minimization LPP with open half-plane check!
      const s = 1 + (Math.floor(i / 5) % 4);
      // L1: x + 2y >= 6s; L2: 3x + 2y >= 10s => intersection (2s, 2s); corners (6s,0), (2s,2s), (0,5s)
      const a = 3 + (Math.floor(i / 5) % 4);
      const b = 4 + (Math.floor(i / 5) % 3);
      const zA = a * 6 * s;
      const zB = (a + b) * 2 * s;
      const zC = b * 5 * s;
      const minZ = Math.min(zA, zB, zC);
      const minPt = minZ === zB ? `(${2 * s}, ${2 * s})` : minZ === zA ? `(${6 * s}, 0)` : `(0, ${5 * s})`;
      sums.push({
        id: `ch12-sum-${num}`,
        chapterId: 'ch12-lpp',
        sumNumber: num,
        marksCategory: '4M/5M',
        marksValue: 5,
        topicTag: '5M Unbounded LPP + Half-Plane Proof',
        question: `Solve graphically: Minimize $Z = ${a}x + ${b}y$ subject to $x + 2y \\ge ${6 * s}$, $3x + 2y \\ge ${10 * s}$, $x \\ge 0, y \\ge 0$.`,
        openingHint: 'Since inequalities are $\\ge$, the feasible region is UNBOUNDED! After finding minimum $m$ in the table, test dotted line $ax + by < m$!',
        solutionSteps: [
          `Shade away from $(0,0)$ in Q1. Solving $L_2 - L_1$ gives intersection $B(${2 * s}, ${2 * s})$. Corners: $A(${6 * s},0), B(${2 * s},${2 * s}), C(0,${5 * s})$. [+2 Marks]`,
          `Table: $Z(A)=${zA}$, $Z(B)=${zB}$, $Z(C)=${zC} \\implies$ candidate $m = ${minZ}$ at $${minPt}$. [+1.5 Marks]`,
          `Unbounded check: Plot dotted open half-plane $${a}x + ${b}y < ${minZ}$. It shares NO point with the feasible region!`,
          `Therefore $Z_{\\min} = ${minZ}$ at $${minPt}$. [+1.5 Marks]`,
        ],
        finalAnswer: `$Z_{\\min} = ${minZ}$ at $${minPt}$`,
      });
    }
  }
  return sums;
}

/* ============================================================================
   CH 13: PROBABILITY (80 Verified Sums — NO Variance / Binomial!)
   ============================================================================ */
export function generateCh13Sums(count: number): PracticeSum[] {
  const sums: PracticeSum[] = [];
  for (let i = 0; i < count; i++) {
    const num = i + 1;
    const type = i % 5;

    if (type === 0) {
      // 1M MCQ: Conditional Probability P(A|B)
      const den = 10;
      const pA = 3 + (Math.floor(i / 5) % 4); // 3..6
      const pB = 4 + (Math.floor(i / 5) % 4); // 4..7
      const pInt = 2; // <= min(pA, pB)
      const ans = `$${fmtFrac(pInt, pB)}$`;
      const mcq = makeMcqOptions(
        ans,
        [`$${fmtFrac(pInt, pA)}$`, `$${fmtFrac(pInt, den)}$`, `$${fmtFrac(pA, pB)}$`],
        i
      );
      sums.push({
        id: `ch13-sum-${num}`,
        chapterId: 'ch13-probability',
        sumNumber: num,
        marksCategory: '1M MCQ',
        marksValue: 1,
        topicTag: 'Conditional Probability',
        question: `If $P(A) = \\frac{${pA}}{10}$, $P(B) = \\frac{${pB}}{10}$, and $P(A \\cap B) = \\frac{${pInt}}{10}$, find $P(A|B)$.`,
        ...mcq,
        openingHint: 'Always divide $P(A \\cap B)$ by the GIVEN event (the one AFTER the vertical bar): $P(A|B) = \\frac{P(A\\cap B)}{P(B)}$.',
        solutionSteps: [
          `$P(A|B) = \\frac{P(A\\cap B)}{P(B)} = \\frac{${pInt}/10}{${pB}/10} = ${fmtFrac(pInt, pB)}$.`,
        ],
        finalAnswer: ans,
      });
    } else if (type === 1) {
      // 2M: Independent Events ("at least one solves")
      const d1 = 2 + (Math.floor(i / 5) % 4); // 2..5
      const d2 = 3 + (Math.floor(i / 5) % 4); // 3..6
      // P(A) = 1/d1, P(B) = 1/d2 => P(at least one) = 1 - (d1-1)(d2-1)/(d1*d2) = (d1 + d2 - 1)/(d1*d2)
      const ans = fmtFrac(d1 + d2 - 1, d1 * d2);
      sums.push({
        id: `ch13-sum-${num}`,
        chapterId: 'ch13-probability',
        sumNumber: num,
        marksCategory: '2M',
        marksValue: 2,
        topicTag: 'Independent Events',
        question: `Two students $A$ and $B$ independently try to solve a board problem with probabilities $\\frac{1}{${d1}}$ and $\\frac{1}{${d2}}$. Find the probability that the problem is solved.`,
        openingHint: 'Use the complement shortcut: $P(\\text{at least one solves}) = 1 - P(A\')P(B\')$.',
        solutionSteps: [
          `$P(A') = 1 - \\frac{1}{${d1}} = \\frac{${d1 - 1}}{${d1}}$ and $P(B') = 1 - \\frac{1}{${d2}} = \\frac{${d2 - 1}}{${d2}}$. [+1 Mark]`,
          `$P(\\text{solved}) = 1 - \\frac{${d1 - 1}}{${d1}}\\cdot\\frac{${d2 - 1}}{${d2}} = 1 - \\frac{${(d1 - 1) * (d2 - 1)}}{${d1 * d2}} = ${ans}$. [+1 Mark]`,
        ],
        finalAnswer: `$${ans}$`,
      });
    } else if (type === 2) {
      // 3M: Probability Distribution Find k & Mean E(X)
      const m = 1 + (Math.floor(i / 5) % 3); // multiplier
      // X = 0, 1, 2, 3 with P = k, 2k, 3k, 4k => sum = 10k = 1 => k = 1/10 (or vary weights)
      const w0 = m;
      const w1 = 2 * m;
      const w2 = 3 * m;
      const w3 = 4 * m;
      const totalW = w0 + w1 + w2 + w3;
      const meanNum = 0 * w0 + 1 * w1 + 2 * w2 + 3 * w3;
      const meanAns = fmtFrac(meanNum, totalW);
      sums.push({
        id: `ch13-sum-${num}`,
        chapterId: 'ch13-probability',
        sumNumber: num,
        marksCategory: '3M',
        marksValue: 3,
        topicTag: 'Random Variable Mean E(X)',
        question: `A random variable $X$ takes values $0, 1, 2, 3$ with probabilities $${w0 === 1 ? '' : w0}k, ${w1}k, ${w2}k, ${w3}k$ respectively. Find (i) $k$, and (ii) Mean $E(X)$.`,
        openingHint: 'First use $\\sum P(X = x_i) = 1$ to find $k$, then compute $E(X) = \\sum x_i P(X = x_i)$.',
        solutionSteps: [
          `Sum of probabilities $= 1 \\implies (${w0} + ${w1} + ${w2} + ${w3})k = 1 \\implies k = \\frac{1}{${totalW}}$. [+1.5 Marks]`,
          `Mean $E(X) = 0(${w0}k) + 1(${w1}k) + 2(${w2}k) + 3(${w3}k) = ${meanNum}k = ${meanAns}$. [+1.5 Marks]`,
        ],
        finalAnswer: `$k = \\frac{1}{${totalW}}, \\; E(X) = ${meanAns}$`,
      });
    } else if (type === 3) {
      // 4M/5M: Bayes' Theorem (Two Bags Red/Black Balls)
      const r1 = 2 + (Math.floor(i / 5) % 4); // 2..5
      const b1 = 3 + (Math.floor(i / 5) % 3); // 3..5
      const r2 = 3 + ((Math.floor(i / 5) + 1) % 4); // 3..6
      const b2 = 2 + ((Math.floor(i / 5) + 2) % 4); // 2..5
      const t1 = r1 + b1;
      const t2 = r2 + b2;
      // P(E2 | Red) = (r2/t2) / (r1/t1 + r2/t2) = (r2*t1) / (r1*t2 + r2*t1)
      const numVal = r2 * t1;
      const denVal = r1 * t2 + r2 * t1;
      const ans = fmtFrac(numVal, denVal);
      sums.push({
        id: `ch13-sum-${num}`,
        chapterId: 'ch13-probability',
        sumNumber: num,
        marksCategory: '4M/5M',
        marksValue: 5,
        topicTag: '5M Bayes’ Theorem (Bags)',
        question: `Bag I contains $${r1}$ red and $${b1}$ black balls, while Bag II contains $${r2}$ red and $${b2}$ black balls. A bag is chosen at random and one ball drawn is found to be red. Find the probability that it came from Bag II.`,
        openingHint: 'Define $E_1$ (Bag I), $E_2$ (Bag II), $A$ (Red ball), list $P(E_i) = \\frac{1}{2}$ and $P(A|E_i)$, then apply Bayes’ Theorem!',
        solutionSteps: [
          `Let $E_1$: Bag I chosen, $E_2$: Bag II chosen, $A$: Red ball drawn. [+1 Mark]`,
          `$P(E_1) = P(E_2) = \\frac{1}{2}$, $P(A|E_1) = \\frac{${r1}}{${t1}}$, $P(A|E_2) = \\frac{${r2}}{${t2}}$. [+1 Mark]`,
          `Bayes’ Theorem: $P(E_2|A) = \\frac{P(E_2)P(A|E_2)}{P(E_1)P(A|E_1) + P(E_2)P(A|E_2)}$. [+1 Mark]`,
          `Cancel $\\frac{1}{2}$: $P(E_2|A) = \\frac{${r2}/${t2}}{${r1}/${t1} + ${r2}/${t2}} = \\frac{${numVal}}{${denVal}} = ${ans}$. [+2 Marks]`,
        ],
        finalAnswer: `$${ans}$`,
      });
    } else {
      // 4M/5M: Bayes' Theorem Case Study (Factories & Defective Items)
      const p1 = 40 + (Math.floor(i / 5) % 4) * 10; // 40, 50, 60, 70%
      const p2 = 100 - p1;
      const d1 = 2 + (Math.floor(i / 5) % 3); // 2, 3, 4%
      const d2 = 3 + ((Math.floor(i / 5) + 1) % 3); // 3, 4, 5%
      const numVal = p1 * d1;
      const denVal = p1 * d1 + p2 * d2;
      const ans = fmtFrac(numVal, denVal);
      sums.push({
        id: `ch13-sum-${num}`,
        chapterId: 'ch13-probability',
        sumNumber: num,
        marksCategory: '4M/5M',
        marksValue: 4,
        topicTag: '4M Case Study · Bayes’ Theorem',
        question: `In a factory, Machine A produces $${p1}\\%$ of items and Machine B produces $${p2}\\%$. Of their outputs, $${d1}\\%$ from A and $${d2}\\%$ from B are defective. An item picked at random is found defective. Find the probability it was made by Machine A.`,
        openingHint: 'Put the Machine A defective path ($p_1 \\cdot d_1$) on top and BOTH defective paths ($p_1 d_1 + p_2 d_2$) in the denominator!',
        solutionSteps: [
          `Let $E_1$: Machine A, $E_2$: Machine B, $D$: Item is defective. [+1 Mark]`,
          `$P(E_1) = \\frac{${p1}}{100}, \\; P(E_2) = \\frac{${p2}}{100}, \\; P(D|E_1) = \\frac{${d1}}{100}, \\; P(D|E_2) = \\frac{${d2}}{100}$. [+1 Mark]`,
          `$P(E_1|D) = \\frac{${p1}\\times ${d1}}{${p1}\\times ${d1} + ${p2}\\times ${d2}} = \\frac{${numVal}}{${denVal}} = ${ans}$. [+2 Marks]`,
        ],
        finalAnswer: `$${ans}$`,
      });
    }
  }
  return sums;
}
