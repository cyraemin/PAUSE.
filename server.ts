import 'dotenv/config';
import express from 'express';
import path from 'node:path';
import fs from 'node:fs';
import { GoogleGenAI } from '@google/genai';
import type { MoodId } from './src/lib/types.ts';
import {
  getFallbackAffirmations,
  getFallbackDoodlePrompt,
  getFallbackRecommendation,
} from './src/lib/fallbacks.ts';

const VALID_MOODS = new Set<MoodId>([
  'tired',
  'overwhelmed',
  'anxious',
  'low',
  'calm',
  'hopeful',
]);

const VALID_ACTIVITIES = new Set(['fade', 'bubbles', 'colour', 'doodle', 'jar']);

const apiKey = process.env.GEMINI_API_KEY?.trim();
const hasValidKey = Boolean(apiKey && apiKey !== 'MY_GEMINI_API_KEY');

const ai = hasValidKey
  ? new GoogleGenAI({
      apiKey,
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    })
  : null;

const app = express();
app.disable('x-powered-by');
app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'no-referrer');
  next();
});
app.use(express.json({ limit: '16kb' }));

// Clean JSON parse errors without returning HTML stack traces
app.use(
  (
    err: { type?: string; status?: number },
    _req: express.Request,
    res: express.Response,
    next: express.NextFunction
  ) => {
    if (err && (err.type === 'entity.parse.failed' || err.status === 400)) {
      res.status(400).json({ error: 'Invalid JSON request body.' });
      return;
    }
    next(err);
  }
);

// Lightweight in-memory rate limit to keep AI routes gentle (40 requests / min / IP)
const requestCounts = new Map<string, { count: number; resetAt: number }>();
function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  if (requestCounts.size > 1000) {
    for (const [key, val] of requestCounts) {
      if (now > val.resetAt) requestCounts.delete(key);
    }
  }
  const entry = requestCounts.get(ip);
  if (!entry || now > entry.resetAt) {
    requestCounts.set(ip, { count: 1, resetAt: now + 60_000 });
    return true;
  }
  if (entry.count >= 40) return false;
  entry.count += 1;
  return true;
}

function parseMood(raw: unknown): MoodId {
  if (typeof raw === 'string' && VALID_MOODS.has(raw as MoodId)) {
    return raw as MoodId;
  }
  return 'overwhelmed';
}

function sanitizeText(raw: unknown, maxLen: number): string {
  if (typeof raw !== 'string') return '';
  return raw
    .replace(/[\u0000-\u001F\u007F]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLen);
}

app.use('/api/ai', (req, res, next) => {
  const ip = req.ip || 'local';
  if (!checkRateLimit(ip)) {
    res.status(429).json({
      error: 'Taking a quick breather—too many requests right now.',
    });
    return;
  }
  next();
});

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, aiConfigured: Boolean(ai) });
});

app.post('/api/ai/recommend', async (req, res) => {
  const mood = parseMood(req.body?.mood);

  if (!ai) {
    res.json(getFallbackRecommendation(mood));
    return;
  }

  try {
    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      store: false,
      system_instruction:
        'You are a warm, grounded companion for a cozy student break web app called PAUSE. ' +
        'Recommend exactly one activity from: "fade" (Let It Fade breathing star), "bubbles" (Bubble Pop), ' +
        '"colour" (Colour Your World), "doodle" (Doodle Away), or "jar" (Gratitude Jar). ' +
        'Keep the tone friendly, brief, understated, and strictly non-clinical. Never diagnose, give therapy advice, or mention being an AI.',
      input: `The student checked in feeling "${mood}". Suggest one gentle break activity in JSON.`,
      generation_config: { thinking_level: 'minimal' },
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            activityId: {
              type: 'string',
              description: 'One of: fade, bubbles, colour, doodle, jar',
            },
            title: {
              type: 'string',
              description: 'Short warm headline under 9 words.',
            },
            message: {
              type: 'string',
              description: 'One gentle encouraging sentence under 26 words.',
            },
          },
          required: ['activityId', 'title', 'message'],
        },
      },
    });

    const parsed = JSON.parse(interaction.output_text?.trim() || '{}');
    const activityId = VALID_ACTIVITIES.has(parsed.activityId)
      ? parsed.activityId
      : getFallbackRecommendation(mood).activityId;
    const title = sanitizeText(parsed.title, 90);
    const message = sanitizeText(parsed.message, 220);

    if (!title || !message) {
      res.json(getFallbackRecommendation(mood));
      return;
    }

    res.json({ activityId, title, message, source: 'gemini' });
  } catch (err) {
    console.warn('Gemini recommend fallback:', err instanceof Error ? err.message : err);
    res.json(getFallbackRecommendation(mood));
  }
});

