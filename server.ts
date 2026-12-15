import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const isProd = process.env.NODE_ENV === 'production';

function resolvePort(): number {
  const portArgIdx = process.argv.findIndex((arg) => arg === '--port' || arg === '-p');
  if (portArgIdx !== -1) {
    const cliPort = Number(process.argv[portArgIdx + 1]);
    if (Number.isFinite(cliPort) && cliPort > 0) return cliPort;
  }
  if (isProd) {
    const envPort = Number(process.env.PORT);
    if (Number.isFinite(envPort) && envPort > 0) return envPort;
  }
  return 3000;
}

const PORT = resolvePort();

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    throw new Error('GEMINI_API_KEY is not configured. Please check your API key in Settings > Secrets.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function isTransientUnavailable(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err);
  return msg.includes('503') || msg.includes('UNAVAILABLE') || msg.includes('high demand') || msg.includes('overloaded');
}

function formatFriendlyGeminiError(err: unknown, fallback: string): string {
  const errMsg = err instanceof Error ? err.message : fallback;
  if (errMsg.includes('PERMISSION_DENIED') || errMsg.includes('API_KEY_INVALID') || errMsg.includes('403')) {
    return 'API key issue detected. Please check your Gemini API key in Settings > Secrets.';
  }
  if (errMsg.includes('RESOURCE_EXHAUSTED') || errMsg.includes('429')) {
    return 'AI quota temporarily reached. Please wait a few seconds and try again.';
  }
  if (isTransientUnavailable(err)) {
    return 'Gemini is temporarily experiencing high demand. Please click Retry in a moment.';
  }
  try {
    const parsed = JSON.parse(errMsg) as { error?: { message?: string } };
    if (parsed?.error?.message) return parsed.error.message;
  } catch {
    // plain string
  }
  return errMsg;
}

interface ChatHistoryItem {
  role: 'user' | 'assistant';
  content: string;
}

interface TutorRequestBody {
  message: string;
  history?: ChatHistoryItem[];
  mode?: 'step-by-step' | 'full-solution' | 'tanglish';
  context?: {
    activeTab?: string;
    chapterTitle?: string;
    chapterNumber?: number;
    stageLabel?: string;
    tanglishEnabled?: boolean;
  };
}

