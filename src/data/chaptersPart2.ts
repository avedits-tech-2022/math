import { ChapterData } from '../types';

export const CHAPTERS_PART_2: ChapterData[] = [
  {
    id: 'ch7-integrals',
    number: 7,
    title: 'Integrals',
    shortTitle: 'Integrals',
    unitId: 'calculus',
    approxMarks: 9,
    examPriority: 'Must-Score',
    visualizer: 'integrals',
    syllabusIn: [
      'Integration by Substitution & Standard 9 Special Integrals',
      'Integration by Partial Fractions & Integration by Parts (ILATE + $e^x[f(x)+f\'(x)]$)',
      'Definite Integrals using Properties — especially King’s Property $\\int_0^a f(x)dx = \\int_0^a f(a-x)dx$ and Even/Odd property',
    ],
    syllabusDeleted: [
      'Definite Integral as a Limit of a Sum (deleted!)',
      'Integrals of the form $\\int (px+q)\\sqrt{ax^2+bx+c}\\,dx$ (deleted!)',
    ],
    intuition: {
      hookTitle: 'Reverse differentiation — and adding up infinitely thin slices of area',
      englishAnalogy:
        'If differentiation takes a video of your car trip and tells you the speedometer reading at every instant, integration takes the speedometer graph and adds up all the tiny $\\text{speed} \\times dt$ rectangles to recover the total distance traveled!',
      englishCore:
        'Indefinite integration is pattern recognition (always pick from 4 tools: **Substitution**, **Partial Fractions**, **By Parts ILATE**, or **Completing the Square**). Definite integration is even easier because **King’s Property** solves 70% of 5-mark board integrals in 4 lines!',
      tanglishAnalogy:
        'Differentiation na oru cake-a thin slices-aa cut panradhu; Integration na andha ella thin slices-aiyum thirumba join panni full area/volume kandupudikkuradhu!',
      tanglishCore:
        'Definite integral-la limits $0$ to $a$ (or $a$ to $b$) paatha udane **King’s Property** mind-la flash aaganum: $I$ nu peru vai, $x$-ku badhila $(a-x)$ podu, rendu equations-a add panna $2I$ easy-aa simplify aayidum!',
      openingMoveRule:
        'Check in exact order: (1) Can I use King’s Property (if definite)? (2) Is a derivative sitting right next to a function (Substitution)? (3) Is it $e^x[f(x)+f\'(x)]$? (4) Rational fraction (Partial Fractions) or product (ILATE)?',
    },
    keyFormulas: [
      {
        label: 'King’s Property (Board Superpower)',
        latex: '\\int_a^b f(x)\\,dx = \\int_a^b f(a + b - x)\\,dx',
        note: 'Especially for [0, π/2] and [0, π] trig fractions',
      },
      {
        label: 'Integration by Parts & eˣ Trick',
        latex: '\\int u\\,v\\,dx = u\\int v\\,dx - \\int\\left(u\'\\int v\\,dx\\right)dx, \\quad \\int e^x[f(x)+f\'(x)]\\,dx = e^x f(x) + C',
        note: 'Priority for u: I-L-A-T-E (Inverse, Log, Algebraic, Trig, Exp)',
      },
      {
        label: '3 Must-Know Special Forms',
        latex: '\\int\\frac{dx}{x^2+a^2}=\\frac{1}{a}\\tan^{-1}\\frac{x}{a}, \\quad \\int\\frac{dx}{x^2-a^2}=\\frac{1}{2a}\\ln\\left|\\frac{x-a}{x+a}\\right|, \\quad \\int\\frac{dx}{\\sqrt{a^2-x^2}}=\\sin^{-1}\\frac{x}{a}',
        note: 'Never forget + C in indefinite integrals!',
      },
    ],
    pyq: {
      yearTag: 'CBSE 2024 · 5 Marks (King’s Property Classic)',
      totalMarks: 5,
      questionText:
        'Evaluate: $I = \\int_0^{\\pi/2} \\frac{\\sin^4 x}{\\sin^4 x + \\cos^4 x}\\,dx$ (and remember the same move works for $\\int_0^\\pi \\frac{x\\tan x}{\\sec x + \\tan x}\\,dx$).',
      givenTrigger:
        'Limits $0$ to $\\frac{\\pi}{2}$ with $\\sin x$ and $\\cos x$ symmetry $\\to$ Instant King’s Property ($x \\to \\frac{\\pi}{2} - x$)!',
      steps: [
        {
          stepNumber: 1,
          title: 'Label Original Integral as Equation (1)',
          math: 'I = \\int_0^{\\pi/2} \\frac{\\sin^4 x}{\\sin^4 x + \\cos^4 x}\\,dx \\qquad \\cdots (1)',
          whyEnglish: 'Naming it $I$ lets you add Equation (1) + Equation (2) cleanly.',
          whyTanglish: 'First given integral-a $I$ nu label pannunga — Equation (1).',
          marks: 0.5,
          markingTag: '+0.5 Mark · Equation (1) Setup',
        },
        {
          stepNumber: 2,
          title: 'State & Apply King’s Property',
          math: '\\text{Using } \\int_0^a f(x)\\,dx = \\int_0^a f(a-x)\\,dx: \\\\ I = \\int_0^{\\pi/2} \\frac{\\sin^4(\\frac{\\pi}{2}-x)}{\\sin^4(\\frac{\\pi}{2}-x) + \\cos^4(\\frac{\\pi}{2}-x)}\\,dx = \\int_0^{\\pi/2} \\frac{\\cos^4 x}{\\cos^4 x + \\sin^4 x}\\,dx \\quad \\cdots (2)',
          whyEnglish: 'Always explicitly write the property formula — CBSE awards a full mark just for stating the property!',
          whyTanglish: 'Property formula-va kattayama ezhudhanum! $\\sin(\\frac{\\pi}{2}-x) = \\cos x$ aagi numerator maariyadhu, denominator same!',
          marks: 2,
          markingTag: '+2 Marks · Stating & Applying King’s Property',
        },
        {
          stepNumber: 3,
          title: 'Add Equations (1) and (2)',
          math: '2I = \\int_0^{\\pi/2} \\frac{\\sin^4 x + \\cos^4 x}{\\sin^4 x + \\cos^4 x}\\,dx = \\int_0^{\\pi/2} 1\\,dx.',
          whyEnglish: 'Because the denominators match identically, the numerators combine to cancel the entire fraction to $1$!',
          whyTanglish: 'Rendu equations-a add panna numerator = denominator aagi full-aa cancel aayidum — verum $\\int 1\\,dx$ dhaan micham!',
          marks: 1.5,
          markingTag: '+1.5 Marks · Adding (1)+(2) to Simplify',
        },
        {
          stepNumber: 4,
          title: 'Integrate and Divide by 2',
          math: '2I = \\Big[x\\Big]_0^{\\pi/2} = \\frac{\\pi}{2} \\implies I = \\frac{\\pi}{4}.',
          whyEnglish: 'Do NOT forget to divide by $2$ at the end — students lose 0.5 mark leaving $2I = \\pi/2$!',
          whyTanglish: 'Last step alert: $2I = \\frac{\\pi}{2}$ la nippaattidhaadheenga! 2-aala divide panni $I = \\frac{\\pi}{4}$ nu finish pannunga.',
          marks: 1,
          markingTag: '+1 Mark · Final Value I = π/4',
        },
      ],
    },
    miniCheck: [
      {
        id: 'ch7-q1',
        prompt: 'What is the instant opening move for $\\int e^x \\left(\\frac{1}{x} - \\frac{1}{x^2}\\right) dx$?',
        options: [
          'Recognize $\\int e^x[f(x) + f\'(x)]dx = e^x f(x) + C$ with $f(x) = \\frac{1}{x}$',
          'Apply partial fractions on $1/x^2$',
          'Substitute $x = \\tan\\theta$',
          'Apply King’s Property',
        ],
        correctIndex: 0,
        explanation: 'Since $\\frac{d}{dx}(\\frac{1}{x}) = -\\frac{1}{x^2}$, the integral evaluates immediately to $\\frac{e^x}{x} + C$.',
      },
      {
        id: 'ch7-q2',
        prompt: 'Evaluate $\\int_{-\\pi/2}^{\\pi/2} \\sin^7 x\\,dx$ using definite integral properties.',
        options: ['$2$', '$\\pi$', '$0$', '$1/7$'],
        correctIndex: 2,
        explanation: 'Symmetric limits $[-a, a]$ with an ODD function $f(-x) = \\sin^7(-x) = -\\sin^7 x$ immediately gives $0$.',
      },
    ],
  },

  {
    id: 'ch8-aoi',
    number: 8,
    title: 'Application of Integrals',
    shortTitle: 'App. of Integrals',
    unitId: 'calculus',
    approxMarks: 5,
    examPriority: 'Must-Score',
    visualizer: 'aoi',
    syllabusIn: [
      'Area under simple curves: lines, circles ($x^2+y^2=a^2$), parabolas ($y^2=4ax$ or $x^2=4ay$), ellipses ($\\frac{x^2}{a^2}+\\frac{y^2}{b^2}=1$)',
      'Area bounded by a curve and coordinate axes / vertical lines $x=a, x=b$ (strictly single-curve regions in 2026–27!)',
    ],
    syllabusDeleted: [
      'Area between two intersecting complex curves (e.g., two circles or parabola & circle — removed! Focus on single curves & line cuts).',
    ],
    intuition: {
      hookTitle: 'Measuring curved floorplans by slicing them into paper-thin vertical strips',
      englishAnalogy:
        'You know how to find the area of a rectangle ($\\text{height} \\times \\text{width}$), but how do you find the exact area inside an oval stadium (ellipse)? Slice it into vertical paper strips of height $y$ and razor-thin width $dx$, then integrate $y\\,dx$ from left wall to right wall!',
      englishCore:
        'In CBSE, **1 single formula** wins 90% of AOI 5-mark questions: $\\int \\sqrt{a^2 - x^2}\\,dx = \\frac{x}{2}\\sqrt{a^2-x^2} + \\frac{a^2}{2}\\sin^{-1}\\left(\\frac{x}{a}\\right)$. Always draw a neat rough sketch with shaded region and symmetry factor (e.g., $4 \\times$ First Quadrant)!',
      tanglishAnalogy:
        'Circle illa Ellipse-oda area kandupudikka oru vertical strip ($y \\cdot dx$) cut panni $0$ to $a$ integrate panna podhum! 4 quadrants symmetry irundhaa, first quadrant mattum kandupudichu $4$-aala multiply pannidunga.',
      tanglishCore:
        'Board exam-la 5/5 marks vaanga 3 things mandatory: (1) Neat shaded rough diagram (+1 Mark!), (2) $\\int \\sqrt{a^2-x^2}\\,dx$ formula mistake illama ezhudhu, (3) Last-la **"sq. units"** nu unit ezhudha marakkaadha!',
      openingMoveRule:
        'Step 1: Sketch the curve & shade the required region. Step 2: Solve for $y$ in terms of $x$ (or $x$ in terms of $y$). Step 3: Set up symmetry multiplier $\\times \\int_a^b y\\,dx$.',
    },
    keyFormulas: [
      {
        label: 'The Golden Circle / Ellipse Integral',
        latex: '\\int \\sqrt{a^2 - x^2}\\,dx = \\frac{x}{2}\\sqrt{a^2 - x^2} + \\frac{a^2}{2}\\sin^{-1}\\left(\\frac{x}{a}\\right) + C',
        note: 'Memorize cold — used in almost every 5-mark AOI question',
      },
      {
        label: 'Vertical vs Horizontal Strip',
        latex: 'A = \\int_{x=a}^{x=b} |y|\\,dx \\quad \\text{or} \\quad A = \\int_{y=c}^{y=d} |x|\\,dy',
        note: 'Always check if curve dips below x-axis (split at x-intercepts)',
      },
      {
        label: 'Instant Sanity-Check Answers',
        latex: '\\text{Circle } x^2+y^2=r^2 \\Rightarrow \\pi r^2, \\quad \\text{Ellipse } \\frac{x^2}{a^2}+\\frac{y^2}{b^2}=1 \\Rightarrow \\pi ab',
        note: 'Verify your final integral matches the geometry formula!',
      },
    ],
    pyq: {
      yearTag: 'CBSE 2024 · 5 Marks (Guaranteed Single-Curve Region)',
      totalMarks: 5,
      questionText:
        'Using integration, find the area of the region bounded by the ellipse $\\frac{x^2}{16} + \\frac{y^2}{9} = 1$.',
      givenTrigger:
        'Standard ellipse $\\frac{x^2}{a^2} + \\frac{y^2}{b^2} = 1$ with $a = 4, b = 3$ $\\to$ Sketch 4 symmetric quadrants, express $y = \\frac{3}{4}\\sqrt{16 - x^2}$, and integrate $4\\int_0^4 y\\,dx$.',
      steps: [
        {
          stepNumber: 1,
          title: 'Sketch Ellipse & Express y in Terms of x',
          math: '\\text{Vertices: } (\\pm 4, 0), \\; (0, \\pm 3). \\quad \\text{In Q1: } y = \\frac{3}{4}\\sqrt{4^2 - x^2}.',
          whyEnglish: 'Drawing the shaded ellipse with intercepts $(\\pm 4, 0)$ and $(0, \\pm 3)$ earns a dedicated CBSE diagram mark.',
          whyTanglish: 'First neat-aa ellipse draw panni $(\\pm 4,0)$ and $(0,\\pm 3)$ mark pannunga. First quadrant-la $y$ positive, so $y = \\frac{3}{4}\\sqrt{16-x^2}$.',
          marks: 1,
          markingTag: '+1 Mark · Correct Shaded Sketch & y(x)',
        },
        {
          stepNumber: 2,
          title: 'Set Up the Definite Integral Using Symmetry',
          math: '\\text{Area} = 4 \\int_0^4 y\\,dx = 4 \\cdot \\frac{3}{4} \\int_0^4 \\sqrt{4^2 - x^2}\\,dx = 3 \\int_0^4 \\sqrt{4^2 - x^2}\\,dx.',
          whyEnglish: 'Exploiting 4-quadrant symmetry keeps limits clean from $0$ to $4$ and cancels the $4$ cleanly.',
          whyTanglish: '4 quadrants same area, so $4 \\times \\int_0^4$ podunga. $4$ and $\\frac{1}{4}$ cancel aagi clean-aa $3\\int_0^4$ varum!',
          marks: 1,
          markingTag: '+1 Mark · Symmetry Integral Setup',
        },
        {
          stepNumber: 3,
          title: 'Apply the Standard √(a² - x²) Formula',
          math: '\\text{Area} = 3 \\left[ \\frac{x}{2}\\sqrt{16 - x^2} + \\frac{16}{2}\\sin^{-1}\\left(\\frac{x}{4}\\right) \\right]_0^4.',
          whyEnglish: 'Substitute $a = 4$ into the golden integral formula carefully.',
          whyTanglish: 'Golden formula-la $a = 4$ podunga: $\\frac{x}{2}\\sqrt{16-x^2} + 8\\sin^{-1}(x/4)$.',
          marks: 1.5,
          markingTag: '+1.5 Marks · Correct Antiderivative',
        },
        {
          stepNumber: 4,
          title: 'Substitute Limits & Write "sq. units"',
          math: '\\text{Area} = 3 \\left[ (0 + 8\\sin^{-1}(1)) - (0 + 0) \\right] = 3 \\left(8 \\cdot \\frac{\\pi}{2}\\right) = 12\\pi \\text{ sq. units.}',
          whyEnglish: 'Sanity check: $\\pi a b = \\pi(4)(3) = 12\\pi$! Matches perfectly — write "sq. units" to avoid a 0.5 mark deduction.',
          whyTanglish: 'Check pannunga: $\\pi a b = 4 \\times 3 \\times \\pi = 12\\pi$! Correct match — "sq. units" kandippa ezhudhunga.',
          marks: 1.5,
          markingTag: '+1.5 Marks · Limits & Final Answer with Unit',
        },
      ],
    },
    miniCheck: [
      {
        id: 'ch8-q1',
        prompt: 'What is the area bounded by $y = x$, the $x$-axis, and the vertical lines $x = -1$ and $x = 2$?',
        options: ['$\\frac{3}{2}$ sq. units', '$\\frac{5}{2}$ sq. units', '$\\frac{1}{2}$ sq. units', '$2$ sq. units'],
        correctIndex: 1,
        explanation: 'Watch the sign! From $-1$ to $0$ the line is below the $x$-axis (area = $\\frac{1}{2}$), and from $0$ to $2$ it is above (area = $2$). Total area = $\\frac{1}{2} + 2 = \\frac{5}{2}$ sq. units.',
      },
      {
        id: 'ch8-q2',
        prompt: 'Using integration, the area enclosed by $x^2 + y^2 = 9$ must match which sanity-check value?',
        options: ['$3\\pi$ sq. units', '$6\\pi$ sq. units', '$9\\pi$ sq. units', '$81\\pi$ sq. units'],
        correctIndex: 2,
        explanation: 'Radius $r = \\sqrt{9} = 3$, so total area $= \\pi r^2 = 9\\pi$ sq. units.',
      },
    ],
  },

  {
    id: 'ch9-diffeq',
    number: 9,
    title: 'Differential Equations',
    shortTitle: 'Differential Eqns',
    unitId: 'calculus',
    approxMarks: 5,
    examPriority: 'Must-Score',
    visualizer: 'diffeq',
    syllabusIn: [
      'Order and Degree of a Differential Equation (1-mark MCQ staple!)',
      'Variable Separable method',
      'Homogeneous Differential Equations ($y = vx \\implies \\frac{dy}{dx} = v + x\\frac{dv}{dx}$)',
      'Linear Differential Equations: $\\frac{dy}{dx} + Py = Q$ (and $\\frac{dx}{dy} + Px = Q$) with Integrating Factor $\\text{IF} = e^{\\int P\\,dx}$',
    ],
    syllabusDeleted: [
      'Formation of differential equations by eliminating arbitrary constants (deleted!)',
    ],
    intuition: {
      hookTitle: 'Given a map of slopes at every point, reconstruct the exact curve that glides through them',
      englishAnalogy:
        'Imagine dropping a paper boat into a river where arrows show the water’s direction at every spot (a slope field). Solving a Differential Equation means finding the exact path $y(x)$ the boat traces; the initial condition $y(x_0) = y_0$ tells you which dock you dropped the boat from (fixing constant $C$).',
      englishCore:
        'Every CBSE DE solving question belongs to **exactly one of 3 buckets**: (1) Can $x$ and $y$ split cleanly? (**Variable Separable**). (2) Do all terms have the same total degree or contain $y/x$? (**Homogeneous: put $y = vx$**). (3) Does $y$ appear linearly with $\\frac{dy}{dx}$? (**Linear DE: find $\\text{IF} = e^{\\int P\\,dx}$**).',
      tanglishAnalogy:
        'Oru river-la water flow direction mattum theriyum — boat enga pogum nu path kandupudikkuradhu dhaan Differential Equation! Particular solution na boat-a exact-aa enga drop pannom ($x_0, y_0$) nu pottu constant $C$ kandupudikkuradhu.',
      tanglishCore:
        'Linear DE romba scoring bro: $\\frac{dy}{dx} + Py = Q$ form-ku kondu vaa -> $\\text{IF} = e^{\\int P\\,dx}$ podu -> Direct solution formula: $y \\cdot (\\text{IF}) = \\int Q \\cdot (\\text{IF})\\,dx + C$!',
      openingMoveRule:
        'Check Degree trap first: if a derivative sits inside $\\sin(y\')$, $e^{y\'}$, or $\\log(y\')$, Degree is **NOT DEFINED**! For solving, always divide by the coefficient of $\\frac{dy}{dx}$ first.',
    },
    keyFormulas: [
      {
        label: 'Linear DE (Type 1 — Most Common)',
        latex: '\\frac{dy}{dx} + P(x)y = Q(x) \\implies \\text{IF} = e^{\\int P\\,dx}, \\quad y\\cdot(\\text{IF}) = \\int Q\\cdot(\\text{IF})\\,dx + C',
        note: 'Also remember Type 2: dx/dy + P(y)x = Q(y) when x is linear!',
      },
      {
        label: 'Homogeneous Substitution',
        latex: 'y = vx \\implies \\frac{dy}{dx} = v + x\\frac{dv}{dx}',
        note: 'Separates variables v and x cleanly; substitute v = y/x at the end',
      },
      {
        label: 'Exponent-Log Simplifier',
        latex: 'e^{\\ln f(x)} = f(x), \\quad e^{k\\ln x} = x^k, \\quad e^{-\\ln x} = \\frac{1}{x}',
        note: 'Used in 90% of Integrating Factor calculations',
      },
    ],
    pyq: {
      yearTag: 'CBSE 2024 · 5 Marks (Linear DE + Particular Solution)',
      totalMarks: 5,
      questionText:
        'Find the particular solution of the differential equation $\\frac{dy}{dx} + y\\cot x = 2x + x^2\\cot x$ ($x \\neq 0$), given that $y = 0$ when $x = \\frac{\\pi}{2}$.',
      givenTrigger:
        'Single $y$ paired with $\\frac{dy}{dx}$ $\\to$ Instant Linear DE! Identify $P = \\cot x$ and $Q = 2x + x^2\\cot x$, then compute $\\text{IF} = e^{\\int \\cot x\\,dx}$.',
      steps: [
        {
          stepNumber: 1,
          title: 'Identify Linear DE Form, P(x) and Q(x)',
          math: '\\frac{dy}{dx} + P(x)y = Q(x) \\implies P(x) = \\cot x, \\quad Q(x) = 2x + x^2\\cot x.',
          whyEnglish: 'Explicitly writing $P(x)$ and $Q(x)$ proves you recognized the Linear DE form immediately.',
          whyTanglish: 'Already standard form-la irukku! $y$ pakkathula irukura $\\cot x$ dhaan $P$, RHS full-aa $Q$.',
          marks: 0.5,
          markingTag: '+0.5 Mark · Identifying P and Q',
        },
        {
          stepNumber: 2,
          title: 'Calculate the Integrating Factor (IF)',
          math: '\\text{IF} = e^{\\int \\cot x\\,dx} = e^{\\ln|\\sin x|} = \\sin x.',
          whyEnglish: 'Remember $\\int \\cot x\\,dx = \\ln|\\sin x|$, and $e^{\\ln u} = u$ cleanly simplifies $\\text{IF} = \\sin x$.',
          whyTanglish: '$\\int \\cot x\\,dx = \\ln|\\sin x|$. $e$ and $\\ln$ cancel aagi clean-aa $\\text{IF} = \\sin x$ vandhudum!',
          marks: 1.5,
          markingTag: '+1.5 Marks · Integrating Factor = sin x',
        },
        {
          stepNumber: 3,
          title: 'Apply General Solution Formula & Spot Exact Derivative!',
          math: 'y\\cdot\\sin x = \\int (2x + x^2\\cot x)\\sin x\\,dx + C = \\int (2x\\sin x + x^2\\cos x)\\,dx + C \\\\ \\text{Notice } \\frac{d}{dx}(x^2\\sin x) = 2x\\sin x + x^2\\cos x \\implies y\\sin x = x^2\\sin x + C.',
          whyEnglish: 'Spot the hidden Product Rule! $(2x\\sin x + x^2\\cos x)$ is literally the derivative of $x^2\\sin x$ (or integrate $2x\\sin x$ by parts and watch $x^2\\cos x$ cancel!).',
          whyTanglish: 'Smart trick: $\\cot x \\cdot \\sin x = \\cos x$. Ulla paatha $2x\\sin x + x^2\\cos x$ direct-aa $\\frac{d}{dx}(x^2\\sin x)$! Instant integration!',
          marks: 2,
          markingTag: '+2 Marks · General Solution y·sin x = x²sin x + C',
        },
        {
          stepNumber: 4,
          title: 'Substitute y = 0 at x = π/2 to Find C',
          math: '0 \\cdot \\sin\\frac{\\pi}{2} = \\left(\\frac{\\pi}{2}\\right)^2 \\sin\\frac{\\pi}{2} + C \\implies C = -\\frac{\\pi^2}{4}. \\\\ \\therefore y = x^2 - \\frac{\\pi^2}{4\\sin x} \\; \\left(\\text{or } y = x^2 - \\frac{\\pi^2}{4}\\csc x\\right).',
          whyEnglish: 'Never stop at the general solution when an initial value is given — finding $C$ carries a full mark.',
          whyTanglish: '$y=0, x=\\frac{\\pi}{2}$ substitute panna $C = -\\frac{\\pi^2}{4}$ kedaikkum. Adha thirumba equation-la potta particular solution complete!',
          marks: 1,
          markingTag: '+1 Mark · Value of C & Particular Solution',
        },
      ],
    },
    miniCheck: [
      {
        id: 'ch9-q1',
        prompt: 'What are the Order and Degree of $\\frac{d^2y}{dx^2} + \\cos\\left(\\frac{dy}{dx}\\right) = 0$?',
        options: [
          'Order 2, Degree 1',
          'Order 2, Degree Not Defined',
          'Order 1, Degree 2',
          'Order 2, Degree 0',
        ],
        correctIndex: 1,
        explanation: 'Highest derivative is $\\frac{d^2y}{dx^2}$ (Order = 2), but because $\\frac{dy}{dx}$ is trapped inside $\\cos(\\cdot)$, it is not a polynomial in derivatives — Degree is Not Defined!',
      },
      {
        id: 'ch9-q2',
        prompt: 'What is the Integrating Factor of $x\\frac{dy}{dx} - y = 2x^2$?',
        options: ['$x$', '$-x$', '$\\frac{1}{x}$', '$e^{-x}$'],
        correctIndex: 2,
        explanation: 'First divide by $x$: $\\frac{dy}{dx} - \\frac{1}{x}y = 2x$. So $P = -\\frac{1}{x}$ and $\\text{IF} = e^{\\int -\\frac{1}{x}dx} = e^{-\\ln x} = \\frac{1}{x}$.',
      },
    ],
  },

  {
    id: 'ch10-vectors',
    number: 10,
    title: 'Vector Algebra',
    shortTitle: 'Vector Algebra',
    unitId: 'vectors-3d',
    approxMarks: 7,
    examPriority: 'Must-Score',
    visualizer: 'vectors',
    syllabusIn: [
      'Magnitude, direction cosines/ratios, unit vector $\\hat{a} = \\frac{\\vec{a}}{|\\vec{a}|}$',
      'Dot (Scalar) Product: angle, perpendicularity ($\\vec{a}\\cdot\\vec{b}=0$), Projection of $\\vec{a}$ on $\\vec{b}$',
      'Cross (Vector) Product: perpendicular unit vector $\\pm\\frac{\\vec{a}\\times\\vec{b}}{|\\vec{a}\\times\\vec{b}|}$, Area of triangle & parallelogram',
    ],
    syllabusDeleted: [
      'Scalar Triple Product $[\\vec{a}\\;\\vec{b}\\;\\vec{c}]$ (completely deleted!)',
    ],
    intuition: {
      hookTitle: 'Arrows in 3D space: Dot checks alignment, Cross builds a perpendicular pillar & area',
      englishAnalogy:
        'Imagine two flashlights $\\vec{a}$ and $\\vec{b}$ shining in a room. The **Dot Product** $\\vec{a}\\cdot\\vec{b}$ measures how much they point in the same direction (shadow / projection — zero when at $90^\\circ$). The **Cross Product** $\\vec{a}\\times\\vec{b}$ pops out a brand-new arrow pointing straight up perpendicular to BOTH, whose length equals the exact area of the parallelogram they span!',
      englishCore:
        'Four formulas deliver 95% of CBSE Vector marks: (1) Perpendicular check $\\vec{a}\\cdot\\vec{b}=0$, (2) Projection of $\\vec{a}$ ON $\\vec{b}$ = $\\frac{\\vec{a}\\cdot\\vec{b}}{|\\vec{b}|}$ (divide by the vector AFTER the word "on"!), (3) Unit vector $\\perp$ to both = $\\pm\\frac{\\vec{a}\\times\\vec{b}}{|\\vec{a}\\times\\vec{b}|}$, (4) Area of parallelogram = $|\\vec{a}\\times\\vec{b}|$ (adjacent sides) or $\\frac{1}{2}|\\vec{d}_1\\times\\vec{d}_2|$ (diagonals!).',
      tanglishAnalogy:
        'Dot product na "shadow check" — rendu vectors $90^\\circ$-la irundha shadow zero, so $\\vec{a}\\cdot\\vec{b}=0$. Cross product na rendu vectors-kum perpendicular-aa mela ezhumbura pudhu arrow, adhodha length dhaan parallelogram area!',
      tanglishCore:
        'Projection question-la easy mnemonic: **"Projection of $\\vec{a}$ ON $\\vec{b}$"** — yaar "ON"-ku appuram varangalo avangalaala dhaan divide pannanum: $\\frac{\\vec{a}\\cdot\\vec{b}}{|\\vec{b}|}$! Diagonals kuduthaa $\\frac{1}{2}$ poda marakkaadheenga!',
      openingMoveRule:
        'See "$\\vec{a} + \\vec{b} + \\vec{c} = \\vec{0}$" and asked for $\\vec{a}\\cdot\\vec{b} + \\vec{b}\\cdot\\vec{c} + \\vec{c}\\cdot\\vec{a}$? Immediately square both sides: $|\\vec{a}+\\vec{b}+\\vec{c}|^2 = 0$!',
    },
    keyFormulas: [
      {
        label: 'Projection & Angle (Dot Product)',
        latex: '\\text{Proj of } \\vec{a} \\text{ on } \\vec{b} = \\frac{\\vec{a}\\cdot\\vec{b}}{|\\vec{b}|}, \\qquad \\cos\\theta = \\frac{\\vec{a}\\cdot\\vec{b}}{|\\vec{a}||\\vec{b}|}',
        note: 'Perpendicular ⇔ a · b = 0',
      },
      {
        label: 'Perpendicular Unit Vector & Areas',
        latex: '\\hat{n} = \\pm\\frac{\\vec{a}\\times\\vec{b}}{|\\vec{a}\\times\\vec{b}|}, \\quad \\text{Area}_{\\triangle} = \\frac{1}{2}|\\overrightarrow{AB}\\times\\overrightarrow{AC}|, \\quad \\text{Area}_{\\text{diag}} = \\frac{1}{2}|\\vec{d}_1\\times\\vec{d}_2|',
        note: 'Adjacent sides of parallelogram: |a × b| (no 1/2)',
      },
      {
        label: 'Lagrange Identity',
        latex: '|\\vec{a}\\times\\vec{b}|^2 + (\\vec{a}\\cdot\\vec{b})^2 = |\\vec{a}|^2|\\vec{b}|^2',
        note: 'Connects dot and cross magnitudes in 1 step',
      },
    ],
    pyq: {
      yearTag: 'CBSE 2024 · 3 Marks (Perpendicular Unit Vector & Area)',
      totalMarks: 3,
      questionText:
        'Find a unit vector perpendicular to each of the vectors $\\vec{a} + \\vec{b}$ and $\\vec{a} - \\vec{b}$, where $\\vec{a} = 3\\hat{i} + 2\\hat{j} + 2\\hat{k}$ and $\\vec{b} = \\hat{i} + 2\\hat{j} - 2\\hat{k}$.',
      givenTrigger:
        'Whenever you read "unit vector perpendicular to BOTH $\\vec{u}$ and $\\vec{v}$" $\\to$ Compute $\\vec{u} \\times \\vec{v}$ via determinant, then divide by $|\\vec{u}\\times\\vec{v}|$ with $\\pm$!',
      steps: [
        {
          stepNumber: 1,
          title: 'Compute u = a + b and v = a - b',
          math: '\\vec{u} = \\vec{a}+\\vec{b} = 4\\hat{i} + 4\\hat{j} + 0\\hat{k}, \\qquad \\vec{v} = \\vec{a}-\\vec{b} = 2\\hat{i} + 0\\hat{j} + 4\\hat{k}.',
          whyEnglish: 'Always explicitly write $0\\hat{k}$ and $0\\hat{j}$ so you don’t misalign columns in the $3\\times 3$ cross-product determinant.',
          whyTanglish: 'Zero coefficients-a ($0\\hat{k}, 0\\hat{j}$) kandippa ezhudhunga — appodhaan determinant-la column maaraama irukkum.',
          marks: 0.5,
          markingTag: '+0.5 Mark · Finding u and v',
        },
        {
          stepNumber: 2,
          title: 'Compute Cross Product u × v via Determinant',
          math: '\\vec{u}\\times\\vec{v} = \\begin{vmatrix} \\hat{i} & \\hat{j} & \\hat{k} \\\\ 4 & 4 & 0 \\\\ 2 & 0 & 4 \\end{vmatrix} = 16\\hat{i} - 16\\hat{j} - 8\\hat{k}.',
          whyEnglish: 'Double-check the middle $\\hat{j}$ sign: $-\\hat{j}(16 - 0) = -16\\hat{j}$. Quick dot check: $(16,-16,-8)\\cdot(4,4,0) = 64 - 64 = 0$!',
          whyTanglish: 'Middle $\\hat{j}$-ku minus sign marakkaadha! Quick check: answer kooda $\\vec{u}$ dot panna $64 - 64 = 0$ varudhu, 100% correct!',
          marks: 1.5,
          markingTag: '+1.5 Marks · Cross Product u × v',
        },
        {
          stepNumber: 3,
          title: 'Divide by Magnitude |u × v| (Include ±)',
          math: '|\\vec{u}\\times\\vec{v}| = \\sqrt{16^2 + (-16)^2 + (-8)^2} = 8\\sqrt{4 + 4 + 1} = 24. \\\\ \\hat{n} = \\pm\\frac{16\\hat{i} - 16\\hat{j} - 8\\hat{k}}{24} = \\pm\\left(\\frac{2}{3}\\hat{i} - \\frac{2}{3}\\hat{j} - \\frac{1}{3}\\hat{k}\\right).',
          whyEnglish: 'Pulling out the common factor $8$ before squaring avoids large arithmetic and guarantees exact simplification.',
          whyTanglish: 'Common factor $8$ veliya edutha $\\sqrt{4+4+1}=3$, so magnitude $= 24$. Unit vector-ku $\\pm$ podunga!',
          marks: 1,
          markingTag: '+1 Mark · Magnitude & Unit Vector ±',
        },
      ],
    },
    miniCheck: [
      {
        id: 'ch10-q1',
        prompt: 'What is the projection of $\\vec{a} = 2\\hat{i} + 3\\hat{j} + 2\\hat{k}$ on $\\vec{b} = \\hat{i} + 2\\hat{j} + \\hat{k}$?',
        options: ['$\\frac{10}{\\sqrt{6}}$', '$\\frac{10}{\\sqrt{17}}$', '$\\frac{6}{\\sqrt{17}}$', '$10$'],
        correctIndex: 0,
        explanation: 'Projection of $\\vec{a}$ ON $\\vec{b}$ $= \\frac{\\vec{a}\\cdot\\vec{b}}{|\\vec{b}|} = \\frac{2(1)+3(2)+2(1)}{\\sqrt{1^2+2^2+1^2}} = \\frac{10}{\\sqrt{6}}$.',
      },
      {
        id: 'ch10-q2',
        prompt: 'If $\\vec{a}, \\vec{b}, \\vec{c}$ are unit vectors such that $\\vec{a} + \\vec{b} + \\vec{c} = \\vec{0}$, what is $\\vec{a}\\cdot\\vec{b} + \\vec{b}\\cdot\\vec{c} + \\vec{c}\\cdot\\vec{a}$?',
        options: ['$3$', '$-3$', '$-\\frac{3}{2}$', '$0$'],
        correctIndex: 2,
        explanation: 'Squaring gives $|\\vec{a}|^2+|\\vec{b}|^2+|\\vec{c}|^2 + 2(\\sum \\vec{a}\\cdot\\vec{b}) = 0 \\Rightarrow 3 + 2(\\sum \\vec{a}\\cdot\\vec{b}) = 0 \\Rightarrow -\\frac{3}{2}$.',
      },
    ],
  },

  {
    id: 'ch11-3d',
    number: 11,
    title: 'Three-Dimensional Geometry',
    shortTitle: '3D Geometry (Lines)',
    unitId: 'vectors-3d',
    approxMarks: 7,
    examPriority: 'Must-Score',
    visualizer: 'geometry3d',
    syllabusIn: [
      'Direction Cosines ($l^2+m^2+n^2=1$) & Direction Ratios of a line',
      'Vector & Cartesian Equation of a Line in Space (convert standard form carefully!)',
      'Angle between two lines: $\\cos\\theta = \\left|\\frac{\\vec{b}_1\\cdot\\vec{b}_2}{|\\vec{b}_1||\\vec{b}_2|}\\right|$',
      'Shortest Distance between Skew Lines & Parallel Lines (Guaranteed 5 Marks!)',
      'Foot of Perpendicular & Image of a Point in a Line (High-Yield 5 Marks!)',
    ],
    syllabusDeleted: [
      'ALL Planes topics (equation of plane, line-plane angle, distance of point from plane, coplanarity via plane — 100% DELETED!)',
    ],
    intuition: {
      hookTitle: 'What skew lines look like inside your bedroom — and the vertical ladder between them',
      englishAnalogy:
        'Look at the room you are sitting in right now! Imagine a curtain rod running left-to-right along the top of the front wall, and a floor baseboard running front-to-back along the right wall. They are **not parallel**, yet they **never meet**! Those are **Skew Lines**. The shortest distance between them is the exact height of the vertical pillar perpendicular to BOTH lines.',
      englishCore:
        'Since Planes are 100% deleted, CBSE almost guarantees a 5-mark question from just **two blueprints**: (1) **Shortest Distance between Skew Lines** $d = \\left|\\frac{(\\vec{a}_2-\\vec{a}_1)\\cdot(\\vec{b}_1\\times\\vec{b}_2)}{|\\vec{b}_1\\times\\vec{b}_2|}\\right|$, or (2) **Foot of Perpendicular & Image of a Point in a Line** (write general point $Q(\\lambda)$, set $\\overrightarrow{PQ}\\cdot\\vec{b}=0$, solve $\\lambda$!).',
      tanglishAnalogy:
        'Unga room-a paaru machan: ceiling-la oru wire left-to-right pogudhu, floor-la innoru wire front-to-back pogudhu. Rendu parallel-um illa, intersect-um aagaadhu — adhaan **Skew Lines**! Andha rendu wires naduvula straight-aa nikkura shortest ladder height dhaan Shortest Distance!',
      tanglishCore:
        'Cartesian equation paatha udane oru trap check pannu: $\\frac{x-x_1}{a} = \\frac{y-y_1}{b} = \\frac{z-z_1}{c}$ form-la $x, y, z$ coefficient **+1** aa irukkanum! $\\frac{1-x}{3}$ irundhaa $\\frac{x-1}{-3}$ nu maathiittu dhaan $\\vec{b}$ edukkanum!',
      openingMoveRule:
        'Before picking $\\vec{a}_1, \\vec{b}_1, \\vec{a}_2, \\vec{b}_2$, verify if $\\vec{b}_1$ and $\\vec{b}_2$ are proportional (parallel)! If parallel, $\\vec{b}_1\\times\\vec{b}_2 = \\vec{0}$, so switch to the Parallel Lines formula $d = \\frac{|(\\vec{a}_2-\\vec{a}_1)\\times\\vec{b}|}{|\\vec{b}|}$.',
    },
    keyFormulas: [
      {
        label: 'Shortest Distance (Skew Lines — 5M Gold)',
        latex: 'd = \\left| \\frac{(\\vec{a}_2 - \\vec{a}_1) \\cdot (\\vec{b}_1 \\times \\vec{b}_2)}{|\\vec{b}_1 \\times \\vec{b}_2|} \\right|',
        note: 'If d = 0, the lines intersect!',
      },
      {
        label: 'Shortest Distance (Parallel Lines)',
        latex: 'd = \\frac{|(\\vec{a}_2 - \\vec{a}_1) \\times \\vec{b}|}{|\\vec{b}|}',
        note: 'Use when b₂ = k·b₁ (same direction vector b)',
      },
      {
        label: 'Foot of Perpendicular & Image Formula',
        latex: '\\overrightarrow{PQ} \\cdot \\vec{b} = 0 \\implies \\text{Foot } Q, \\qquad \\text{Image } P\' = 2Q - P',
        note: 'Q is the midpoint of P and its mirror image P\'',
      },
    ],
    pyq: {
      yearTag: 'CBSE 2024 · 5 Marks (Guaranteed Skew Lines Shortest Distance)',
      totalMarks: 5,
      questionText:
        'Find the shortest distance between the lines $\\vec{r} = (\\hat{i} + 2\\hat{j} + \\hat{k}) + \\lambda(\\hat{i} - \\hat{j} + \\hat{k})$ and $\\vec{r} = (2\\hat{i} - \\hat{j} - \\hat{k}) + \\mu(2\\hat{i} + \\hat{j} + 2\\hat{k})$.',
      givenTrigger:
        'Two non-parallel lines in vector form $\\vec{r} = \\vec{a}_1 + \\lambda\\vec{b}_1$ and $\\vec{r} = \\vec{a}_2 + \\mu\\vec{b}_2$ $\\to$ Write formula immediately (+1M), find $\\vec{a}_2 - \\vec{a}_1$, find $\\vec{b}_1\\times\\vec{b}_2$, dot & divide!',
      steps: [
        {
          stepNumber: 1,
          title: 'Extract a₁, b₁, a₂, b₂ and State Formula',
          math: '\\vec{a}_1 = (1, 2, 1), \\; \\vec{b}_1 = (1, -1, 1); \\quad \\vec{a}_2 = (2, -1, -1), \\; \\vec{b}_2 = (2, 1, 2). \\\\ d = \\left|\\frac{(\\vec{a}_2 - \\vec{a}_1)\\cdot(\\vec{b}_1\\times\\vec{b}_2)}{|\\vec{b}_1\\times\\vec{b}_2|}\\right|.',
          whyEnglish: 'Writing the vectors and the exact formula first secures 1 full step mark before any heavy arithmetic.',
          whyTanglish: 'First $\\vec{a}_1, \\vec{b}_1, \\vec{a}_2, \\vec{b}_2$ eduthu ezhudhi, formula-va box pottu kaattidunga — instant +1 mark!',
          marks: 1,
          markingTag: '+1 Mark · Vectors & Formula',
        },
        {
          stepNumber: 2,
          title: 'Compute (a₂ - a₁)',
          math: '\\vec{a}_2 - \\vec{a}_1 = (2-1)\\hat{i} + (-1-2)\\hat{j} + (-1-1)\\hat{k} = \\hat{i} - 3\\hat{j} - 2\\hat{k}.',
          whyEnglish: 'Subtract component-wise carefully: watch double negatives.',
          whyTanglish: 'Component by component subtract pannunga: $(1, -3, -2)$.',
          marks: 0.5,
          markingTag: '+0.5 Mark · (a₂ - a₁)',
        },
        {
          stepNumber: 3,
          title: 'Compute Cross Product b₁ × b₂ & Its Magnitude',
          math: '\\vec{b}_1 \\times \\vec{b}_2 = \\begin{vmatrix} \\hat{i} & \\hat{j} & \\hat{k} \\\\ 1 & -1 & 1 \\\\ 2 & 1 & 2 \\end{vmatrix} = -3\\hat{i} + 0\\hat{j} + 3\\hat{k}. \\\\ |\\vec{b}_1 \\times \\vec{b}_2| = \\sqrt{(-3)^2 + 0^2 + 3^2} = \\sqrt{18} = 3\\sqrt{2}.',
          whyEnglish: 'Verify your cross product: $(-3,0,3)\\cdot(1,-1,1) = -3+3=0$ and $(-3,0,3)\\cdot(2,1,2) = -6+6=0$. Zero error guaranteed!',
          whyTanglish: 'Cross product $(-3,0,3)$ correct-aa nu 2 seconds-la check pannalam: $\\vec{b}_1$ kooda dot panna $-3+3=0$!',
          marks: 2,
          markingTag: '+2 Marks · b₁ × b₂ & Magnitude',
        },
        {
          stepNumber: 4,
          title: 'Dot Product & Final Distance (with "units")',
          math: '(\\vec{a}_2 - \\vec{a}_1)\\cdot(\\vec{b}_1\\times\\vec{b}_2) = (1)(-3) + (-3)(0) + (-2)(3) = -9. \\\\ d = \\left|\\frac{-9}{3\\sqrt{2}}\\right| = \\frac{3}{\\sqrt{2}} = \\frac{3\\sqrt{2}}{2} \\text{ units.}',
          whyEnglish: 'Take the absolute value (distance is never negative!) and rationalize the denominator.',
          whyTanglish: 'Modulus irukura naala minus pooidum! Rationalize panni $\\frac{3\\sqrt{2}}{2}$ units nu finish pannunga — 5/5 marks!',
          marks: 1.5,
          markingTag: '+1.5 Marks · Dot Product & Final Distance',
        },
      ],
    },
    miniCheck: [
      {
        id: 'ch11-q1',
        prompt: 'What are the direction ratios of the line $\\frac{2x - 1}{3} = \\frac{4 - y}{2} = \\frac{z + 1}{1}$?',
        options: ['$3, 2, 1$', '$\\frac{3}{2}, -2, 1$', '$3, -2, 1$', '$2, -1, 1$'],
        correctIndex: 1,
        explanation: 'Rewrite with $+1$ coefficients on $x, y, z$: $\\frac{x - 1/2}{3/2} = \\frac{y - 4}{-2} = \\frac{z + 1}{1}$. Thus direction ratios are $\\frac{3}{2}, -2, 1$ (or proportional $3, -4, 2$).',
      },
      {
        id: 'ch11-q2',
        prompt: 'If a line makes angles $90^\\circ, 135^\\circ, 45^\\circ$ with the positive $x, y, z$ axes, what are its direction cosines?',
        options: [
          '$0, -\\frac{1}{\\sqrt{2}}, \\frac{1}{\\sqrt{2}}$',
          '$1, -\\frac{1}{\\sqrt{2}}, \\frac{1}{\\sqrt{2}}$',
          '$0, \\frac{1}{\\sqrt{2}}, \\frac{1}{\\sqrt{2}}$',
          '$0, -\\frac{1}{2}, \\frac{1}{2}$',
        ],
        correctIndex: 0,
        explanation: '$l = \\cos 90^\\circ = 0$, $m = \\cos 135^\\circ = -\\frac{1}{\\sqrt{2}}$, $n = \\cos 45^\\circ = \\frac{1}{\\sqrt{2}}$. Check: $l^2+m^2+n^2 = 0 + \\frac{1}{2} + \\frac{1}{2} = 1$.',
      },
    ],
  },

  {
    id: 'ch12-lpp',
    number: 12,
    title: 'Linear Programming',
    shortTitle: 'Linear Programming',
    unitId: 'lpp',
    approxMarks: 5,
    examPriority: 'Must-Score',
    visualizer: 'lpp',
    syllabusIn: [
      'Graphical solution of Linear Programming Problems (constraints are GIVEN directly in 2026–27!)',
      'Feasible and Infeasible regions (both Bounded and Unbounded)',
      'Corner Point Method to find Optimal Maximum / Minimum of $Z = ax + by$',
    ],
    syllabusDeleted: [
      'Formulating word-problem constraints (manufacturing/diet/transportation formulation removed — inequalities are given directly!)',
    ],
    intuition: {
      hookTitle: 'Every rule builds a fence; the highest or lowest profit ALWAYS hides at a fence corner!',
      englishAnalogy:
        'Imagine a fenced polygonal park where every point $(x, y)$ inside is a legal production plan, and the ground slopes smoothly upwards in one direction ($Z = ax + by$). Where is the highest point in a flat-sloped park? Always at one of the sharp **fence corners** — never in the middle!',
      englishCore:
        'This is the **EASIEST 5-mark gift** in the entire Thursday paper! Plot each line using intercepts $(x=0, y=0)$, test $(0,0)$ to decide which side to shade, locate ALL corner points algebraically, build the **Corner Point Table**, and — if the region is **Unbounded** — ALWAYS run the dotted open half-plane check ($ax+by > M$ or $< m$)!',
      tanglishAnalogy:
        'LPP na exam-la free 5 marks gift bro! Oru fenced ground ulla edha corner-la maximum profit kedaikkum nu check panradhu dhaan Corner Point Method — naduvula eppovum max/min varaadhu, corners-la mattum dhaan varum!',
      tanglishCore:
        'Oru mukkiyamaana check: Feasible region **Unbounded** (open-aa veliya pora maari) irundhaa, table-la kedaicha value-va direct-aa final answer nu sollaadha! Dotted line $ax + by < m$ (min-ku) or $> M$ (max-ku) plot panni feasible region kooda common point illa nu prove pannanum!',
      openingMoveRule:
        'Test $(0,0)$ in each inequality (if the line doesn’t pass through origin): True $\\implies$ shade TOWARD origin; False $\\implies$ shade AWAY from origin. Always solve intersecting lines algebraically for exact corner coordinates.',
    },
    keyFormulas: [
      {
        label: 'Corner Point Theorem',
        latex: '\\text{Optimal } Z = ax + by \\text{ occurs at a vertex } (x_i, y_i) \\text{ of the feasible polygon.}',
        note: 'If two adjacent corners tie, EVERY point on the segment joining them is optimal!',
      },
      {
        label: 'Unbounded Region Verification',
        latex: '\\text{For Min } m: \\text{ plot dotted } ax+by < m; \\quad \\text{For Max } M: \\text{ plot dotted } ax+by > M',
        note: 'No overlap with feasible region ⇒ Optimal exists; Overlap ⇒ NO optimal value!',
      },
    ],
    pyq: {
      yearTag: 'CBSE 2024 · 5 Marks (Guaranteed Graphical LPP)',
      totalMarks: 5,
      questionText:
        'Solve the following LPP graphically: Maximize $Z = 4x + y$ subject to $x + y \\le 50$, $3x + y \\le 90$, $x \\ge 0, y \\ge 0$.',
      givenTrigger:
        'Inequalities with $\\le$ and $x, y \\ge 0$ $\\to$ Bounded First-Quadrant Polygon! Find intercepts $\\to$ Shade $\\to$ Solve intersection $\\to$ Corner Point Table.',
      steps: [
        {
          stepNumber: 1,
          title: 'Find Axis Intercepts for Each Constraint Line',
          math: 'L_1: x + y = 50 \\to (50,0),\\;(0,50). \\qquad L_2: 3x + y = 90 \\to (30,0),\\;(0,90).',
          whyEnglish: 'Setting $x=0$ then $y=0$ gives two clean points to draw each line accurately on graph paper.',
          whyTanglish: 'Each line-kum $x=0$ pottu $y$ kandupudi, $y=0$ pottu $x$ kandupudi — 2 points podhum straight line varaiya!',
          marks: 1,
          markingTag: '+1 Mark · Intercept Tables',
        },
        {
          stepNumber: 2,
          title: 'Shade Feasible Region & Solve Intersection Point',
          math: '(0,0) \\text{ satisfies both } \\le \\text{ constraints} \\implies \\text{Shade towards origin in Q1.} \\\\ L_2 - L_1: 2x = 40 \\implies x = 20, \\; y = 30 \\implies B(20, 30).',
          whyEnglish: 'Never eyeball intersection points off a rough sketch — solve $L_1$ and $L_2$ simultaneously for exact coordinates.',
          whyTanglish: 'Origin $(0,0)$ rendulaiyum true, so origin side shade pannu. $L_1, L_2$ solve panna intersection $B(20, 30)$ confirm!',
          marks: 2,
          markingTag: '+2 Marks · Shaded Graph & Corner Points',
        },
        {
          stepNumber: 3,
          title: 'Build the Corner Point Evaluation Table',
          math: 'O(0,0): Z=0; \\quad A(30,0): Z=120; \\quad B(20,30): Z=110; \\quad C(0,50): Z=50.',
          whyEnglish: 'Evaluate $Z = 4x + y$ neatly at EVERY single vertex of the bounded feasible polygon $OABC$.',
          whyTanglish: 'Naalu corners-aiyum table-la pottu $Z = 4x + y$ calculate pannunga: $0, 120, 110, 50$.',
          marks: 1.5,
          markingTag: '+1.5 Marks · Corner Point Table',
        },
        {
          stepNumber: 4,
          title: 'State Final Optimal Value Clearly',
          math: '\\text{Since the feasible region is bounded, } Z_{\\max} = 120 \\text{ at } (x, y) = (30, 0).',
          whyEnglish: 'Explicitly mention "bounded" and state BOTH the maximum value ($120$) and the exact point $(30, 0)$.',
          whyTanglish: 'Bounded region nu mention panni, $Z_{\\max} = 120$ at $(30,0)$ nu clean-aa conclude pannunga — 5/5 marks!',
          marks: 0.5,
          markingTag: '+0.5 Mark · Final Statement (Value + Point)',
        },
      ],
    },
    miniCheck: [
      {
        id: 'ch12-q1',
        prompt: 'In an LPP, the objective function $Z = 3x + 6y$ attains the exact same maximum value $30$ at two adjacent corners $(10, 0)$ and $(2, 4)$. How many optimal solutions exist?',
        options: [
          'Only $2$ optimal solutions',
          'Infinitely many optimal solutions (every point on the segment joining $(10,0)$ and $(2,4)$)',
          'Zero optimal solutions',
          'Exactly $1$ optimal solution at the midpoint $(6, 2)$',
        ],
        correctIndex: 1,
        explanation: 'A classic CBSE 1-mark MCQ! When two adjacent vertices yield the same optimal value, every point on the connecting boundary segment is optimal.',
      },
      {
        id: 'ch12-q2',
        prompt: 'If a feasible region is UNBOUNDED and the lowest corner value is $m = 7$, how do you confirm whether $7$ is truly the minimum of $Z = 2x + y$?',
        options: [
          'Stop immediately — the lowest corner is always the minimum',
          'Plot the dotted open half-plane $2x + y < 7$ and verify it has NO point in common with the feasible region',
          'Plot $2x + y > 7$ and check if it overlaps',
          'Divide $7$ by the number of corners',
        ],
        correctIndex: 1,
        explanation: 'For unbounded regions, $m$ is a minimum IF AND ONLY IF the open half-plane $ax + by < m$ shares no points with the feasible region.',
      },
    ],
  },

  {
    id: 'ch13-probability',
    number: 13,
    title: 'Probability',
    shortTitle: 'Probability',
    unitId: 'probability',
    approxMarks: 8,
    examPriority: 'Must-Score',
    visualizer: 'probability',
    syllabusIn: [
      'Conditional Probability $P(A|B) = \\frac{P(A\\cap B)}{P(B)}$ & Multiplication Theorem',
      'Independent Events ($P(A\\cap B) = P(A)P(B)$) — watch "at least one" = $1 - P(\\text{none})$!',
      'Law of Total Probability & **Bayes’ Theorem** (Virtually Guaranteed 4M Case Study / 5M Question!)',
      'Probability Distribution of a Random Variable & Mean $E(X) = \\sum x_i p_i$',
    ],
    syllabusDeleted: [
      'Variance & Standard Deviation of Random Variables (deleted!)',
      'Bernoulli Trials & Binomial Distribution (completely deleted!)',
    ],
    intuition: {
      hookTitle: 'Working backward from a clue to find which cause actually happened (Bayes’ Detective Rule)',
      englishAnalogy:
        'Suppose two factories make laptops: Factory A makes 60% of them (2% defective) and Factory B makes 40% (5% defective). You pick up ONE laptop and discover it is **defective** (the clue $A$). Bayes’ Theorem simply calculates: "Given this clue happened, what fraction of all defective paths came from Factory A?"',
      englishCore:
        'Think of Bayes’ Theorem visually as a **2-stage Tree Diagram**: Multiply along each branch to get path probabilities. Put the **requested branch** on top (numerator) and the **sum of ALL branches leading to the clue** on the bottom (denominator)!',
      tanglishAnalogy:
        'Bayes’ Theorem oru detective game maari bro! Result already nadandhuduchu (e.g., red ball eduthachu / defective item vandhuduchu). Ippo reverse-la ketpaanga: "Idhu Bag 1-la irundhu vandhurukka enna chance?"',
      tanglishCore:
        'Super easy tree formula: **Numerator = Unakku venum-ngura single path**, **Denominator = Clue nadakka mudiyura ELLA paths-oda total**! First $E_1, E_2$ and $A$ define panni ezhudhinaale +1 mark guaranteed!',
      openingMoveRule:
        'In EVERY Bayes’ Theorem problem, ALWAYS write 3 lines first: "Let $E_1 =$ ..., $E_2 =$ ..., and let $A =$ [the observed event that ALREADY happened]." Then list $P(E_i)$ and $P(A|E_i)$ before writing the formula.',
    },
    keyFormulas: [
      {
        label: 'Bayes’ Theorem (5M / 4M Case Study Star)',
        latex: 'P(E_1|A) = \\frac{P(E_1)\\,P(A|E_1)}{P(E_1)\\,P(A|E_1) + P(E_2)\\,P(A|E_2)}',
        note: 'Extend denominator to E₃ if there are 3 causes',
      },
      {
        label: 'Conditional & Independent Events',
        latex: 'P(A|B) = \\frac{P(A\\cap B)}{P(B)}, \\qquad P(A\\cup B) = 1 - P(A\')P(B\') \\text{ (if independent)}',
        note: 'Independent ≠ Mutually Exclusive!',
      },
      {
        label: 'Probability Distribution & Mean',
        latex: '\\sum P(X=x_i) = 1, \\qquad \\text{Mean } E(X) = \\sum x_i\\,P(X=x_i)',
        note: 'Variance & Binomial Distribution are DELETED',
      },
    ],
    pyq: {
      yearTag: 'CBSE 2024 · 5 Marks (Classic Bayes’ Theorem)',
      totalMarks: 5,
      questionText:
        'Bag I contains 3 red and 4 black balls while Bag II contains 5 red and 6 black balls. One ball is drawn at random from one of the bags and it is found to be red. Find the probability that it was drawn from Bag II.',
      givenTrigger:
        '"It is found to be red" (observed clue $A$) + "Find probability it came from Bag II" (reverse cause $E_2$) $\\to$ 100% Bayes’ Theorem!',
      steps: [
        {
          stepNumber: 1,
          title: 'Define Events E₁, E₂, and A Explicitly',
          math: 'E_1: \\text{Bag I chosen}, \\quad E_2: \\text{Bag II chosen}, \\quad A: \\text{Drawing a Red ball.}',
          whyEnglish: 'CBSE evaluators award a dedicated mark just for clearly defining the partition events $E_1, E_2$ and clue event $A$.',
          whyTanglish: 'First $E_1, E_2, A$ clear-aa words-la define pannidunga — indha oru line-ke board-la step mark irukku!',
          marks: 1,
          markingTag: '+1 Mark · Defining Events E₁, E₂, A',
        },
        {
          stepNumber: 2,
          title: 'List Prior & Conditional Probabilities',
          math: 'P(E_1) = P(E_2) = \\frac{1}{2}, \\qquad P(A|E_1) = \\frac{3}{7}, \\qquad P(A|E_2) = \\frac{5}{11}.',
          whyEnglish: 'Bag I has $3+4=7$ balls ($3$ red); Bag II has $5+6=11$ balls ($5$ red). Both bags are equally likely ($1/2$).',
          whyTanglish: 'Bag 1 total 7 balls (3 red $\\to 3/7$), Bag 2 total 11 balls (5 red $\\to 5/11$). Rendu bag-kum equal chance $1/2$.',
          marks: 1,
          markingTag: '+1 Mark · Probabilities P(Eᵢ) & P(A|Eᵢ)',
        },
        {
          stepNumber: 3,
          title: 'State Bayes’ Theorem Formula',
          math: 'P(E_2|A) = \\frac{P(E_2)\\,P(A|E_2)}{P(E_1)\\,P(A|E_1) + P(E_2)\\,P(A|E_2)}.',
          whyEnglish: 'Always write the general symbolic formula before plugging in numbers to guarantee the formula mark.',
          whyTanglish: 'Numbers poduradhukku munnadi symbolic formula ezhudhunga — calculation slip aanaalum formula mark safe!',
          marks: 1,
          markingTag: '+1 Mark · Correct Bayes’ Formula',
        },
        {
          stepNumber: 4,
          title: 'Substitute & Simplify Cleanly',
          math: 'P(E_2|A) = \\frac{\\frac{1}{2}\\cdot\\frac{5}{11}}{\\frac{1}{2}\\cdot\\frac{3}{7} + \\frac{1}{2}\\cdot\\frac{5}{11}} = \\frac{\\frac{5}{11}}{\\frac{33 + 35}{77}} = \\frac{5}{11} \\times \\frac{77}{68} = \\frac{35}{68}.',
          whyEnglish: 'Cancel the common $\\frac{1}{2}$ immediately from top and bottom, then take LCM $77$ to get $\\frac{35}{68}$.',
          whyTanglish: 'Common $\\frac{1}{2}$ cancel pannittu LCM $77$ eduthaa clean-aa $\\frac{35}{68}$ vandhudum — 5/5 marks secured!',
          marks: 2,
          markingTag: '+2 Marks · Substitution & Final Answer 35/68',
        },
      ],
    },
    miniCheck: [
      {
        id: 'ch13-q1',
        prompt: 'A and B try independently to solve a problem with probabilities $\\frac{1}{2}$ and $\\frac{1}{3}$. What is the fastest formula for "the problem is solved" (at least one solves it)?',
        options: [
          '$\\frac{1}{2} + \\frac{1}{3}$',
          '$1 - P(A\')P(B\') = 1 - \\left(\\frac{1}{2}\\right)\\left(\\frac{2}{3}\\right) = \\frac{2}{3}$',
          '$\\frac{1}{2} \\times \\frac{1}{3} = \\frac{1}{6}$',
          '$\\frac{1}{2} - \\frac{1}{3}$',
        ],
        correctIndex: 1,
        explanation: '"At least one solves it" $= 1 - P(\\text{neither solves it}) = 1 - (1 - \\frac{1}{2})(1 - \\frac{1}{3}) = 1 - \\frac{1}{3} = \\frac{2}{3}$.',
      },
      {
        id: 'ch13-q2',
        prompt: 'If $P(A) = 0.4$, $P(B) = 0.8$, and $P(B|A) = 0.6$, what is $P(A \\cap B)$?',
        options: ['$0.24$', '$0.48$', '$0.32$', '$0.15$'],
        correctIndex: 0,
        explanation: 'By definition $P(B|A) = \\frac{P(A\\cap B)}{P(A)} \\implies P(A\\cap B) = P(B|A)\\cdot P(A) = 0.6 \\times 0.4 = 0.24$.',
      },
    ],
  },
];
