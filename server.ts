import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { GoogleGenAI, ThinkingLevel } from '@google/genai';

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
      const stream = await ai.models.generateContentStream({
        model: 'gemini-4-hydrogen',
        contents,
        config: {
          systemInstruction: buildSystemInstruction(body),
          thinkingConfig: {
            thinkingLevel: ThinkingLevel.LOW,
          },
        },
      });

      for await (const chunk of stream) {
        const text = chunk.text;
        if (text) {
          res.write(`data: ${JSON.stringify({ delta: text })}\n\n`);
        }
      }

      res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
      res.end();
    } catch (err: unknown) {
      const errMsg = err instanceof Error ? err.message : 'Failed to connect to AI Tutor.';
      let userFriendly = errMsg;
      if (errMsg.includes('PERMISSION_DENIED') || errMsg.includes('API_KEY_INVALID') || errMsg.includes('403')) {
        userFriendly = 'API key issue detected. Please check your Gemini API key in Settings > Secrets.';
      } else if (errMsg.includes('RESOURCE_EXHAUSTED') || errMsg.includes('429')) {
        userFriendly = 'AI Tutor quota temporarily reached. Please wait a few seconds or check your billing-enabled API key in Settings > Secrets.';
      }
      res.write(`data: ${JSON.stringify({ error: userFriendly })}\n\n`);
      res.end();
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
