import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const MODEL_NAME = 'gemini-helium';
const ALLOWED_THINKING_LEVELS = new Set(['minimal', 'low', 'medium', 'high']);

type ThinkingLevel = 'minimal' | 'low' | 'medium' | 'high';

interface ChatMessageInput {
  role: 'user' | 'assistant';
  content: string;
}

interface ChatRequestBody {
  message?: unknown;
  history?: unknown;
  systemInstruction?: unknown;
  thinkingLevel?: unknown;
  personaName?: unknown;
}

function createGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

function sanitizeHistory(raw: unknown): ChatMessageInput[] {
  if (!Array.isArray(raw)) {
    return [];
  }
  const cleaned: ChatMessageInput[] = [];
  for (const item of raw.slice(-16)) {
    if (
      item &&
      typeof item === 'object' &&
      'role' in item &&
      'content' in item &&
      (item.role === 'user' || item.role === 'assistant') &&
      typeof item.content === 'string' &&
      item.content.trim().length > 0
    ) {
      cleaned.push({
        role: item.role,
        content: item.content.slice(0, 6000),
      });
    }
  }
  return cleaned;
}

function parseErrorResponse(err: unknown): { status: number; message: string; code: string } {
  const rawMessage = err instanceof Error ? err.message : String(err);
  const lower = rawMessage.toLowerCase();

  if (lower.includes('permission_denied') || lower.includes('403') || lower.includes('api_key_invalid')) {
    return {
      status: 403,
      code: 'API_KEY_INVALID',
      message: 'The Gemini API key could not be verified. Please check your key in Settings > Secrets and try again.',
    };
  }
  if (lower.includes('resource_exhausted') || lower.includes('429') || lower.includes('quota')) {
    return {
      status: 429,
      code: 'RATE_LIMITED',
      message: 'Rate limit or quota reached for the Gemini API. Please wait a moment or verify billing in Settings > Secrets.',
    };
  }
  if (lower.includes('not_found') || lower.includes('404')) {
    return {
      status: 404,
      code: 'MODEL_NOT_FOUND',
      message: `The requested model (${MODEL_NAME}) was not found by the API endpoint.`,
    };
  }
  return {
    status: 500,
    code: 'UPSTREAM_ERROR',
    message: rawMessage || 'Unable to reach the Gemini API right now. Please try again.',
  };
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.post('/api/chat', async (req: Request, res: Response) => {
    const body = (req.body ?? {}) as ChatRequestBody;
    const message = typeof body.message === 'string' ? body.message.trim() : '';

    if (!message) {
      res.status(400).json({ error: 'Please enter a message before sending.', code: 'EMPTY_MESSAGE' });
      return;
    }

    if (message.length > 4000) {
      res.status(400).json({ error: 'Message is too long (maximum 4,000 characters).', code: 'MESSAGE_TOO_LONG' });
      return;
    }

    const ai = createGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: 'No Gemini API key is configured on the server. Add GEMINI_API_KEY in Settings > Secrets to run live chat.',
        code: 'MISSING_API_KEY',
      });
      return;
    }

    const systemInstruction =
      typeof body.systemInstruction === 'string' && body.systemInstruction.trim().length > 0
        ? body.systemInstruction.trim().slice(0, 4000)
        : 'You are a clear, helpful personal assistant.';

    const rawThinking = typeof body.thinkingLevel === 'string' ? body.thinkingLevel.toLowerCase() : 'low';
    const thinkingLevel: ThinkingLevel = ALLOWED_THINKING_LEVELS.has(rawThinking)
      ? (rawThinking as ThinkingLevel)
      : 'low';

    const personaName =
      typeof body.personaName === 'string' && body.personaName.trim().length > 0
        ? body.personaName.trim().slice(0, 80)
        : 'Personal Assistant';

    const history = sanitizeHistory(body.history);

    const requestStartedAt = Date.now();
    try {
      const inputPayload =
        history.length === 0
          ? message
          : [
              ...history.map((turn) => ({
                type: turn.role === 'user' ? ('user_input' as const) : ('model_output' as const),
                content: [{ type: 'text' as const, text: turn.content }],
              })),
              {
                type: 'user_input' as const,
                content: [{ type: 'text' as const, text: message }],
              },
            ];

      const interaction = await ai.interactions.create({
        model: MODEL_NAME,
        input: inputPayload,
        system_instruction: systemInstruction,
        generation_config: {
          thinking_level: thinkingLevel,
        },
        store: false,
      });

      const latencyMs = Date.now() - requestStartedAt;
      const reply = interaction.output_text?.trim() ?? '';

      if (!reply) {
        res.status(502).json({
          error: 'The model returned an empty response. Try rephrasing your prompt.',
          code: 'EMPTY_REPLY',
        });
        return;
      }

      const trace = {
        id: `trace_${requestStartedAt}`,
        timestamp: new Date(requestStartedAt).toISOString(),
        personaName,
        endpoint: 'POST /api/chat → ai.interactions.create()',
        model: MODEL_NAME,
        status: 200,
        latencyMs,
        historyTurns: history.length,
        thinkingLevel,
        requestPayloadPreview: {
          model: MODEL_NAME,
          system_instruction: systemInstruction,
          generation_config: {
            thinking_level: thinkingLevel,
          },
          store: false,
          input_turns: history.length + 1,
          latest_user_message: message,
        },
        responsePayloadPreview: {
          status: 'completed',
          output_text_length: reply.length,
          output_steps: Array.isArray(interaction.steps) ? interaction.steps.length : 1,
          output_preview: reply.length > 360 ? `${reply.slice(0, 360)}…` : reply,
        },
      };

      res.json({ reply, trace });
    } catch (err) {
      const parsed = parseErrorResponse(err);
      res.status(parsed.status).json({
        error: parsed.message,
        code: parsed.code,
      });
    }
  });

  app.post('/api/chat/stream', async (req: Request, res: Response) => {
    const body = (req.body ?? {}) as ChatRequestBody;
    const message = typeof body.message === 'string' ? body.message.trim() : '';

    if (!message) {
      res.status(400).json({ error: 'Please enter a message before sending.', code: 'EMPTY_MESSAGE' });
      return;
    }

    if (message.length > 4000) {
      res.status(400).json({ error: 'Message is too long (maximum 4,000 characters).', code: 'MESSAGE_TOO_LONG' });
      return;
    }

    const ai = createGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: 'No Gemini API key is configured on the server. Add GEMINI_API_KEY in Settings > Secrets to run live chat.',
        code: 'MISSING_API_KEY',
      });
      return;
    }

    const systemInstruction =
      typeof body.systemInstruction === 'string' && body.systemInstruction.trim().length > 0
        ? body.systemInstruction.trim().slice(0, 4000)
        : 'You are a clear, helpful personal assistant.';

    const rawThinking = typeof body.thinkingLevel === 'string' ? body.thinkingLevel.toLowerCase() : 'low';
    const thinkingLevel: ThinkingLevel = ALLOWED_THINKING_LEVELS.has(rawThinking)
      ? (rawThinking as ThinkingLevel)
      : 'low';

    const personaName =
      typeof body.personaName === 'string' && body.personaName.trim().length > 0
        ? body.personaName.trim().slice(0, 80)
        : 'Personal Assistant';

    const history = sanitizeHistory(body.history);

    res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
    res.setHeader('Cache-Control', 'no-cache, no-transform');
    res.setHeader('Connection', 'keep-alive');
    res.setHeader('X-Accel-Buffering', 'no');
    res.flushHeaders?.();

    const writeEvent = (eventName: string, payload: unknown) => {
      if (!res.writableEnded) {
        res.write(`event: ${eventName}\ndata: ${JSON.stringify(payload)}\n\n`);
      }
    };

    const requestStartedAt = Date.now();
    let fullReply = '';
    let stepCount = 0;
    let clientClosed = false;

    req.on('close', () => {
      clientClosed = true;
    });

    try {
      const inputPayload =
        history.length === 0
          ? message
          : [
              ...history.map((turn) => ({
                type: turn.role === 'user' ? ('user_input' as const) : ('model_output' as const),
                content: [{ type: 'text' as const, text: turn.content }],
              })),
              {
                type: 'user_input' as const,
                content: [{ type: 'text' as const, text: message }],
              },
            ];

      const stream = await ai.interactions.create({
        model: MODEL_NAME,
        input: inputPayload,
        system_instruction: systemInstruction,
        generation_config: {
          thinking_level: thinkingLevel,
        },
        stream: true,
        store: false,
      });

      for await (const event of stream) {
        if (clientClosed) break;
        if (event.event_type === 'step.start') {
          stepCount += 1;
        } else if (
          event.event_type === 'step.delta' &&
          event.delta.type === 'text' &&
          event.delta.text
        ) {
          fullReply += event.delta.text;
          writeEvent('delta', { text: event.delta.text });
        }
      }

      if (!clientClosed) {
        const trimmed = fullReply.trim();
        if (!trimmed) {
          writeEvent('error', {
            error: 'The model returned an empty response. Try rephrasing your prompt.',
            code: 'EMPTY_REPLY',
          });
        } else {
          const latencyMs = Date.now() - requestStartedAt;
          const trace = {
            id: `trace_${requestStartedAt}`,
            timestamp: new Date(requestStartedAt).toISOString(),
            personaName,
            endpoint: 'POST /api/chat/stream → ai.interactions.create(stream: true)',
            model: MODEL_NAME,
            status: 200,
            latencyMs,
            historyTurns: history.length,
            thinkingLevel,
            requestPayloadPreview: {
              model: MODEL_NAME,
              system_instruction: systemInstruction,
              generation_config: {
                thinking_level: thinkingLevel,
              },
              store: false,
              input_turns: history.length + 1,
              latest_user_message: message,
            },
            responsePayloadPreview: {
              status: 'completed',
              output_text_length: trimmed.length,
              output_steps: stepCount || 1,
              output_preview: trimmed.length > 360 ? `${trimmed.slice(0, 360)}…` : trimmed,
            },
          };
          writeEvent('done', { reply: trimmed, trace });
        }
      }
    } catch (err) {
      if (!clientClosed) {
        const parsed = parseErrorResponse(err);
        writeEvent('error', { error: parsed.message, code: parsed.code });
      }
    } finally {
      if (!res.writableEnded) {
        res.end();
      }
    }
  });

  if (process.env.NODE_ENV === 'production') {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found. Run npm run build first.');
      }
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`PersonaLab server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
