import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = 3000;

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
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

interface AnalyzedCaricatureResult {
  provider: 'gemini' | 'fallback';
  safe: boolean;
  safetyReason?: string;
  distressDetected: boolean;
  traits: {
    skinTone: string;
    hairStyle: 'spiky' | 'curly' | 'bald' | 'side_part' | 'bob' | 'pompadour' | 'bun';
    hairColor: string;
    facialHair: 'none' | 'stubble' | 'mustache' | 'beard';
    glassesSuggested: boolean;
    noseScale: number;
    jawWidth: number;
    outfitColor: string;
    suggestedExpression: 'angry' | 'goofy' | 'shocked' | 'sheepish';
  };
  quip: string;
}

interface CaricatureProvider {
  name: 'gemini' | 'fallback';
  analyzePhoto(input: {
    imageBase64?: string;
    mimeType?: string;
    category?: string;
    language?: string;
  }): Promise<AnalyzedCaricatureResult>;
}

const FALLBACK_PALETTES = [
  { skinTone: '#F4C29F', hairColor: '#27272A', outfitColor: '#2563EB', hairStyle: 'pompadour' as const },
  { skinTone: '#D99B72', hairColor: '#18181B', outfitColor: '#DC2626', hairStyle: 'spiky' as const },
  { skinTone: '#FCE0C8', hairColor: '#78350F', outfitColor: '#059669', hairStyle: 'curly' as const },
  { skinTone: '#A5694F', hairColor: '#18181B', outfitColor: '#D97706', hairStyle: 'side_part' as const },
];

class FallbackAvatarProvider implements CaricatureProvider {
  name = 'fallback' as const;

  async analyzePhoto(input: { category?: string }): Promise<AnalyzedCaricatureResult> {
    const idx = Math.floor(Math.random() * FALLBACK_PALETTES.length);
    const pick = FALLBACK_PALETTES[idx];
    const isWorkplace = input.category === 'colleagues';

    return {
      provider: 'fallback',
      safe: true,
      distressDetected: false,
      traits: {
        skinTone: pick.skinTone,
        hairStyle: pick.hairStyle,
        hairColor: pick.hairColor,
        facialHair: isWorkplace ? 'mustache' : 'none',
        glassesSuggested: isWorkplace,
        noseScale: 1.25,
        jawWidth: 1.15,
        outfitColor: pick.outfitColor,
        suggestedExpression: 'goofy',
      },
      quip: 'Okay, okay! Go easy on the cartoon hair!',
    };
  }
}

class GeminiCaricatureProvider implements CaricatureProvider {
  name = 'gemini' as const;

