import { ChapterData } from '../types';

export const CHAPTERS_PART_1: ChapterData[] = [
  {
    id: 'ch1-relations',
    number: 1,
    title: 'Relations and Functions',
    shortTitle: 'Relations & Functions',
    unitId: 'relations-itf',
    approxMarks: 4,
    examPriority: 'Quick-Win',
    visualizer: 'relations',
    syllabusIn: [
      'Types of relations: Reflexive, Symmetric, Transitive, Equivalence relations',
      'Equivalence classes (e.g., [1] for a - b divisible by 2 or 3)',
      'One-one (injective) and Onto (surjective) functions (Bijective)',
    ],
    syllabusDeleted: [
      'Composition of functions (f o g)',
      'Invertible functions & inverse finding',
      'Binary operations (completely removed)',
    ],
    intuition: {
      hookTitle: 'Grouping people into identical clubs — and checking fair ticket assignments',
      englishAnalogy:
        'Imagine sorting students by birth month. Everyone shares a birth month with themselves (Reflexive), if Ravi matches Priya then Priya matches Ravi (Symmetric), and if Ravi matches Priya and Priya matches Karthik, all three match (Transitive). That 3-way fairness creates an Equivalence Relation.',
      englishCore:
        'A function $f: A \\to B$ is One-One if no two students share the same locker ($f(x_1)=f(x_2) \\Rightarrow x_1=x_2$), and Onto if zero lockers in set $B$ are left empty (Range = Codomain).',
      tanglishAnalogy:
        'Simple-aa sollanum na, oru class-la same birthday month irukura friends-a group panra maari dhaan Equivalence Relation! Oru aal avarukke match aaganum (Reflexive), A-B match na B-A-vum match aaganum (Symmetric), A-B and B-C match na A-C-vum match aaganum (Transitive).',
      tanglishCore:
        'Functions-la One-One na "oru input-ku oru unique output" — rendu peru same seat-la ukkaara koodaadhu. Onto na Codomain-la irukura ella seat-um fill aagi irukkanum, oru empty seat kooda irukka koodaadhu!',
      openingMoveRule:
        'For Equivalence: always write the 3 exact headings (Reflexive, Symmetric, Transitive) with arbitrary elements $a, b, c \\in A$. For One-One: start with "Let $f(x_1) = f(x_2)$" and prove $x_1 = x_2$.',
    },
    keyFormulas: [
      {
        label: 'Equivalence Trio',
        latex: '(a,a) \\in R; \\quad (a,b)\\in R \\Rightarrow (b,a)\\in R; \\quad (a,b),(b,c)\\in R \\Rightarrow (a,c)\\in R',
        note: 'All 3 must hold on the given set A',
      },
      {
        label: 'One-One (Injective) Test',
        latex: 'f(x_1) = f(x_2) \\implies x_1 = x_2 \\quad \\forall x_1, x_2 \\in A',
        note: 'To disprove, just give ONE counterexample like f(1) = f(-1)',
      },
      {
        label: 'Onto (Surjective) Test',
        latex: '\\text{Set } y = f(x), \\text{ express } x \\text{ in terms of } y, \\text{ verify } x \\in \\text{Domain}',
        note: 'Check if Range = Codomain',
      },
      {
        label: 'Number of Relations & Functions',
        latex: '\\text{Relations: } 2^{mn}, \\quad \\text{Functions: } n^m, \\quad \\text{Bijections (m=n): } n!',
        note: 'High-yield 1-mark MCQ shortcut',
      },
    ],
    pyq: {
      yearTag: 'CBSE 2024 · 5 Marks (Guaranteed Pattern)',
      totalMarks: 5,
      questionText:
        'Show that the relation $R$ on the set $A = \\{x \\in \\mathbb{Z} : 0 \\le x \\le 12\\}$ given by $R = \\{(a, b) : |a - b| \\text{ is a multiple of } 4\\}$ is an equivalence relation. Also find the set of all elements related to $1$.',
      givenTrigger:
        'Spot the phrase "divisible by $k$" or "multiple of $k$" $\\to$ Immediately run the 3-heading template (Reflexive, Symmetric, Transitive) + Equivalence class $[1]$.',
      steps: [
        {
          stepNumber: 1,
          title: 'Prove Reflexive',
          math: '\\text{For any } a \\in A, \\quad |a - a| = 0 = 4 \\times 0 \\text{ (multiple of 4)} \\implies (a, a) \\in R.',
          whyEnglish: 'Zero is divisible by every non-zero integer, so every element relates to itself.',
          whyTanglish: 'Same number-a minus panna 0 varum. 0 ella number-oda multiple dhaan, so $(a,a) \\in R$ confirm!',
          marks: 1,
          markingTag: '+1 Mark · Reflexive Proof',
        },
        {
          stepNumber: 2,
          title: 'Prove Symmetric',
          math: '\\text{Let } (a,b) \\in R \\implies |a-b| = 4k \\implies |b-a| = |-(a-b)| = |a-b| = 4k \\implies (b,a) \\in R.',
          whyEnglish: 'Modulus absorbs the negative sign, so swapping $a$ and $b$ preserves divisibility by 4.',
          whyTanglish: 'Modulus ulla minus vandhaalum plus aayidum! $|a-b|$ and $|b-a|$ same value dhaan, so Symmetric proved.',
          marks: 1,
          markingTag: '+1 Mark · Symmetric Proof',
        },
        {
          stepNumber: 3,
          title: 'Prove Transitive',
          math: '\\text{Let } (a,b),(b,c) \\in R \\implies a-b = \\pm 4k_1, \\; b-c = \\pm 4k_2. \\\\ \\text{Adding: } a-c = (a-b)+(b-c) = 4(\\pm k_1 \\pm k_2) \\implies |a-c| \\text{ is a multiple of } 4 \\implies (a,c)\\in R.',
          whyEnglish: 'Drop the modulus to $\\pm 4k$ so you can legally add $(a-b)+(b-c)$ and cancel $b$.',
          whyTanglish: 'Direct-aa modulus-a add panna koodaadhu! First $\\pm 4k$ nu ezhudhi add panna $b$ cancel aagi $a-c$ kedaikkum.',
          marks: 2,
          markingTag: '+2 Marks · Transitive Proof & Conclusion',
        },
        {
          stepNumber: 4,
          title: 'Find Equivalence Class [1]',
          math: '|x - 1| = 4k \\text{ with } x \\in \\{0, 1, \\dots, 12\\} \\implies x \\in \\{1, 5, 9\\}.',
          whyEnglish: 'Start at $1$ and add $4$ repeatedly while staying inside $0 \\le x \\le 12$.',
          whyTanglish: '1-la irundhu +4 add pannitte ponga ($1, 5, 9$). 13 set-kulla illa, so $\\{1, 5, 9\\}$ dhaan answer!',
          marks: 1,
          markingTag: '+1 Mark · Equivalence Class [1]',
        },
      ],
    },
    miniCheck: [
      {
        id: 'ch1-q1',
        prompt: 'You must disprove that $f: \\mathbb{R} \\to \\mathbb{R}$ given by $f(x) = x^2$ is One-One. What is the fastest 100%-marks opening move?',
        options: [
          'Give a single counterexample: $f(1) = 1$ and $f(-1) = 1$, yet $1 \\neq -1$',
          'Differentiate $f(x)$ and apply Rolle’s Theorem',
          'Draw a 20-point table for $x = -10$ to $10$',
          'Compute $f^{-1}(x) = \\sqrt{x}$ first',
        ],
        correctIndex: 0,
        explanation: 'To disprove One-One or Onto, CBSE awards full credit for a single valid counterexample inside the given domain.',
      },
      {
        id: 'ch1-q2',
        prompt: 'For $f: \\mathbb{N} \\to \\mathbb{N}$ defined by $f(x) = 2x$, why is $f$ NOT Onto?',
        options: [
          'Because $f(1) = f(2)$',
          'Because odd natural numbers like $y = 3 \\in \\mathbb{N}$ have no pre-image $x = 3/2 \\notin \\mathbb{N}$',
          'Because $2x$ is not continuous',
          'Because $0$ is not in $\\mathbb{N}$',
        ],
        correctIndex: 1,
        explanation: 'Codomain is $\\mathbb{N}$, which contains $3$, but $2x = 3 \\Rightarrow x = 1.5 \\notin \\mathbb{N}$. Hence $3$ is left unmapped.',
      },
    ],
  },

  {
    id: 'ch2-itf',
    number: 2,
    title: 'Inverse Trigonometric Functions',
    shortTitle: 'Inverse Trig (ITF)',
    unitId: 'relations-itf',
    approxMarks: 4,
    examPriority: 'Quick-Win',
    visualizer: 'itf',
    syllabusIn: [
      'Definition, domain, range, and Principal Value Branches of all 6 ITF',
      'Graphs of inverse trigonometric functions',
      'Simplifying expressions like $\\sin^{-1}(\\sin \\frac{2\\pi}{3})$ and $\\tan^{-1}(\\frac{\\cos x}{1-\\sin x})$',
    ],
    syllabusDeleted: [
      'Elementary properties like $\\tan^{-1}x + \\tan^{-1}y$ identities (removed from core syllabus; stick to principal value & trig substitution)',
    ],
    intuition: {
      hookTitle: 'Reverse-engineering an angle — without getting infinite answers',
      englishAnalogy:
        'If someone asks "Which angle has $\\sin\\theta = 1/2$?", there are infinitely many answers ($30^\\circ, 150^\\circ, 390^\\circ\\dots$). To make $\\sin^{-1}$ a proper function with ONE unique answer, mathematicians put a strict "fence" around the unit circle called the Principal Value Branch.',
      englishCore:
        'Group the 6 functions into two families: the **Right-Semicircle Family** ($\\sin^{-1}, \\tan^{-1}, \\csc^{-1} \\in [-\\frac{\\pi}{2}, \\frac{\\pi}{2}]$) and the **Top-Semicircle Family** ($\\cos^{-1}, \\cot^{-1}, \\sec^{-1} \\in [0, \\pi]$).',
      tanglishAnalogy:
        'Oru simple trick bro: $\\sin 30^\\circ = 1/2$, $\\sin 150^\\circ = 1/2$. Reverse-la ketta edha answer-aa edukuradhu? Confusion varaama irukka CBSE oru "VIP Zone" fix pannirukku — adhaan Principal Value Branch!',
      tanglishCore:
        'Rendu gang dhaan niyabagam vachikkanum: **Sin-Tan-Cosec gang** = $[-\\frac{\\pi}{2}, \\frac{\\pi}{2}]$ (negative vandha direct-aa minus veliya eduthudalam). **Cos-Cot-Sec gang** = $[0, \\pi]$ (negative vandha $\\pi - \\theta$ podanum!).',
      openingMoveRule:
        'NEVER cancel $\\sin^{-1}(\\sin \\theta) = \\theta$ blindly! First check if $\\theta$ is inside the Principal Value Branch. If outside, rewrite $\\theta$ as $\\pi \\pm \\alpha$ or $2\\pi \\pm \\alpha$.',
    },
    keyFormulas: [
      {
        label: 'Right-Semicircle Family',
        latex: '\\sin^{-1}: \\left[-\\frac{\\pi}{2}, \\frac{\\pi}{2}\\right], \\quad \\tan^{-1}: \\left(-\\frac{\\pi}{2}, \\frac{\\pi}{2}\\right)',
        note: 'Negative input: sin⁻¹(-x) = -sin⁻¹(x)',
      },
      {
        label: 'Top-Semicircle Family',
        latex: '\\cos^{-1}: [0, \\pi], \\quad \\cot^{-1}: (0, \\pi), \\quad \\sec^{-1}: [0, \\pi] - \\left\\{\\frac{\\pi}{2}\\right\\}',
        note: 'Negative input: cos⁻¹(-x) = π - cos⁻¹(x)',
      },
      {
        label: 'Key Substitution Triggers',
        latex: '\\sqrt{1-x^2} \\to x=\\sin\\theta, \\quad \\sqrt{1+x^2} \\to x=\\tan\\theta, \\quad \\sqrt{x^2-1} \\to x=\\sec\\theta',
        note: 'Essential for simplifying ITF & Calculus integrals',
      },
    ],
    pyq: {
      yearTag: 'CBSE 2023 · 3 Marks (Classic Trap Question)',
      totalMarks: 3,
      questionText:
        'Find the principal value of $\\cos^{-1}\\left(\\cos\\frac{13\\pi}{6}\\right) + \\sin^{-1}\\left(\\sin\\frac{2\\pi}{3}\\right) + \\tan^{-1}(-\\sqrt{3})$.',
      givenTrigger:
        'Angles $\\frac{13\\pi}{6}$ and $\\frac{2\\pi}{3}$ are OUTSIDE their principal branches $\\to$ fold them back into $[0,\\pi]$ and $[-\\frac{\\pi}{2}, \\frac{\\pi}{2}]$ first!',
      steps: [
        {
          stepNumber: 1,
          title: 'Fold the Cosine Term into [0, π]',
          math: '\\cos^{-1}\\left(\\cos\\frac{13\\pi}{6}\\right) = \\cos^{-1}\\left(\\cos\\left(2\\pi + \\frac{\\pi}{6}\\right)\\right) = \\cos^{-1}\\left(\\cos\\frac{\\pi}{6}\\right) = \\frac{\\pi}{6}.',
          whyEnglish: 'Since $\\frac{13\\pi}{6} > \\pi$, subtract one full revolution $2\\pi$. Now $\\frac{\\pi}{6} \\in [0, \\pi]$.',
          whyTanglish: '$\\frac{13\\pi}{6}$ na $2\\pi$ vida perusu! Full circle $2\\pi$ kazhicha $\\frac{\\pi}{6}$ varum — idhu $[0,\\pi]$ ulla irukku, so cancel pannalam.',
          marks: 1,
          markingTag: '+1 Mark · Cosine Branch Reduction',
        },
        {
          stepNumber: 2,
          title: 'Fold the Sine Term into [-π/2, π/2]',
          math: '\\sin^{-1}\\left(\\sin\\frac{2\\pi}{3}\\right) = \\sin^{-1}\\left(\\sin\\left(\\pi - \\frac{\\pi}{3}\\right)\\right) = \\sin^{-1}\\left(\\sin\\frac{\\pi}{3}\\right) = \\frac{\\pi}{3}.',
          whyEnglish: '$\\frac{2\\pi}{3} = 120^\\circ$ lies outside $[-90^\\circ, 90^\\circ]$. Using $\\sin(\\pi - \\theta) = \\sin\\theta$ folds it to $60^\\circ = \\frac{\\pi}{3}$.',
          whyTanglish: '$120^\\circ$ sin-oda VIP zone $[-90^\\circ, 90^\\circ]$-la illa! $\\sin(180^\\circ - 60^\\circ) = \\sin 60^\\circ$ use panni $\\frac{\\pi}{3}$-ku kondu varom.',
          marks: 1,
          markingTag: '+1 Mark · Sine Branch Reduction',
        },
        {
          stepNumber: 3,
          title: 'Evaluate tan⁻¹(-√3) and Sum',
          math: '\\tan^{-1}(-\\sqrt{3}) = -\\frac{\\pi}{3}. \\\\ \\text{Total} = \\frac{\\pi}{6} + \\frac{\\pi}{3} - \\frac{\\pi}{3} = \\frac{\\pi}{6}.',
          whyEnglish: 'Since $\\tan^{-1}$ belongs to the right-semicircle family, the minus pulls straight out.',
          whyTanglish: 'Tan minus-a direct-aa veliya edukkum ($-\\frac{\\pi}{3}$). Moonaiyum add panna $+\\frac{\\pi}{3}$ and $-\\frac{\\pi}{3}$ cancel aagi $\\frac{\\pi}{6}$ final answer!',
          marks: 1,
          markingTag: '+1 Mark · Tan Value & Final Sum',
        },
      ],
    },
    miniCheck: [
      {
        id: 'ch2-q1',
        prompt: 'What is the principal value of $\\cos^{-1}\\left(-\\frac{1}{2}\\right)$?',
        options: ['$-\\frac{\\pi}{3}$', '$\\frac{2\\pi}{3}$', '$\\frac{\\pi}{3}$', '$\\frac{5\\pi}{6}$'],
        correctIndex: 1,
        explanation: '$\\cos^{-1}(-x) = \\pi - \\cos^{-1}(x) = \\pi - \\frac{\\pi}{3} = \\frac{2\\pi}{3} \\in [0, \\pi]$.',
      },
      {
        id: 'ch2-q2',
        prompt: 'What is the domain of $f(x) = \\sin^{-1}(2x - 1)$?',
        options: ['$[-1, 1]$', '$[0, 1]$', '$[-1/2, 1/2]$', '$[0, 2]$'],
        correctIndex: 1,
        explanation: 'Set $-1 \\le 2x - 1 \\le 1 \\Rightarrow 0 \\le 2x \\le 2 \\Rightarrow 0 \\le x \\le 1$.',
      },
    ],
  },

  {
    id: 'ch3-matrices',
    number: 3,
    title: 'Matrices',
    shortTitle: 'Matrices',
    unitId: 'algebra',
    approxMarks: 5,
    examPriority: 'Must-Score',
    visualizer: 'matrices',
    syllabusIn: [
      'Types of matrices, matrix addition, scalar multiplication, and matrix multiplication',
      'Transpose of a matrix: $(AB)^T = B^T A^T$',
      'Symmetric ($A^T = A$) & Skew-Symmetric ($A^T = -A$) decomposition',
      'Invertible matrices & uniqueness of inverse (via adjoint in Ch 4)',
    ],
    syllabusDeleted: [
      'Elementary Row / Column Operations to find inverse (completely deleted!)',
    ],
    intuition: {
      hookTitle: 'A grid of numbers that rotates, stretches, or combines whole systems at once',
      englishAnalogy:
        'Think of a matrix as a spreadsheet machine that transforms coordinates. Multiplying Row by Column is just taking a weighted sum — like calculating total invoice costs across 3 stores in a single sweep.',
      englishCore:
        'Matrix multiplication is NOT commutative ($AB \\neq BA$ in general), and any square matrix $A$ can be split uniquely into a Symmetric half $\\frac{1}{2}(A + A^T)$ plus a Skew-Symmetric half $\\frac{1}{2}(A - A^T)$.',
      tanglishAnalogy:
        'Matrix na bayappadadheenga — oru smart calculator table dhaan! Row-a Column kooda multiply panna (Row-by-Column rule) oru shot-la multi-variable equations-a handle pannalam.',
      tanglishCore:
        'Rendu golden board rules: (1) $AB$ and $BA$ eppovum equal irukkaadhu. (2) Reversal law: $(AB)^T = B^T A^T$ — socks-and-shoes rule maari, last-la pottadhu first-la veliya varum!',
      openingMoveRule:
        'Always verify inner dimensions before multiplying: $(m \\times n) \\cdot (n \\times p) = (m \\times p)$. For Symmetric/Skew-Symmetric, immediately compute $A^T$.',
    },
    keyFormulas: [
      {
        label: 'Symmetric + Skew-Symmetric Split',
        latex: 'A = \\frac{1}{2}(A + A^T) + \\frac{1}{2}(A - A^T)',
        note: 'First part is symmetric, second is skew-symmetric',
      },
      {
        label: 'Transpose Reversal Law',
        latex: '(AB)^T = B^T A^T, \\quad (A^T)^T = A',
        note: 'Order reverses on product!',
      },
      {
        label: 'Skew-Symmetric Diagonal Rule',
        latex: 'a_{ij} = -a_{ji} \\implies a_{ii} = 0 \\text{ (all diagonal elements are 0)}',
        note: 'Frequent 1-mark MCQ favorite',
      },
    ],
    pyq: {
      yearTag: 'CBSE 2024 · 3 Marks (Matrix Polynomial & Inverse Shortcut)',
      totalMarks: 3,
      questionText:
        'If $A = \\begin{pmatrix} 3 & 1 \\\\ -1 & 2 \\end{pmatrix}$, show that $A^2 - 5A + 7I = O$. Hence find $A^{-1}$.',
      givenTrigger:
        'Whenever you see "Hence find $A^{-1}$" after a matrix polynomial equation, DO NOT use adjoint! Pre-multiply the equation by $A^{-1}$ for a 2-line solution.',
      steps: [
        {
          stepNumber: 1,
          title: 'Compute A² via Row-by-Column Multiplication',
          math: 'A^2 = \\begin{pmatrix} 3 & 1 \\\\ -1 & 2 \\end{pmatrix}\\begin{pmatrix} 3 & 1 \\\\ -1 & 2 \\end{pmatrix} = \\begin{pmatrix} 9-1 & 3+2 \\\\ -3-2 & -1+4 \\end{pmatrix} = \\begin{pmatrix} 8 & 5 \\\\ -5 & 3 \\end{pmatrix}.',
          whyEnglish: 'Multiply each row of the first matrix with each column of the second carefully.',
          whyTanglish: 'First row × First column = $3(3)+1(-1)=8$. Idhe maari 4 elements-um careful-aa compute pannunga.',
          marks: 1,
          markingTag: '+1 Mark · Correct A²',
        },
        {
          stepNumber: 2,
          title: 'Verify A² - 5A + 7I = O',
          math: 'A^2 - 5A + 7I = \\begin{pmatrix} 8 & 5 \\\\ -5 & 3 \\end{pmatrix} - \\begin{pmatrix} 15 & 5 \\\\ -5 & 10 \\end{pmatrix} + \\begin{pmatrix} 7 & 0 \\\\ 0 & 7 \\end{pmatrix} = \\begin{pmatrix} 0 & 0 \\\\ 0 & 0 \\end{pmatrix} = O.',
          whyEnglish: 'Show the explicit element-wise addition reaching the zero matrix $O$ to lock in full credit.',
          whyTanglish: '$8 - 15 + 7 = 0$, $5 - 5 + 0 = 0$. Ella entry-um zero vandha "Hence proved" nu ezhudhunga.',
          marks: 1,
          markingTag: '+1 Mark · Verification = O',
        },
        {
          stepNumber: 3,
          title: 'Multiply by A⁻¹ to Extract Inverse',
          math: 'A^{-1}(A^2 - 5A + 7I) = O \\implies A - 5I + 7A^{-1} = O \\\\ A^{-1} = \\frac{1}{7}(5I - A) = \\frac{1}{7}\\begin{pmatrix} 2 & -1 \\\\ 1 & 3 \\end{pmatrix}.',
          whyEnglish: 'Using $A^{-1}A = I$ and $A^{-1}I = A^{-1}$ turns a 5-minute calculation into 20 seconds.',
          whyTanglish: 'Idhaan "Hence" magic! Full equation-a $A^{-1}$-aala multiply panna $7A^{-1} = 5I - A$ direct-aa vandhudum!',
          marks: 1,
          markingTag: '+1 Mark · A⁻¹ via Equation',
        },
      ],
    },
    miniCheck: [
      {
        id: 'ch3-q1',
        prompt: 'If $A$ is a $3 \\times 2$ matrix and $B$ is a $2 \\times 4$ matrix, what is the order of $(AB)^T$?',
        options: ['$3 \\times 4$', '$4 \\times 3$', '$2 \\times 2$', 'Not defined'],
        correctIndex: 1,
        explanation: '$AB$ has order $3 \\times 4$, so its transpose $(AB)^T$ swaps rows and columns to $4 \\times 3$.',
      },
      {
        id: 'ch3-q2',
        prompt: 'If $A$ is a skew-symmetric matrix of order $3$, what is the sum of its principal diagonal elements?',
        options: ['$3$', '$-3$', '$0$', 'Cannot be determined'],
        correctIndex: 2,
        explanation: 'Every diagonal element of a skew-symmetric matrix satisfies $a_{ii} = -a_{ii} \\Rightarrow a_{ii} = 0$.',
      },
    ],
  },

  {
    id: 'ch4-determinants',
    number: 4,
    title: 'Determinants',
    shortTitle: 'Determinants',
    unitId: 'algebra',
    approxMarks: 5,
    examPriority: 'Must-Score',
    visualizer: 'determinants',
    syllabusIn: [
      'Determinant of $2\\times 2$ and $3\\times 3$ matrices, Area of a Triangle',
      'Minors, Cofactors, and Adjoint $\\operatorname{adj}(A)$',
      'Inverse $A^{-1} = \\frac{1}{|A|}\\operatorname{adj}(A)$ and $|kA| = k^n |A|$, $|\\operatorname{adj} A| = |A|^{n-1}$',
      'Solving system of linear equations $AX = B \\implies X = A^{-1}B$ (Guaranteed 5 Marks!)',
    ],
    syllabusDeleted: [
      'Properties of Determinants (row/column reduction proofs — deleted!)',
    ],
    intuition: {
      hookTitle: 'Why |A| = 0 means a matrix cannot be inverted',
      englishAnalogy:
        'Think of a $2\\times 2$ matrix as stretching a $1\\times 1$ rubber tile into a parallelogram. The determinant $|A|$ is literally the **area multiplier** of that stretch. If $|A| = 0$, the tile gets squashed completely flat into a 1D line — and you can never "unsquash" a crushed pancake back into a 2D square!',
      englishCore:
        'That is why $A^{-1} = \\frac{1}{|A|}\\operatorname{adj}(A)$ exists ONLY when $|A| \\neq 0$ (non-singular). On Thursday, the Matrix Method $AX = B \\implies X = A^{-1}B$ is virtually a guaranteed 5-mark gift.',
      tanglishAnalogy:
        'Determinant $|A|$ na oru "Area/Volume Multiplier" maari machan! Oru 2D square-a matrix stretch panna pudhu area = $|A|$. Aana $|A| = 0$ aayiduchu na, andha square flat line-aa crush aayidum — crush aanadha thirumba reverse panna (inverse edukka) mudiyadhu!',
      tanglishCore:
        'Board exam-la 5 Marks confirm question idhaan: $AX=B$ ezhudhu -> $|A| \\neq 0$ kaattu -> 9 Cofactors sign chart ($+ - + / - + - / + - +$) kooda podu -> Transpose eduthaa $\\operatorname{adj}(A)$ -> $X = A^{-1}B$ multiply pannu!',
      openingMoveRule:
        'Always compute $|A|$ FIRST before touching cofactors! Write "$|A| \\neq 0$, hence $A^{-1}$ exists and system has a unique solution" for an instant +1 mark.',
    },
    keyFormulas: [
      {
        label: 'Inverse & Matrix Method',
        latex: 'A^{-1} = \\frac{1}{|A|}\\operatorname{adj}(A), \\quad AX = B \\implies X = A^{-1}B',
        note: 'Guaranteed 5-mark CBSE board question',
      },
      {
        label: 'MCQ Power Identities (Order n)',
        latex: '|kA| = k^n |A|, \\quad |\\operatorname{adj}(A)| = |A|^{n-1}, \\quad |A^{-1}| = \\frac{1}{|A|}',
        note: 'Also: A · adj(A) = |A| · I',
      },
      {
        label: 'Area of Triangle',
        latex: '\\Delta = \\frac{1}{2} \\left| \\begin{vmatrix} x_1 & y_1 & 1 \\\\ x_2 & y_2 & 1 \\\\ x_3 & y_3 & 1 \\end{vmatrix} \\right|',
        note: 'If area is given as k, use ±k to get both values!',
      },
    ],
    pyq: {
      yearTag: 'CBSE 2024 · 5 Marks (Guaranteed Matrix Method)',
      totalMarks: 5,
      questionText:
        'Solve the system of equations using matrix method: $2x + 3y + 3z = 5$, $x - 2y + z = -4$, $3x - y - 2z = 3$.',
      givenTrigger:
        '3 linear equations in $x, y, z$ $\\to$ Immediately write $AX = B$, find $|A|$, compute 9 cofactors with checkerboard signs, transpose to $\\operatorname{adj}(A)$, and multiply $A^{-1}B$.',
      steps: [
        {
          stepNumber: 1,
          title: 'Write in Matrix Form AX = B',
          math: 'A = \\begin{pmatrix} 2 & 3 & 3 \\\\ 1 & -2 & 1 \\\\ 3 & -1 & -2 \\end{pmatrix}, \\quad X = \\begin{pmatrix} x \\\\ y \\\\ z \\end{pmatrix}, \\quad B = \\begin{pmatrix} 5 \\\\ -4 \\\\ 3 \\end{pmatrix}.',
          whyEnglish: 'Extracting coefficients accurately into $A, X, B$ establishes the standard CBSE structure.',
          whyTanglish: 'First step romba simple — $x, y, z$ coefficients-a clean-aa $A, X, B$ matrices-la ezhudhidunga. Sign miss pannaadheenga!',
          marks: 0.5,
          markingTag: '+0.5 Mark · Matrix Form AX = B',
        },
        {
          stepNumber: 2,
          title: 'Evaluate Determinant |A|',
          math: '|A| = 2(4+1) - 3(-2-3) + 3(-1+6) = 2(5) - 3(-5) + 3(5) = 10 + 15 + 15 = 40 \\neq 0.',
          whyEnglish: 'Since $|A| = 40 \\neq 0$, $A^{-1}$ exists and the system has a unique solution.',
          whyTanglish: 'Row 1 vazhiya expand panna $|A| = 40$ varudhu. Zero illa, so $A^{-1}$ kandippa irukku!',
          marks: 1,
          markingTag: '+1 Mark · |A| = 40 ≠ 0',
        },
        {
          stepNumber: 3,
          title: 'Find All 9 Cofactors & Transpose for adj(A)',
          math: 'C_{11}=5,\\; C_{12}=5,\\; C_{13}=5; \\quad C_{21}=3,\\; C_{22}=-13,\\; C_{23}=11; \\quad C_{31}=9,\\; C_{32}=1,\\; C_{33}=-7. \\\\ \\operatorname{adj}(A) = C^T = \\begin{pmatrix} 5 & 3 & 9 \\\\ 5 & -13 & 1 \\\\ 5 & 11 & -7 \\end{pmatrix}.',
          whyEnglish: 'Remember the checkerboard signs ($+,-,+ / -,+,- / +,-,+$) and NEVER forget to transpose the cofactor matrix!',
          whyTanglish: '9 cofactors-kum alternate sign ($+ - +$) podunga. Mukkiyamaana check: Cofactor matrix-a TRANSPOSE panna dhaan $\\operatorname{adj}(A)$ kedaikkum!',
          marks: 2,
          markingTag: '+2 Marks · Cofactors & adj(A)',
        },
        {
          stepNumber: 4,
          title: 'Compute X = A⁻¹B and Substitute-Check',
          math: 'X = \\frac{1}{40}\\begin{pmatrix} 5 & 3 & 9 \\\\ 5 & -13 & 1 \\\\ 5 & 11 & -7 \\end{pmatrix}\\begin{pmatrix} 5 \\\\ -4 \\\\ 3 \\end{pmatrix} = \\frac{1}{40}\\begin{pmatrix} 25-12+27 \\\\ 25+52+3 \\\\ 25-44-21 \\end{pmatrix} = \\frac{1}{40}\\begin{pmatrix} 40 \\\\ 80 \\\\ -40 \\end{pmatrix} = \\begin{pmatrix} 1 \\\\ 2 \\\\ -1 \\end{pmatrix}.',
          whyEnglish: 'Quick exam sanity check: plug $(1, 2, -1)$ back into $2x+3y+3z = 2+6-3 = 5$. 100% verified!',
          whyTanglish: 'Answer $(1, 2, -1)$ vandhadhum question-oda first equation-la pottu check pannunga: $2(1)+3(2)+3(-1) = 5$! 5/5 marks locked!',
          marks: 1.5,
          markingTag: '+1.5 Marks · X = A⁻¹B & x=1, y=2, z=-1',
        },
      ],
    },
    miniCheck: [
      {
        id: 'ch4-q1',
        prompt: 'If $A$ is a $3 \\times 3$ matrix with $|A| = 5$, what is the value of $|2A|$?',
        options: ['$10$', '$20$', '$40$', '$125$'],
        correctIndex: 2,
        explanation: 'Use $|kA| = k^n |A|$. Here $n = 3$, so $|2A| = 2^3 \\times 5 = 8 \\times 5 = 40$.',
      },
      {
        id: 'ch4-q2',
        prompt: 'If $A$ is a non-singular $3 \\times 3$ matrix with $|\\operatorname{adj}(A)| = 64$, what are the possible values of $|A|$?',
        options: ['$8$ only', '$\\pm 8$', '$4$ only', '$\\pm 4$'],
        correctIndex: 1,
        explanation: '$|\\operatorname{adj}(A)| = |A|^{n-1} = |A|^2 = 64 \\implies |A| = \\pm 8$.',
      },
    ],
  },

  {
    id: 'ch5-continuity',
    number: 5,
    title: 'Continuity and Differentiability',
    shortTitle: 'Continuity & Diff.',
    unitId: 'calculus',
    approxMarks: 8,
    examPriority: 'Must-Score',
    visualizer: 'continuity',
    syllabusIn: [
      'Continuity at a point ($\\text{LHL} = \\text{RHL} = f(a)$) — finding unknown $k$ or $a, b$',
      'Chain rule, Implicit differentiation, Inverse trig derivatives',
      'Logarithmic differentiation (variable power variable like $x^{\\sin x} + (\\sin x)^x$)',
      'Parametric differentiation ($\\frac{dy}{dx} = \\frac{dy/dt}{dx/dt}$) & Second-Order Derivatives ($\\frac{d^2y}{dx^2}$)',
    ],
    syllabusDeleted: [
      'Rolle’s Theorem & Lagrange’s Mean Value Theorem (MVT) — completely deleted!',
    ],
    intuition: {
      hookTitle: 'Drawing a road without lifting your pen — and measuring how fast it bends',
      englishAnalogy:
        'A function is continuous at $x = a$ if a car driving from the left (LHL) and a car driving from the right (RHL) arrive at the exact same bridge height $f(a)$ with zero gap or cliff. Differentiability means the bridge has no sharp V-corner (like $|x|$ at $0$).',
      englishCore:
        'For derivatives, watch for 3 board patterns: (1) **Variable raised to variable** ($u + v$ form $\\to$ take $\\log$ separately on $u$ and $v$, NEVER $\\log(u+v)$!), (2) **Parametric** $x(t), y(t)$, and (3) **Prove-that Second-Order DE** (cross-multiply denominators before differentiating a second time!).',
      tanglishAnalogy:
        'Continuity na pen-a paper-la irundhu edukkama padam varaiyura maari! Left side road (LHL), Right side road (RHL), naduvula bridge ($f(a)$) — moonum same height-la join aana continuous!',
      tanglishCore:
        'Log differentiation-la oru classic thappu pannaadheenga: $y = x^{\\cos x} + (\\cos x)^x$ nu plus irundha direct-aa $\\log y$ edukka koodaadhu! $y = u + v$ nu split panni, $u$-ku thaniya $\\log$, $v$-ku thaniya $\\log$ eduthu add pannunga.',
      openingMoveRule:
        'For $\\frac{d^2y}{dx^2}$ prove-that questions: differentiate once $\\to$ clear square roots/fractions by cross-multiplying $\\to$ differentiate a second time cleanly!',
    },
    keyFormulas: [
      {
        label: 'Continuity Condition at x = a',
        latex: '\\lim_{h\\to 0} f(a-h) = \\lim_{h\\to 0} f(a+h) = f(a)',
        note: 'Key limit: lim(x→0) (sin x)/x = 1',
      },
      {
        label: 'Parametric Second Derivative Trap',
        latex: '\\frac{d^2y}{dx^2} = \\frac{d}{dt}\\left(\\frac{dy}{dx}\\right) \\cdot \\frac{1}{dx/dt}',
        note: 'Do NOT forget the extra 1/(dx/dt) factor!',
      },
      {
        label: 'Logarithmic Split Rule',
        latex: 'y = u(x) + v(x) \\implies \\frac{dy}{dx} = \\frac{du}{dx} + \\frac{dv}{dx}',
        note: 'Take ln on u and v separately, never ln(u + v)',
      },
    ],
    pyq: {
      yearTag: 'CBSE 2024 · 5 Marks (Second-Order Prove-That Classic)',
      totalMarks: 5,
      questionText:
        'If $y = (\\tan^{-1} x)^2$, show that $(x^2 + 1)^2 \\frac{d^2y}{dx^2} + 2x(x^2 + 1)\\frac{dy}{dx} = 2$.',
      givenTrigger:
        'Whenever you must prove an identity involving $y_2$ and $y_1$, NEVER apply quotient rule to $y_1$! Cross-multiply the denominator $(1+x^2)$ to the LHS first.',
      steps: [
        {
          stepNumber: 1,
          title: 'Differentiate Once via Chain Rule',
          math: '\\frac{dy}{dx} = 2(\\tan^{-1} x) \\cdot \\frac{1}{1 + x^2}.',
          whyEnglish: 'Outer power rule gives $2(\\tan^{-1}x)$ and inner derivative of $\\tan^{-1}x$ gives $\\frac{1}{1+x^2}$.',
          whyTanglish: 'Power rule podunga ($2\\tan^{-1}x$), appuram ulla irukura $\\tan^{-1}x$-a differentiate panna $\\frac{1}{1+x^2}$.',
          marks: 1.5,
          markingTag: '+1.5 Marks · First Derivative y₁',
        },
        {
          stepNumber: 2,
          title: 'Cross-Multiply the Denominator (The Secret Move!)',
          math: '(1 + x^2)\\frac{dy}{dx} = 2\\tan^{-1} x.',
          whyEnglish: 'Eliminating the fraction avoids messy quotient rule and automatically produces $(1+x^2)$ on the left side.',
          whyTanglish: 'Idhaan super shortcut: $(1+x^2)$-a left side cross-multiply pannitta quotient rule headache-e illa!',
          marks: 1,
          markingTag: '+1 Mark · Cross-Multiplication Setup',
        },
        {
          stepNumber: 3,
          title: 'Differentiate Both Sides Again (Product Rule on LHS)',
          math: '(1 + x^2)\\frac{d^2y}{dx^2} + 2x\\frac{dy}{dx} = 2 \\cdot \\frac{1}{1 + x^2}.',
          whyEnglish: 'Apply Product Rule on LHS: keep $(1+x^2)$ times $y_2$, plus derivative $(2x)$ times $y_1$.',
          whyTanglish: 'Left-la Product rule podunga; right-la $2\\tan^{-1}x$ marupadiyum $\\frac{2}{1+x^2}$ aagum.',
          marks: 1.5,
          markingTag: '+1.5 Marks · Second Differentiation',
        },
        {
          stepNumber: 4,
          title: 'Multiply Throughout by (1 + x²)',
          math: '(x^2 + 1)^2 \\frac{d^2y}{dx^2} + 2x(x^2 + 1)\\frac{dy}{dx} = 2. \\quad \\text{Hence Proved.}',
          whyEnglish: 'Clearing the final denominator matches the required board identity term for term.',
          whyTanglish: 'Marupadiyum $(1+x^2)$-a left-la multiply panna, question-la ketta exact equation 100% match aagum!',
          marks: 1,
          markingTag: '+1 Mark · Final Identity Reached',
        },
      ],
    },
    miniCheck: [
      {
        id: 'ch5-q1',
        prompt: 'If $x = a\\cos\\theta$ and $y = a\\sin\\theta$, what is the most common mistake when computing $\\frac{d^2y}{dx^2}$?',
        options: [
          'Forgetting to multiply by $\\frac{d\\theta}{dx}$ after differentiating $\\frac{dy}{dx}$ with respect to $\\theta$',
          'Using $\\frac{d}{d\\theta}(\\sin\\theta) = \\cos\\theta$',
          'Writing $\\frac{dy}{dx} = -\\cot\\theta$',
          'Simplifying $a/a = 1$',
        ],
        correctIndex: 0,
        explanation: 'Students often compute $\\frac{d}{d\\theta}(-\\cot\\theta) = \\csc^2\\theta$ and stop! You MUST multiply by $\\frac{d\\theta}{dx} = \\frac{1}{-a\\sin\\theta}$.',
      },
      {
        id: 'ch5-q2',
        prompt: 'To find $k$ so $f(x) = \\frac{k\\cos x}{\\pi - 2x}$ ($x \\neq \\frac{\\pi}{2}$) and $f(\\frac{\\pi}{2}) = 3$ is continuous at $x = \\frac{\\pi}{2}$, what is the cleanest opening substitution?',
        options: [
          'Substitute $x = \\frac{\\pi}{2} + h$ as $h \\to 0$',
          'Square both sides immediately',
          'Take $\\log$ on both sides',
          'Integrate $f(x)$ from $0$ to $\\pi/2$',
        ],
        correctIndex: 0,
        explanation: 'Putting $x = \\frac{\\pi}{2} + h$ turns $\\cos(\\frac{\\pi}{2}+h) = -\\sin h$ and $\\pi - 2x = -2h$, giving $\\frac{k}{2} = 3 \\Rightarrow k = 6$.',
      },
    ],
  },

  {
    id: 'ch6-aod',
    number: 6,
    title: 'Application of Derivatives',
    shortTitle: 'App. of Derivatives',
    unitId: 'calculus',
    approxMarks: 8,
    examPriority: 'Must-Score',
    visualizer: 'aod',
    syllabusIn: [
      'Rate of change of quantities (e.g., expanding balloon/circle/ladder sliding)',
      'Increasing and Decreasing functions (strictly increasing $f\'(x) > 0$, decreasing $f\'(x) < 0$)',
      'Maxima and Minima (First & Second Derivative Test) — 5-mark Geometry/Mensuration Case Studies!',
    ],
    syllabusDeleted: [
      'Tangents and Normals (completely deleted!)',
      'Approximations / Differentials $\\Delta y \\approx \\frac{dy}{dx}\\Delta x$ (completely deleted!)',
    ],
    intuition: {
      hookTitle: 'Slope tells you if you are climbing uphill, downhill, or standing on the peak',
      englishAnalogy:
        'Imagine hiking along a mountain ridge. When the slope $f\'(x) > 0$, you are climbing uphill (Increasing). When $f\'(x) < 0$, you are walking downhill (Decreasing). Right at the very top of a peak or bottom of a valley, the ground goes flat: $f\'(x) = 0$!',
      englishCore:
        'How do you know if a flat spot ($f\'(c) = 0$) is a Mountain Peak (Maximum) or a Valley (Minimum)? Check the **Second Derivative** $f\'\'(c)$: Negative ($f\'\' < 0$, frown $\\frown$) = **Maximum**; Positive ($f\'\' > 0$, smile $\\smile$) = **Minimum**.',
      tanglishAnalogy:
        'Mala mela erura maari yosinga: slope $f\'(x) > 0$ na mela errom (Increasing), $f\'(x) < 0$ na keela irangrom (Decreasing). Peak-la nikkum podhu flat aagum — adhaan $f\'(x) = 0$!',
      tanglishCore:
        'Second derivative test super easy shortcut: $f\'\'(c) < 0$ na sad face ($\\frown$ — peak maari) = **Maximum**! $f\'\'(c) > 0$ na smiley face ($\\smile$ — cup maari) = **Minimum**!',
      openingMoveRule:
        'In 5-mark Maxima/Minima word problems: (1) Write the GIVEN constraint equation, (2) Write the TO-MAXIMIZE quantity in ONE variable by eliminating the second variable, (3) Solve $f\'(x)=0$, (4) Prove $f\'\'(x) < 0$ or $> 0$.',
    },
    keyFormulas: [
      {
        label: 'Increasing / Decreasing Intervals',
        latex: 'f\'(x) > 0 \\text{ (Strictly Inc.)}, \\quad f\'(x) < 0 \\text{ (Strictly Dec.)}',
        note: 'Find critical points via f\'(x) = 0, then build sign chart',
      },
      {
        label: 'Second Derivative Test',
        latex: 'f\'(c) = 0 \\text{ and } f\'\'(c) < 0 \\implies \\text{Local Max}; \\quad f\'\'(c) > 0 \\implies \\text{Local Min}',
        note: 'Always write the f\'\'(c) check — worth +1 full mark!',
      },
      {
        label: 'High-Yield Mensuration Formulas',
        latex: 'V_{\\text{cyl}} = \\pi r^2 h, \\quad S_{\\text{open box}} = x^2 + 4xh, \\quad V_{\\text{cone}} = \\frac{1}{3}\\pi r^2 h',
        note: 'Keep square/radius tricks handy: maximizing A is same as maximizing A²!',
      },
    ],
    pyq: {
      yearTag: 'CBSE 2024 · 5 Marks (High-Yield Mensuration Optimization)',
      totalMarks: 5,
      questionText:
        'Show that the semi-vertical angle of a right circular cone of given slant height $l$ and maximum volume is $\\tan^{-1}(\\sqrt{2})$.',
      givenTrigger:
        '"Given slant height $l$" means $l$ is a CONSTANT! Express both radius $r$ and height $h$ in terms of ONE variable $\\theta$ (semi-vertical angle): $r = l\\sin\\theta$, $h = l\\cos\\theta$.',
      steps: [
        {
          stepNumber: 1,
          title: 'Express Volume V in One Variable (θ)',
          math: 'r = l\\sin\\theta, \\; h = l\\cos\\theta \\implies V(\\theta) = \\frac{1}{3}\\pi r^2 h = \\frac{1}{3}\\pi l^3 \\sin^2\\theta \\cos\\theta.',
          whyEnglish: 'Choosing $\\theta$ eliminates both $r$ and $h$ simultaneously with zero square roots!',
          whyTanglish: 'Right triangle-la $r = l\\sin\\theta$ and $h = l\\cos\\theta$ potta, square root illama single variable $\\theta$-la volume easy-aa vandhudum.',
          marks: 1.5,
          markingTag: '+1.5 Marks · Single-Variable Volume Function',
        },
        {
          stepNumber: 2,
          title: 'Differentiate V(θ) and Set dV/dθ = 0',
          math: '\\frac{dV}{d\\theta} = \\frac{1}{3}\\pi l^3 \\left[2\\sin\\theta\\cos^2\\theta - \\sin^3\\theta\\right] = \\frac{1}{3}\\pi l^3 \\sin\\theta(2\\cos^2\\theta - \\sin^2\\theta) = 0.',
          whyEnglish: 'Factor out $\\sin\\theta$ (cannot be 0 for a real cone) to solve $2\\cos^2\\theta = \\sin^2\\theta$.',
          whyTanglish: 'Product rule pottu $\\sin\\theta$ common edunga. Cone exist aaga $\\sin\\theta \\neq 0$, so $2\\cos^2\\theta = \\sin^2\\theta$.',
          marks: 1.5,
          markingTag: '+1.5 Marks · dV/dθ = 0',
        },
        {
          stepNumber: 3,
          title: 'Solve for θ',
          math: '\\frac{\\sin^2\\theta}{\\cos^2\\theta} = 2 \\implies \\tan^2\\theta = 2 \\implies \\tan\\theta = \\sqrt{2} \\implies \\theta = \\tan^{-1}(\\sqrt{2}).',
          whyEnglish: 'Since semi-vertical angle $\\theta \\in (0, \\frac{\\pi}{2})$, take only the positive root $\\sqrt{2}$.',
          whyTanglish: 'Angle acute dhaan, so positive root $\\tan\\theta = \\sqrt{2}$ edutha $\\theta = \\tan^{-1}(\\sqrt{2})$ ready!',
          marks: 1,
          markingTag: '+1 Mark · Critical Angle θ',
        },
        {
          stepNumber: 4,
          title: 'Verify Maximum via Second Derivative (or Sign Change)',
          math: '\\text{At } \\tan\\theta = \\sqrt{2}: \\quad \\frac{d^2V}{d\\theta^2} = \\frac{1}{3}\\pi l^3 \\cos\\theta(2\\cos^2\\theta - 7\\sin^2\\theta) < 0 \\implies \\text{Volume is Maximum.}',
          whyEnglish: 'Never skip the maximum proof! Even writing sign change of $2\\cos^2\\theta - \\sin^2\\theta$ from $+$ to $-$ earns full marks.',
          whyTanglish: 'Last-la $\\frac{d^2V}{d\\theta^2} < 0$ nu kaatturadhu romba mukkiyam — adha vittuta 1 mark cut aagum!',
          marks: 1,
          markingTag: '+1 Mark · Proof of Maximum',
        },
      ],
    },
    miniCheck: [
      {
        id: 'ch6-q1',
        prompt: 'For $f(x) = x^3 - 3x^2 - 9x + 5$, what is the FIRST step to find strictly increasing/decreasing intervals?',
        options: [
          'Find $f\'(x) = 3(x-3)(x+1)$ and solve $f\'(x) = 0$ for critical points $x = -1, 3$',
          'Solve $f(x) = 0$ directly',
          'Integrate $f(x)$ from $-1$ to $3$',
          'Compute $f(0) = 5$',
        ],
        correctIndex: 0,
        explanation: 'Factoring $f\'(x) = 3(x-3)(x+1)$ immediately splits $\\mathbb{R}$ into $(-\\infty, -1)$, $(-1, 3)$, and $(3, \\infty)$ for the sign chart.',
      },
      {
        id: 'ch6-q2',
        prompt: 'Which of these topics is DELETED from the 2026–27 CBSE Class 12 Maths syllabus?',
        options: [
          'Rate of change of quantities',
          'Increasing & decreasing functions',
          'Equations of Tangents and Normals',
          'Local Maxima and Minima word problems',
        ],
        correctIndex: 2,
        explanation: 'Tangents & Normals and Approximations are deleted from the CBSE syllabus — save your study time for Rate of Change, Inc/Dec, and Maxima/Minima!',
      },
    ],
  },
];