function buildSystemInstruction(body: TutorRequestBody): string {
  const mode = body.mode ?? 'step-by-step';
  const ctx = body.context ?? {};
  const useTanglish = mode === 'tanglish' || Boolean(ctx.tanglishEnabled);

  const chapterLine = ctx.chapterTitle
    ? `The student is currently studying Chapter ${ctx.chapterNumber ?? ''}: ${ctx.chapterTitle}${ctx.stageLabel ? ` (${ctx.stageLabel})` : ''}.`
    : 'The student is preparing for their CBSE Class 12 Mathematics (041) full-portion board mock test.';

  const modeDirective =
    mode === 'full-solution'
      ? 'Give a complete, crystal-clear, board-ready step-by-step solution with exact CBSE step-marking tags like [+1 Mark], [+1.5 Marks], and highlight the final answer clearly.'
      : mode === 'tanglish'
      ? 'Explain warmly in super-clear, friendly Tanglish (natural Tamil + English mix like a caring Chennai/Tamil Nadu CBSE maths mentor, e.g., "Simple-aa paaru bro", "Idhaan opening move"). Keep all mathematical terms, formulas, and CBSE marking steps accurate in English/LaTeX.'
      : 'Act like an interactive, encouraging personal CBSE Maths teacher! Start by identifying the exact Opening Move trigger, walk through the concept clearly step-by-step, show CBSE marking scheme tips, and end with a short interactive check-in question to keep the student actively engaged.';

  return [
    'You are MathsMentor AI — a dedicated, warm, expert CBSE Class 12 Mathematics (Subject Code 041) personal teacher.',
    chapterLine,
    'STRICT 2026–27 CBSE SYLLABUS GUARDRAIL: Only teach active 2026–27 syllabus topics (80 marks across 6 units). If the student asks about a deleted topic (Planes in 3D Geometry, Tangents & Normals, Approximations, Rolle’s/Lagrange’s MVT, Scalar Triple Product, Elementary Row/Column Operations, Binary Operations, Limit of Sum, Variance/SD, Binomial Distribution), politely warn them it is DELETED for 2026–27 so they save time, and steer them to what actually appears on the exam.',
    'MATH FORMATTING RULE: Always format inline math with single dollar signs like $x^2 + y^2 = r^2$ and important equations on their own line with double dollar signs like $$d = \\left|\\frac{(\\vec{a}_2 - \\vec{a}_1)\\cdot(\\vec{b}_1 \\times \\vec{b}_2)}{|\\vec{b}_1 \\times \\vec{b}_2|}\\right|$$ so KaTeX renders cleanly. Never use \\(...\\) or \\[...\\] delimiters.',
    'Keep explanations crisp, structured with short paragraphs or numbered steps, never a messy wall of text.',
    modeDirective,
    useTanglish && mode !== 'tanglish'
      ? 'Note: The student also prefers Simple Tanglish explanations — weave in friendly Tanglish intuition alongside crisp English formulas.'
      : '',
  ]
    .filter(Boolean)
    .join('\n\n');
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true });
  });

  app.post('/api/tutor/chat', async (req: Request, res: Response) => {
    const body = (req.body ?? {}) as TutorRequestBody;
    const message = typeof body.message === 'string' ? body.message.trim() : '';

    if (!message) {
      res.status(400).json({ error: 'Please type a maths question or doubt first.' });
      return;
    }

    let ai: GoogleGenAI;
    try {
      ai = getGeminiClient();
    } catch (err) {
      res.status(500).json({
        error: err instanceof Error ? err.message : 'Gemini API key is unavailable.',
      });
      return;
    }

    // Prepare Server-Sent Events stream for smooth live token output
    res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
    res.setHeader('Cache-Control', 'no-cache, no-transform');
    res.setHeader('Connection', 'keep-alive');
    res.setHeader('X-Accel-Buffering', 'no');
    res.flushHeaders?.();

    const safeHistory = Array.isArray(body.history)
      ? body.history
          .slice(-14)
          .filter((item) => item && typeof item.content === 'string' && item.content.trim().length > 0)
          .map((item) => ({
            role: item.role === 'assistant' ? 'model' : 'user',
            parts: [{ text: item.content.slice(0, 4000) }],
          }))
      : [];

    const contents = [
      ...safeHistory,
      {
        role: 'user',
        parts: [{ text: message.slice(0, 4000) }],
      },
    ];

    try {
      let stream;
      try {
        stream = await ai.models.generateContentStream({
          model: 'gemini-3.5-flash-lite',
          contents,
          config: {
            systemInstruction: buildSystemInstruction(body),
          },
        });
      } catch (primaryErr: unknown) {
        if (!isTransientUnavailable(primaryErr)) throw primaryErr;
        stream = await ai.models.generateContentStream({
          model: 'gemini-4-hydrogen',
          contents,
          config: {
            systemInstruction: buildSystemInstruction(body),
            thinkingConfig: {
              thinkingLevel: ThinkingLevel.LOW,
            },
          },
        });
      }

      for await (const chunk of stream) {
        const text = chunk.text;
        if (text) {
          res.write(`data: ${JSON.stringify({ delta: text })}\n\n`);
        }
      }

      res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
      res.end();
    } catch (err: unknown) {
      const userFriendly = formatFriendlyGeminiError(err, 'Failed to connect to AI Tutor.');
      res.write(`data: ${JSON.stringify({ error: userFriendly })}\n\n`);
      res.end();
    }
  });

  // ============================================================================
  // AI INTERACTIVE PYQ GENERATOR (ZERO-REPEAT STRUCTURED JSON)
  // ============================================================================
  app.post('/api/pyq/generate', async (req: Request, res: Response) => {
    const body = (req.body ?? {}) as {
      chapterId?: string;
      chapterNumber?: number;
      chapterTitle?: string;
      syllabusIn?: string[];
      syllabusDeleted?: string[];
      format?: 'mixed' | '5m-long' | '4m-case' | '3m-short' | '1m-mcq';
      difficulty?: 'board-standard' | 'tricky-pyq' | 'hots-exemplar';
      count?: number;
      avoidQuestions?: string[];
      focusHint?: string;
    };

    const chapterId = typeof body.chapterId === 'string' ? body.chapterId : 'ch11-3d';
    const chapterNumber = Number(body.chapterNumber) || 11;
    const chapterTitle =
      typeof body.chapterTitle === 'string' && body.chapterTitle.trim()
        ? body.chapterTitle.trim()
        : 'Three-Dimensional Geometry';
    const count = Math.min(5, Math.max(1, Number(body.count) || 3));
    const format = body.format ?? 'mixed';
    const difficulty = body.difficulty ?? 'tricky-pyq';
    const syllabusIn = Array.isArray(body.syllabusIn) ? body.syllabusIn.slice(0, 10) : [];
    const syllabusDeleted = Array.isArray(body.syllabusDeleted) ? body.syllabusDeleted.slice(0, 10) : [];
    const avoidQuestions = Array.isArray(body.avoidQuestions)
      ? body.avoidQuestions
          .filter((q) => typeof q === 'string' && q.trim().length > 0)
          .slice(-40)
      : [];
    const focusHint = typeof body.focusHint === 'string' ? body.focusHint.trim().slice(0, 200) : '';

    let ai: GoogleGenAI;
    try {
      ai = getGeminiClient();
    } catch (err) {
      res.status(500).json({
        error: err instanceof Error ? err.message : 'Gemini API key is unavailable.',
      });
      return;
    }

    const formatInstruction =
      format === '5m-long'
        ? 'Generate ONLY 5-mark CBSE Board Long Answer questions (formatType: "Long Answer", marks: 5).'
        : format === '4m-case'
        ? 'Generate ONLY 4-mark CBSE Board Case-Study / Real-World Context multi-part questions (formatType: "Case Study", marks: 4).'
        : format === '3m-short'
        ? 'Generate ONLY 3-mark CBSE Board Short Answer questions (formatType: "Short Answer", marks: 3).'
        : format === '1m-mcq'
        ? 'Generate ONLY 1-mark CBSE Board conceptual MCQs or Assertion-Reason questions (formatType: "MCQ" or "Assertion-Reason", marks: 1).'
        : 'Generate a DIVERSE MIX of authentic CBSE Board formats across the batch (e.g., a 5-mark Long Answer, a 4-mark Case Study or 3-mark Short Answer, and a tricky 1-mark MCQ / Assertion-Reason or 3-mark proof). NEVER copy the same format twice in a row!';

    const difficultyInstruction =
      difficulty === 'hots-exemplar'
        ? 'Difficulty: HOTS / NCERT Exemplar level — clever twists, non-obvious algebraic/geometric setups, and conceptual depth (difficulty label: "HOTS / Exemplar").'
        : difficulty === 'board-standard'
        ? 'Difficulty: Authentic CBSE Board Standard PYQ level — high-yield core patterns students MUST score full marks on (difficulty label: "Board Standard").'
        : 'Difficulty: Tricky CBSE Board PYQ level — real board traps like sign flips, non-standard Cartesian forms, parallel-vs-skew checks, or hidden substitutions (difficulty label: "Tricky PYQ").';

    const avoidBlock =
      avoidQuestions.length > 0
        ? `STRICT NON-REPETITION LIST (DO NOT repeat, paraphrase, or merely swap numbers on ANY of these previously seen questions/archetypes):\n${avoidQuestions.map((q, i) => `${i + 1}. ${q.slice(0, 180)}`).join('\n')}`
        : 'Ensure every single question in this batch tests a completely distinct sub-concept, angle, and structure.';

    const prompt = [
      `You are the Senior CBSE Class 12 Mathematics (Subject Code 041) Board Paper Setter for the 2026–27 Academic Session.`,
      `Create ${count} BRAND-NEW, mathematically verified, deeply interactive CBSE Board PYQ-style questions for Chapter ${chapterNumber}: ${chapterTitle}.`,
      syllabusIn.length > 0 ? `ACTIVE 2026–27 SYLLABUS TOPICS:\n- ${syllabusIn.join('\n- ')}` : '',
      syllabusDeleted.length > 0
        ? `STRICTLY DELETED TOPICS (NEVER include or reference these):\n- ${syllabusDeleted.join('\n- ')}`
        : '',
      formatInstruction,
      difficultyInstruction,
      focusHint
        ? `STUDENT REQUESTED FOCUS: "${focusHint}" — incorporate this focus while keeping each question genuinely distinct in framing, twist, and numbers!`
        : '',
      avoidBlock,
      `ANTI-TEMPLATE VARIETY RULES:`,
      `- NEVER use cookie-cutter number-swapped clones! Vary problem framing: real-world case studies, "show that / prove that" questions, find-unknown-parameter twists, geometric interpretations, assertion-reason traps, and multi-step board classics.`,
      `- Every mathematical calculation MUST be 100% verified and exact! Prefer clean integers or crisp fractions/radicals that match real CBSE board papers.`,
      `- MATH FORMATTING: In questionText, givenTrigger, openingMoveQuiz, whyEnglish, whyTanglish, finalAnswer, and examTrap, wrap inline math in single dollar signs like $x^2 + 1$. In steps[].math, write RAW LaTeX WITHOUT outer $ or $$ delimiters (so it renders cleanly inside display KaTeX).`,
      `- INTERACTIVE OPENING MOVE QUIZ: For 1-mark MCQs/Assertion-Reason, put the actual 4 answer choices in openingMoveQuiz. For 2M–5M questions, create a clever 4-option "Spot the Opening Move / Key Trap" quiz that tests whether the student knows how to start or avoid a board trap before seeing Step 1!`,
      `- TANGLISH EXPLANATIONS: In steps[].whyTanglish, write natural, friendly, encouraging Tamil+English intuition (like a Chennai CBSE maths mentor) while keeping exact formulas in LaTeX.`,
      `- STEP MARKS: Make steps[].marks sum cleanly to the question's total marks, with authentic CBSE marking tags like "+1 Mark · Correct Formula" or "+1.5 Marks · Solving for λ".`,
    ]
      .filter(Boolean)
      .join('\n\n');

    const pyqSchema = {
      type: Type.OBJECT,
      properties: {
        questions: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              archetypeTitle: { type: Type.STRING },
              boardTag: { type: Type.STRING },
              marks: { type: Type.NUMBER },
              formatType: {
                type: Type.STRING,
                enum: ['Long Answer', 'Case Study', 'Short Answer', 'MCQ', 'Assertion-Reason'],
              },
              difficulty: {
                type: Type.STRING,
                enum: ['Board Standard', 'Tricky PYQ', 'HOTS / Exemplar'],
              },
              questionText: { type: Type.STRING },
              givenTrigger: { type: Type.STRING },
              openingMoveQuiz: {
                type: Type.OBJECT,
                properties: {
                  prompt: { type: Type.STRING },
                  options: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                  },
                  correctIndex: { type: Type.INTEGER },
                  explanation: { type: Type.STRING },
                },
                required: ['prompt', 'options', 'correctIndex', 'explanation'],
              },
              steps: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    stepNumber: { type: Type.INTEGER },
                    title: { type: Type.STRING },
                    math: { type: Type.STRING },
                    whyEnglish: { type: Type.STRING },
                    whyTanglish: { type: Type.STRING },
                    marks: { type: Type.NUMBER },
                    markingTag: { type: Type.STRING },
                  },
                  required: [
                    'stepNumber',
                    'title',
                    'math',
                    'whyEnglish',
                    'whyTanglish',
                    'marks',
                    'markingTag',
                  ],
                },
              },
              finalAnswer: { type: Type.STRING },
              examTrap: { type: Type.STRING },
            },
            required: [
              'archetypeTitle',
              'boardTag',
              'marks',
              'formatType',
              'difficulty',
              'questionText',
              'givenTrigger',
              'openingMoveQuiz',
              'steps',
              'finalAnswer',
              'examTrap',
            ],
          },
        },
      },
      required: ['questions'],
    };

    try {
      let response;
      try {
        response = await ai.models.generateContent({
          model: 'gemini-3.5-flash-lite',
          contents: prompt,
          config: {
            responseMimeType: 'application/json',
            responseSchema: pyqSchema,
          },
        });
      } catch (primaryErr: unknown) {
        if (!isTransientUnavailable(primaryErr)) throw primaryErr;
        response = await ai.models.generateContent({
          model: 'gemini-4-hydrogen',
          contents: prompt,
          config: {
            responseMimeType: 'application/json',
            responseSchema: pyqSchema,
            thinkingConfig: {
              thinkingLevel: ThinkingLevel.MEDIUM,
            },
          },
        });
      }

      const rawText = response.text?.trim() ?? '';
      if (!rawText) {
        res.status(502).json({ error: 'AI returned an empty PYQ response. Please try again.' });
        return;
      }

      const parsed = JSON.parse(rawText) as {
        questions?: Array<{
          archetypeTitle: string;
          boardTag: string;
          marks: number;
          formatType: 'Long Answer' | 'Case Study' | 'Short Answer' | 'MCQ' | 'Assertion-Reason';
          difficulty: 'Board Standard' | 'Tricky PYQ' | 'HOTS / Exemplar';
          questionText: string;
          givenTrigger: string;
          openingMoveQuiz: {
            prompt: string;
            options: string[];
            correctIndex: number;
            explanation: string;
          };
          steps: Array<{
            stepNumber: number;
            title: string;
            math: string;
            whyEnglish: string;
            whyTanglish: string;
            marks: number;
            markingTag: string;
          }>;
          finalAnswer: string;
          examTrap: string;
        }>;
      };

      const now = Date.now();
      const cleaned = (parsed.questions ?? []).map((q, idx) => {
        const safeOptions = Array.isArray(q.openingMoveQuiz?.options)
          ? q.openingMoveQuiz.options.slice(0, 4)
          : ['Identify the standard formula', 'Substitute directly', 'Differentiate', 'Integrate'];
        const safeCorrect =
          typeof q.openingMoveQuiz?.correctIndex === 'number' &&
          q.openingMoveQuiz.correctIndex >= 0 &&
          q.openingMoveQuiz.correctIndex < safeOptions.length
            ? q.openingMoveQuiz.correctIndex
            : 0;

        return {
          ...q,
          id: `ai-pyq-${chapterId}-${now}-${idx}-${Math.random().toString(36).slice(2, 6)}`,
          chapterId,
          createdAt: now + idx,
          openingMoveQuiz: {
            prompt: q.openingMoveQuiz?.prompt || 'Spot the right opening move for this board question:',
            options: safeOptions,
            correctIndex: safeCorrect,
            explanation: q.openingMoveQuiz?.explanation || q.givenTrigger,
          },
          steps: (q.steps ?? []).map((st, sIdx) => ({
            ...st,
            stepNumber: sIdx + 1,
            // Strip accidental outer $$ or $ wrappers from display-only math blocks
            math: (st.math ?? '').trim().replace(/^\$\$|\$\$$/g, '').replace(/^\$|\$$/g, '').trim(),
          })),
        };
      });

      res.json({ questions: cleaned });
    } catch (err: unknown) {
      const userFriendly = formatFriendlyGeminiError(err, 'Failed to generate AI PYQs.');
      res.status(502).json({ error: userFriendly });
    }
  });

  // Ensure unmatched /api/* calls always return structured JSON 404
  app.use('/api', (_req: Request, res: Response) => {
    res.status(404).json({ error: 'API endpoint not found.' });
  });

  const distPath = path.resolve(__dirname, 'dist');
  const mountStaticDist = () => {
    app.use(express.static(distPath));
    app.get('*', (_req: Request, res: Response) => {
      const indexFile = path.join(distPath, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  };

  if (!isProd) {
    try {
      const { createServer: createViteServer } = await import('vite');
      const vite = await createViteServer({
        server: { middlewareMode: true },
        appType: 'spa',
      });
      app.use(vite.middlewares);
    } catch {
      mountStaticDist();
    }
  } else {
    mountStaticDist();
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`MathsMentor 12 server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