  async analyzePhoto(input: {
    imageBase64?: string;
    mimeType?: string;
    category?: string;
    language?: string;
  }): Promise<AnalyzedCaricatureResult> {
    const ai = getGeminiClient();
    if (!ai) {
      throw new Error('GEMINI_API_KEY_NOT_CONFIGURED');
    }

    if (!input.imageBase64 || !input.mimeType) {
      return new FallbackAvatarProvider().analyzePhoto(input);
    }

    const cleanBase64 = input.imageBase64.replace(/^data:image\/\w+;base64,/, '');

    const prompt = [
      'You are a friendly cartoon caricature designer and safety moderator for a lighthearted, non-violent cartoon stress-relief app.',
      'Inspect the uploaded image (which is discarded immediately after this single call and never stored):',
      '1. Safety check: set safe=false if the image contains nudity/sexual content, gore/violence, hate symbols, weapons, or appears to depict a minor/child in a target context.',
      '2. Extract stylized, playful cartoon caricature attributes (never cruel, never realistic):',
      '   - skinTone: hex color matching warm/cool cartoon skin tone (e.g., #F4C29F, #D99B72, #8D5524, #FCE0C8)',
      '   - hairStyle: one of spiky, curly, bald, side_part, bob, pompadour, bun',
      '   - hairColor: hex color',
      '   - facialHair: one of none, stubble, mustache, beard',
      '   - glassesSuggested: boolean',
      '   - noseScale: number between 0.9 and 1.4',
      '   - jawWidth: number between 0.9 and 1.35',
      '   - outfitColor: vibrant cartoon hex color',
      '   - suggestedExpression: one of angry, goofy, shocked, sheepish',
      `3. Write one short, playful, non-threatening cartoon quip (max 10 words) in language code "${input.language || 'en'}" suitable for category "${input.category || 'colleagues'}".`,
    ].join('\n');

    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: input.mimeType,
              data: cleanBase64,
            },
          },
          { text: prompt },
        ],
      },
      config: {
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            safe: { type: Type.BOOLEAN },
            safetyReason: { type: Type.STRING },
            distressDetected: { type: Type.BOOLEAN },
            skinTone: { type: Type.STRING },
            hairStyle: { type: Type.STRING },
            hairColor: { type: Type.STRING },
            facialHair: { type: Type.STRING },
            glassesSuggested: { type: Type.BOOLEAN },
            noseScale: { type: Type.NUMBER },
            jawWidth: { type: Type.NUMBER },
            outfitColor: { type: Type.STRING },
            suggestedExpression: { type: Type.STRING },
            quip: { type: Type.STRING },
          },
          required: ['safe', 'distressDetected', 'skinTone', 'hairStyle', 'hairColor', 'facialHair', 'glassesSuggested', 'noseScale', 'jawWidth', 'outfitColor', 'suggestedExpression', 'quip'],
        },
      },
    });

    const parsed = JSON.parse((response.text ?? '{}').trim());

    const allowedHair = ['spiky', 'curly', 'bald', 'side_part', 'bob', 'pompadour', 'bun'] as const;
    const allowedFacialHair = ['none', 'stubble', 'mustache', 'beard'] as const;
    const allowedExpr = ['angry', 'goofy', 'shocked', 'sheepish'] as const;

    const hairStyle = allowedHair.includes(parsed.hairStyle) ? parsed.hairStyle : 'side_part';
    const facialHair = allowedFacialHair.includes(parsed.facialHair) ? parsed.facialHair : 'none';
    const suggestedExpression = allowedExpr.includes(parsed.suggestedExpression) ? parsed.suggestedExpression : 'goofy';

    return {
      provider: 'gemini',
      safe: Boolean(parsed.safe),
      safetyReason: parsed.safetyReason || undefined,
      distressDetected: Boolean(parsed.distressDetected),
      traits: {
        skinTone: /^#[0-9A-Fa-f]{6}$/.test(parsed.skinTone) ? parsed.skinTone : '#F4C29F',
        hairStyle,
        hairColor: /^#[0-9A-Fa-f]{6}$/.test(parsed.hairColor) ? parsed.hairColor : '#27272A',
        facialHair,
        glassesSuggested: Boolean(parsed.glassesSuggested),
        noseScale: Math.min(1.4, Math.max(0.9, Number(parsed.noseScale) || 1.15)),
        jawWidth: Math.min(1.35, Math.max(0.9, Number(parsed.jawWidth) || 1.1)),
        outfitColor: /^#[0-9A-Fa-f]{6}$/.test(parsed.outfitColor) ? parsed.outfitColor : '#2563EB',
        suggestedExpression,
      },
      quip: typeof parsed.quip === 'string' && parsed.quip.trim() ? parsed.quip.trim() : 'Hey! Keep it cartoonish!',
    };
  }
}

