import 'dotenv/config';
import express from 'express';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const app = express();
app.use(express.json({ limit: '1mb' }));

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    aiConfigured: Boolean(process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== 'MY_GEMINI_API_KEY'),
  });
});

app.post('/api/analyst', async (req, res) => {
  const { question, symbol, marketSnapshot } = req.body ?? {};
  if (typeof question !== 'string' || !question.trim()) {
    res.status(400).json({ error: 'Please enter a market question or analysis prompt.' });
    return;
  }

  const ai = getGeminiClient();
  if (!ai) {
    res.status(503).json({
      error:
        'Gemini API key is not configured yet. Please add GEMINI_API_KEY in Settings > Secrets to enable live AI Market Analyst responses.',
    });
    return;
  }

  try {
    const contextBlock = marketSnapshot
      ? `\n\nCurrent desk snapshot (simulated feed):\n${JSON.stringify(marketSnapshot).slice(0, 2500)}`
      : '';
    const prompt = symbol
      ? `Focus instrument: ${String(symbol).slice(0, 24)}\nUser question: ${question.trim().slice(0, 1200)}${contextBlock}`
      : `User question: ${question.trim().slice(0, 1200)}${contextBlock}`;

    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      input: prompt,
      system_instruction:
        'You are the TradeIQ Market Analyst inside NextMind TradeIQ, an institutional multi-asset trading workstation. Provide concise, structured, quantitative analysis using plain text with clear headings (Bias & Regime, Key Drivers, Levels & Risk, Execution Note). Never guarantee returns or give personalized financial advice. Keep responses under 220 words. Always acknowledge when figures come from the provided desk snapshot.',
      generation_config: { thinking_level: 'low' },
      store: false,
    });

    const text = interaction.output_text?.trim();
    if (!text) {
      res.status(502).json({ error: 'The analyst returned an empty response. Please try again.' });
      return;
    }

    res.json({
      answer: text,
      model: 'gemini-helium',
      timestamp: new Date().toISOString(),
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Upstream AI service error';
    console.error('[/api/analyst] error:', message);
    res.status(502).json({
      error: message.includes('403') || message.includes('API_KEY')
        ? 'The configured Gemini API key was rejected. Check Settings > Secrets.'
        : `Unable to reach the AI Market Analyst right now (${message}).`,
    });
  }
});

async function startServer() {
  const isProd = process.env.NODE_ENV === 'production';
  const distPath = path.resolve(__dirname, 'dist');

  if (!isProd) {
    const { createServer } = await import('vite');
    const vite = await createServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else if (fs.existsSync(distPath)) {
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`NextMind TradeIQ server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