app.post('/api/ai/affirmations', async (req, res) => {
  const mood = parseMood(req.body?.mood);
  const allowWorryContext = req.body?.allowWorryContext === true;
  // Privacy rule: NEVER forward worry text unless the user explicitly consented.
  const worry = allowWorryContext ? sanitizeText(req.body?.worry, 220) : '';

  if (!ai) {
    res.json(getFallbackAffirmations(mood));
    return;
  }

  try {
    const promptContext = worry
      ? `The student feels "${mood}" and explicitly chose to share this brief thought to set aside: "${worry}". Offer 4 gentle, brief, non-clinical reminders that help them pause without trying to solve or diagnose it.`
      : `The student feels "${mood}". Offer 4 gentle, brief, non-clinical reminders suitable for a short break.`;

    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      store: false,
      system_instruction:
        'You write short, warm, soothing affirmations for university students taking a short break. ' +
        'Each affirmation must be 1 calm sentence (under 18 words), grounded and comforting—not toxic positivity, not clinical, never diagnosing, never giving medical advice, never lecturing.',
      input: promptContext,
      generation_config: { thinking_level: 'minimal' },
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            affirmations: {
              type: 'array',
              items: { type: 'string' },
              description: 'Exactly 4 gentle single-sentence affirmations.',
            },
          },
          required: ['affirmations'],
        },
      },
    });

    const parsed = JSON.parse(interaction.output_text?.trim() || '{}');
    const items: string[] = Array.isArray(parsed.affirmations)
      ? parsed.affirmations
          .map((item: unknown) => sanitizeText(item, 140))
          .filter((item: string) => item.length > 0)
          .slice(0, 4)
      : [];

    if (items.length < 2) {
      res.json(getFallbackAffirmations(mood));
      return;
    }

    res.json({ affirmations: items, source: 'gemini' });
  } catch (err) {
    console.warn('Gemini affirmations fallback:', err instanceof Error ? err.message : err);
    res.json(getFallbackAffirmations(mood));
  }
});

app.post('/api/ai/doodle-prompt', async (req, res) => {
  const mood = parseMood(req.body?.mood);
  const previousPrompt = sanitizeText(req.body?.previousPrompt, 120);

  if (!ai) {
    res.json(getFallbackDoodlePrompt(mood, previousPrompt));
    return;
  }

  try {
    const avoidLine = previousPrompt
      ? ` Avoid repeating this previous prompt: "${previousPrompt}".`
      : '';

    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      store: false,
      system_instruction:
        'You create cozy, whimsical, super easy drawing prompts inspired by peaceful indie pixel-art games (cats, moons, teacups, clouds, tiny houses, lanterns, plants, sleepy critters). ' +
        'Keep prompts playful, non-clinical, and pressure-free so even beginners have fun.',
      input: `The student is feeling "${mood}". Give one short, charming doodle prompt and one tiny low-pressure drawing tip.${avoidLine}`,
      generation_config: { thinking_level: 'minimal' },
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            prompt: {
              type: 'string',
              description: 'A short charming drawing subject under 12 words.',
            },
            tip: {
              type: 'string',
              description: 'A light, pressure-free 1-sentence encouragement tip under 14 words.',
            },
          },
          required: ['prompt', 'tip'],
        },
      },
    });

    const parsed = JSON.parse(interaction.output_text?.trim() || '{}');
    const prompt = sanitizeText(parsed.prompt, 110);
    const tip = sanitizeText(parsed.tip, 130);

    if (!prompt || !tip) {
      res.json(getFallbackDoodlePrompt(mood, previousPrompt));
      return;
    }

    res.json({ prompt, tip, source: 'gemini' });
  } catch (err) {
    console.warn('Gemini doodle-prompt fallback:', err instanceof Error ? err.message : err);
    res.json(getFallbackDoodlePrompt(mood, previousPrompt));
  }
});

// Return clean JSON 404 for any unrecognized API endpoint
app.use('/api', (_req, res) => {
  res.status(404).json({ error: 'API endpoint not found.' });
});

const port = Number(process.env.PORT) || 3000;
const isProduction = process.env.NODE_ENV === 'production';

async function startServer() {
  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distDir, 'index.html'));
      });
    }
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`PAUSE. server listening on http://localhost:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