const DISTRESS_REGEX = /\b(kill myself|hurt myself|suicide|end my life|self[- ]?harm|kill him|kill her|kill them|murder|stab|shoot|bomb|hang myself)\b/i;
const PROFANITY_REGEX = /\b(fuck|shit|bitch|asshole|cunt|slur|rape|terrorist)\b/i;

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '6mb' }));

  const geminiProvider = new GeminiCaricatureProvider();
  const fallbackProvider = new FallbackAvatarProvider();

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, aiReady: Boolean(getGeminiClient()) });
  });

  app.post('/api/caricature/analyze', async (req, res) => {
    const { imageBase64, mimeType, category, language, useFallback } = req.body ?? {};

    if (useFallback) {
      const result = await fallbackProvider.analyzePhoto({ category });
      return res.json(result);
    }

    try {
      const result = await geminiProvider.analyzePhoto({
        imageBase64,
        mimeType,
        category,
        language,
      });

      if (!result.safe) {
        return res.status(422).json({
          error: 'SAFETY_BLOCKED',
          message: result.safetyReason || 'This image cannot be used. Please choose another playful photo or use a cartoon avatar.',
          safe: false,
        });
      }

      return res.json(result);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Unknown error';
      console.error('Caricature analysis error:', msg);
      // Propagate clear error + allow client to offer instant fallback avatar
      return res.status(502).json({
        error: 'PROVIDER_UNAVAILABLE',
        message: msg === 'GEMINI_API_KEY_NOT_CONFIGURED'
          ? 'AI caricature service is not configured yet. You can switch to the instant cartoon avatar.'
          : 'Could not analyze photo right now. You can retry or use our instant cartoon avatar.',
        fallbackSuggested: true,
      });
    }
  });

  app.post('/api/safety/check-text', async (req, res) => {
    const { text, language } = req.body ?? {};
    const raw = typeof text === 'string' ? text.trim() : '';

    if (!raw) {
      return res.json({ safe: true, distressDetected: false, sanitizedText: '' });
    }

    if (DISTRESS_REGEX.test(raw)) {
      return res.json({
        safe: false,
        distressDetected: true,
        sanitizedText: '',
        message: 'It sounds like things feel really heavy right now. Please take a gentle pause — support is available.',
      });
    }

    if (PROFANITY_REGEX.test(raw)) {
      return res.json({
        safe: false,
        distressDetected: false,
        sanitizedText: '',
        message: 'Let us keep lines playful, goofy, and non-abusive!',
      });
    }

    const ai = getGeminiClient();
    if (!ai) {
      return res.json({ safe: true, distressDetected: false, sanitizedText: raw });
    }

    try {
      const checkResp = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: `Check this short user input for a lighthearted comic stress-relief app (language: ${language || 'en'}): "${raw}".
Return JSON with:
- safe: false if hateful, threatening, sexually explicit, harassing, or abusive; true if playful/mild venting
- distressDetected: true if the user expresses real self-harm, severe crisis, or real-world violence intent
- message: brief polite explanation in ${language || 'en'} if safe=false`,
        config: {
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              safe: { type: Type.BOOLEAN },
              distressDetected: { type: Type.BOOLEAN },
              message: { type: Type.STRING },
            },
            required: ['safe', 'distressDetected'],
          },
        },
      });
      const verdict = JSON.parse((checkResp.text ?? '{}').trim());
      return res.json({
        safe: Boolean(verdict.safe),
        distressDetected: Boolean(verdict.distressDetected),
        sanitizedText: verdict.safe ? raw : '',
        message: verdict.message || undefined,
      });
    } catch {
      return res.json({ safe: true, distressDetected: false, sanitizedText: raw });
    }
  });

  app.post('/api/comic/one-liner', async (req, res) => {
    const { category, language, nickname } = req.body ?? {};
    const ai = getGeminiClient();
    if (!ai) {
      return res.status(503).json({ error: 'UNAVAILABLE' });
    }

    try {
      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: `Generate 1 short, silly, harmless cartoon comeback (max 10 words) spoken by a caricature named "${nickname || 'Boss'}" in category "${category || 'colleagues'}". Language code: "${language || 'en'}". Must be completely lighthearted and non-threatening.`,
        config: {
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        },
      });
      return res.json({ line: (response.text ?? '').trim().replace(/^"|"$/g, '') });
    } catch {
      return res.status(502).json({ error: 'FAILED' });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Punch the Boss server running at http://localhost:${PORT}`);
  });
}

startServer();
