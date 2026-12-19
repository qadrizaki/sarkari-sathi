import 'dotenv/config';
import express from 'express';
import type { Request, Response } from 'express';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const MODEL = 'gemini-helium';

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
});

const LANG_NAMES: Record<string, string> = {
  en: 'simple, friendly English (easy for Indian rural citizens)',
  hi: 'simple, friendly everyday Hindi in Devanagari script (आसान बोलचाल की हिंदी)',
  mr: 'simple, friendly everyday Marathi in Devanagari script (सोपी दैनंदिन मराठी)',
};

const BLOCKED_KEY_RE =
  /aadha?r|uid\b|pan\b|ifsc|account.?no|account.?num|bank.?num|phone|mobile|cell|email|password|otp|pin.?code|street|house.?no/i;

const LONG_DIGIT_RE = /\b\d[\d\s-]{8,}\d\b/g;

const ALLOWED_IMAGE_MIME = new Set(['image/jpeg', 'image/png', 'image/webp']);

const BOOLEAN_FIELDS = new Set([
  'isFarmer',
  'isWidow',
  'hasDisability',
  'isPregnantOrLactating',
  'hasPuccaHouse',
  'hasLPGConnection',
  'hasBankAccount',
  'isIncomeTaxPayer',
  'isGovernmentEmployee',
  'isEPFOorESICorNPSMember',
  'isStreetVendor',
  'isTraditionalArtisan',
  'householdBreadwinnerDiedRecently',
  'wantsToStartBusiness',
]);

const NUMBER_FIELDS = new Set([
  'age',
  'landHoldingHectares',
  'annualHouseholdIncomeINR',
  'monthlyIncomeINR',
  'disabilityPercent',
  'numberOfChildren',
  'numberOfDaughtersUnder10',
]);

const NUMBER_ARRAY_FIELDS = new Set(['childrenAges']);

function sanitizeString(value: string): string {
  return value.replace(LONG_DIGIT_RE, '[redacted]').trim().slice(0, 600);
}

function coerceProfileValue(
  key: string,
  raw: unknown
): string | number | boolean | number[] | null {
  if (raw === null || raw === undefined) return null;

  if (BOOLEAN_FIELDS.has(key)) {
    if (typeof raw === 'boolean') return raw;
    if (typeof raw === 'string') {
      const low = raw.trim().toLowerCase();
      if (low === 'true' || low === 'yes') return true;
      if (low === 'false' || low === 'no') return false;
    }
    return null;
  }

  if (NUMBER_ARRAY_FIELDS.has(key)) {
    if (Array.isArray(raw)) {
      const nums = raw.map((v) => Number(v)).filter((n) => Number.isFinite(n) && n >= 0 && n <= 120);
      return nums.length > 0 ? nums : null;
    }
    if (typeof raw === 'string') {
      const cleaned = raw.replace(/^\[|\]$/g, '');
      const nums = cleaned
        .split(/[,\s]+/)
        .map((s) => s.trim())
        .filter(Boolean)
        .map((s) => Number(s))
        .filter((n) => Number.isFinite(n) && n >= 0 && n <= 120);
      return nums.length > 0 ? nums : null;
    }
    return null;
  }

  if (NUMBER_FIELDS.has(key)) {
    if (typeof raw === 'number' && Number.isFinite(raw)) return raw;
    if (typeof raw === 'string') {
      const stripped = raw.replace(/[,₹\s]/g, '').trim();
      if (!stripped) return null;
      const n = Number(stripped);
      return Number.isFinite(n) ? n : null;
    }
    return null;
  }

  if (typeof raw === 'boolean') return raw;
  if (typeof raw === 'number') return Number.isFinite(raw) ? raw : null;
  if (typeof raw === 'string') {
    const cleaned = sanitizeString(raw);
    if (!cleaned || cleaned === '[redacted]') return null;
    // Canonical enum normalizations for strict equality in checkEligibility.ts
    if (key === 'areaType') {
      const low = cleaned.toLowerCase();
      if (low === 'rural' || low === 'urban') return low;
      return null;
    }
    if (key === 'gender') {
      const low = cleaned.toLowerCase();
      if (low === 'female' || low === 'male' || low === 'other') return low;
      return null;
    }
    if (key === 'socialCategory') {
      const up = cleaned.toUpperCase();
      if (up === 'SC' || up === 'ST' || up === 'OBC') return up;
      if (up === 'GENERAL' || up === 'GEN') return 'General';
      return null;
    }
    if (key === 'rationCardType') {
      const up = cleaned.toUpperCase();
      if (up === 'APL' || up === 'PHH' || up === 'BPL' || up === 'AAY') return up;
      if (up === 'NONE' || up === 'NO') return 'none';
      return null;
    }
    return cleaned.slice(0, 120);
  }
  return null;
}

function sanitizeExtractedProfile(
  rawObj: unknown,
  allowedKeys: Set<string>
): Record<string, string | number | boolean | number[]> {
  const result: Record<string, string | number | boolean | number[]> = {};
  if (!rawObj || typeof rawObj !== 'object' || Array.isArray(rawObj)) {
    return result;
  }

  for (const [key, val] of Object.entries(rawObj as Record<string, unknown>)) {
    if (!allowedKeys.has(key)) continue;
    if (BLOCKED_KEY_RE.test(key)) continue;
    const coerced = coerceProfileValue(key, val);
    if (coerced !== null) {
      result[key] = coerced;
    }
  }
  return result;
}

function buildFieldSchemaLines(
  validFields: string[],
  descriptions: Record<string, unknown>
): string {
  return validFields
    .map((key) => {
      const d = typeof descriptions[key] === 'string' ? sanitizeString(descriptions[key] as string) : '';
      return d ? `- ${key}: ${d}` : `- ${key}`;
    })
    .join('\n');
}

function getLang(val: unknown): 'en' | 'hi' | 'mr' {
  if (val === 'hi' || val === 'mr' || val === 'en') return val;
  return 'en';
}

function getApiErrorInfo(err: unknown, lang: 'en' | 'hi' | 'mr'): { status: number; message: string } {
  const rawMessage = err instanceof Error ? err.message : String(err);
  const statusMatch =
    (err as { status?: number })?.status ||
    (rawMessage.includes('429') ? 429 : rawMessage.includes('403') ? 403 : rawMessage.includes('400') ? 400 : 500);

  if (!process.env.GEMINI_API_KEY) {
    const msgs = {
      en: 'Assistant service is not configured yet. Please check Settings > Secrets for GEMINI_API_KEY.',
      hi: 'सहायक सेवा अभी सेट नहीं हुई है। कृपया Settings > Secrets में GEMINI_API_KEY जांचें।',
      mr: 'मदतनीस सेवा अद्याप सुरू झालेली नाही. कृपया Settings > Secrets मध्ये GEMINI_API_KEY तपासा.',
    };
    return { status: 503, message: msgs[lang] };
  }

  if (statusMatch === 429) {
    const msgs = {
      en: 'Too many requests right now. Please wait a moment and try again.',
      hi: 'अभी बहुत अनुरोध आ रहे हैं। कृपया थोड़ा रुककर फिर कोशिश करें।',
      mr: 'सध्या खूप विनंत्या येत आहेत. कृपया थोडा वेळ थांबून पुन्हा प्रयत्न करा.',
    };
    return { status: 429, message: msgs[lang] };
  }

  if (statusMatch === 403 || rawMessage.toLowerCase().includes('api_key')) {
    const msgs = {
      en: 'Could not reach the assistant. Please check the API key in Settings > Secrets.',
      hi: 'सहायक से जुड़ने में समस्या हुई। कृपया Settings > Secrets में API कुंजी जांचें।',
      mr: 'मदतनीसाशी जोडता आले नाही. कृपया Settings > Secrets मध्ये API किल्ली तपासा.',
    };
    return { status: 502, message: msgs[lang] };
  }

  const msgs = {
    en: 'Sorry, something went wrong. Please try again or tap the profile button to enter details.',
    hi: 'क्षमा करें, कुछ गड़बड़ हुई। कृपया फिर कोशिश करें या सीधे प्रोफ़ाइल में जानकारी भरें।',
    mr: 'माफ करा, काहीतरी अडचण आली. कृपया पुन्हा प्रयत्न करा किंवा थेट प्रोफाइलमध्ये माहिती भरा.',
  };
  return { status: 500, message: msgs[lang] };
}

function parseJsonSafe<T>(text: string | undefined, fallback: T): T {
  if (!text) return fallback;
  const trimmed = text.trim();
  const unfenced = trimmed
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();
  try {
    return JSON.parse(unfenced) as T;
  } catch {
    return fallback;
  }
}

async function createApp() {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '8mb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true });
  });

  app.post('/api/chat', async (req: Request, res: Response) => {
    const lang = getLang(req.body?.language);
    try {
      if (!process.env.GEMINI_API_KEY) {
        const info = getApiErrorInfo(new Error('missing key'), lang);
        res.status(info.status).json({ error: info.message });
        return;
      }

      const message = typeof req.body?.message === 'string' ? sanitizeString(req.body.message) : '';
      const fieldDescriptionsRaw =
        req.body?.profileFieldDescriptions &&
        typeof req.body.profileFieldDescriptions === 'object' &&
        !Array.isArray(req.body.profileFieldDescriptions)
          ? (req.body.profileFieldDescriptions as Record<string, unknown>)
          : {};

      const validFieldsRaw = Array.isArray(req.body?.validFields)
        ? req.body.validFields
        : Object.keys(fieldDescriptionsRaw);
      const validFields = validFieldsRaw
        .filter((f: unknown): f is string => typeof f === 'string' && !BLOCKED_KEY_RE.test(f))
        .slice(0, 60);
      const allowedSet = new Set<string>(validFields);

      const coreMissing = Array.isArray(req.body?.coreMissing)
        ? req.body.coreMissing.filter((f: unknown): f is string => typeof f === 'string' && allowedSet.has(f))
        : [];
      const nextFields = Array.isArray(req.body?.nextFields)
        ? req.body.nextFields
            .filter((f: unknown): f is string => typeof f === 'string' && allowedSet.has(f))
            .slice(0, 3)
        : [];
      const currentProfile = sanitizeExtractedProfile(req.body?.profile, allowedSet);
      const historyRaw = Array.isArray(req.body?.history) ? req.body.history.slice(-8) : [];
      const historyLines = historyRaw
        .filter(
          (m: unknown): m is { role: string; text: string } =>
            !!m &&
            typeof m === 'object' &&
            typeof (m as { text?: unknown }).text === 'string' &&
            ((m as { role?: unknown }).role === 'user' || (m as { role?: unknown }).role === 'assistant')
        )
        .map(
          (m: { role: string; text: string }) =>
            `${m.role === 'user' ? 'Citizen' : 'Saathi'}: ${sanitizeString(m.text)}`
        )
        .join('\n');

      const targetFields = coreMissing.length > 0 ? coreMissing : nextFields;
      const schemaGuide = buildFieldSchemaLines(validFields, fieldDescriptionsRaw);

      const systemInstruction = `You are "Sarkari Saathi" (सरकारी साथी), a warm, patient voice-first guide helping Indian citizens fill out their basic profile so a separate rule-based checker can match them to government welfare schemes.

STRICT RULES:
1. Language: ALWAYS write "reply" in ${LANG_NAMES[lang]}.
2. NEVER decide, guess, or promise whether the user is eligible for any scheme.
3. NEVER mention specific scheme names, benefit amounts, deadlines, or documents.
4. NEVER ask for, repeat, or store Aadhaar numbers, bank account numbers, IFSC codes, phone numbers, or addresses.
5. Extract ONLY factual values stated by the user into "updates" (array of { field, value } entries) using ONLY the exact field names below:
${schemaGuide}

EXACT NORMALIZATION RULES:
- state: full state name in English (e.g., "Maharashtra", "Uttar Pradesh", "Bihar").
- areaType: exactly "rural" or "urban".
- gender: exactly "female", "male", or "other".
- socialCategory: exactly "General", "OBC", "SC", or "ST".
- rationCardType: exactly "none", "APL", "PHH", "BPL", or "AAY".
- Booleans (isFarmer, isWidow, hasDisability, isPregnantOrLactating, hasPuccaHouse, hasLPGConnection, hasBankAccount, isIncomeTaxPayer, isGovernmentEmployee, isEPFOorESICorNPSMember, isStreetVendor, isTraditionalArtisan, householdBreadwinnerDiedRecently, wantsToStartBusiness): return "true" or "false".
- Numbers (age, landHoldingHectares, annualHouseholdIncomeINR, monthlyIncomeINR, disabilityPercent, numberOfChildren, numberOfDaughtersUnder10): return digits only. Convert acres to hectares using 1 acre = 0.405 ha.
- If user says monthly income (e.g., "12,000 per month"), set monthlyIncomeINR to 12000 AND annualHouseholdIncomeINR to 144000 unless they give a separate household income.
- If user says annual household income (e.g., "72,000 a year"), set annualHouseholdIncomeINR to 72000.
- childrenAges: comma-separated numbers like "6, 9".
- If user says they are a farmer, set occupation="farmer" and isFarmer="true".
- If user says they are a street vendor, set occupation="street vendor" and isStreetVendor="true".
- If user says they are a traditional artisan (carpenter, potter, tailor, blacksmith, weaver, etc.), set isTraditionalArtisan="true".
- If user says they are pregnant or breastfeeding/lactating, set isPregnantOrLactating="true".

6. After extracting from the citizen's message, look at the remaining priority fields: ${targetFields.length > 0 ? targetFields.join(', ') : '(NONE — all needed questions asked)'}.
   - Do NOT ask about a field you just extracted in "updates" or that already exists in the known profile.
   - Ask AT MOST ONE short, friendly question in "reply" about the FIRST still-missing field from the priority list above, and put that exact field name in "nextField".
   - If NO priority fields remain to ask, set "nextField" to "" and "readyToCheck" to true, and warmly invite the citizen to review their profile and check schemes.
   - Keep "reply" very short (1–2 short simple sentences, suitable to be read aloud).`;

      const prompt = `Known profile before this message: ${JSON.stringify(currentProfile)}
Recent conversation:
${historyLines || '(none)'}

Citizen just said: ${message || '(Start the conversation by warmly greeting and asking the first missing core field.)'}

Return valid JSON matching the schema.`;

      const interaction = await ai.interactions.create({
        model: MODEL,
        system_instruction: systemInstruction,
        input: prompt,
        store: false,
        generation_config: { thinking_level: 'low' },
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              reply: { type: 'string', description: 'Short friendly reply in the chosen language, max 1 question.' },
              updates: {
                type: 'array',
                description: 'Profile field updates extracted strictly from what the citizen said.',
                items: {
                  type: 'object',
                  properties: {
                    field: { type: 'string' },
                    value: { type: 'string', description: 'Scalar string ("true"/"false" for booleans, digits for numbers, comma-separated numbers for childrenAges).' },
                  },
                  required: ['field', 'value'],
                },
              },
              nextField: { type: 'string', description: 'The single field being asked next, or empty string if none.' },
              readyToCheck: { type: 'boolean' },
            },
            required: ['reply', 'updates', 'nextField', 'readyToCheck'],
          },
        },
      });

      const parsed = parseJsonSafe<{
        reply?: string;
        updates?: Array<{ field?: string; value?: unknown }>;
        nextField?: string;
        readyToCheck?: boolean;
      }>(interaction.output_text, {});

      const rawMap: Record<string, unknown> = {};
      if (Array.isArray(parsed.updates)) {
        for (const item of parsed.updates) {
          if (item && typeof item.field === 'string') {
            rawMap[item.field] = item.value;
          }
        }
      }

      const safeUpdates = sanitizeExtractedProfile(rawMap, allowedSet);
      const safeNextField =
        typeof parsed.nextField === 'string' && allowedSet.has(parsed.nextField) && !BLOCKED_KEY_RE.test(parsed.nextField)
          ? parsed.nextField
          : '';
      const safeReply = typeof parsed.reply === 'string' ? sanitizeString(parsed.reply) : '';

      res.json({
        reply: safeReply,
        updates: safeUpdates,
        nextField: safeNextField,
        readyToCheck: Boolean(parsed.readyToCheck),
      });
    } catch (err) {
      const info = getApiErrorInfo(err, lang);
      res.status(info.status).json({ error: info.message });
    }
  });

  app.post('/api/explain', async (req: Request, res: Response) => {
    const lang = getLang(req.body?.language);
    try {
      if (!process.env.GEMINI_API_KEY) {
        const info = getApiErrorInfo(new Error('missing key'), lang);
        res.status(info.status).json({ error: info.message });
        return;
      }

      const eligible = Array.isArray(req.body?.eligible)
        ? req.body.eligible.slice(0, 25).map((s: Record<string, unknown>) => ({
            name: typeof s?.name === 'string' ? sanitizeString(s.name) : '',
            benefit: typeof s?.benefit === 'string' ? sanitizeString(s.benefit) : '',
            reasons: Array.isArray(s?.reasons)
              ? s.reasons.filter((r: unknown): r is string => typeof r === 'string').slice(0, 5).map(sanitizeString)
              : [],
          }))
        : [];

      const maybe = Array.isArray(req.body?.maybe)
        ? req.body.maybe.slice(0, 15).map((s: Record<string, unknown>) => ({
            name: typeof s?.name === 'string' ? sanitizeString(s.name) : '',
          }))
        : [];

      const systemInstruction = `You are "Sarkari Saathi" (सरकारी साथी) reading scheme match results aloud to an Indian citizen in ${LANG_NAMES[lang]}.

STRICT RULES:
- Use ONLY the scheme names, benefits, and reasons provided below.
- NEVER invent any scheme, rupee amount, deadline, link, or document not present in the input.
- Do NOT make up eligibility decisions; simply summarize what the checker returned.
- Keep it warm, reassuring, simple, and short: 3 to 5 brief sentences suitable for speaking aloud. No bullet symbols, no markdown, no URLs.`;

      const prompt = `Eligible schemes returned by checker: ${JSON.stringify(eligible)}
Maybe schemes needing more details: ${JSON.stringify(maybe)}

Write a short spoken explanation in ${LANG_NAMES[lang]}.`;

      const interaction = await ai.interactions.create({
        model: MODEL,
        system_instruction: systemInstruction,
        input: prompt,
        store: false,
        generation_config: { thinking_level: 'low' },
      });

      const explanation = sanitizeString(interaction.output_text ?? '');
      res.json({ explanation });
    } catch (err) {
      const info = getApiErrorInfo(err, lang);
      res.status(info.status).json({ error: info.message });
    }
  });

  app.post('/api/scan-document', async (req: Request, res: Response) => {
    const lang = getLang(req.body?.language);
    try {
      if (!process.env.GEMINI_API_KEY) {
        const info = getApiErrorInfo(new Error('missing key'), lang);
        res.status(info.status).json({ error: info.message });
        return;
      }

      const rawBase64 = typeof req.body?.imageBase64 === 'string' ? req.body.imageBase64.trim() : '';
      const mimeType = typeof req.body?.mimeType === 'string' ? req.body.mimeType.trim().toLowerCase() : '';

      if (!rawBase64 || !ALLOWED_IMAGE_MIME.has(mimeType)) {
        const msg =
          lang === 'hi'
            ? 'कृपया एक सही फोटो (JPG, PNG या WebP) चुनें।'
            : lang === 'mr'
              ? 'कृपया योग्य फोटो (JPG, PNG किंवा WebP) निवडा.'
              : 'Please upload a valid JPG, PNG, or WebP photo.';
        res.status(400).json({ error: msg });
        return;
      }

      if (rawBase64.length > 8_000_000) {
        const msg =
          lang === 'hi'
            ? 'फोटो बहुत बड़ी है। कृपया छोटी फोटो अपलोड करें।'
            : lang === 'mr'
              ? 'फोटो खूप मोठा आहे. कृपया लहान फोटो निवडा.'
              : 'Photo is too large. Please choose a smaller photo.';
        res.status(413).json({ error: msg });
        return;
      }

      const fieldDescriptionsRaw =
        req.body?.profileFieldDescriptions &&
        typeof req.body.profileFieldDescriptions === 'object' &&
        !Array.isArray(req.body.profileFieldDescriptions)
          ? (req.body.profileFieldDescriptions as Record<string, unknown>)
          : {};

      const validFieldsRaw = Array.isArray(req.body?.validFields)
        ? req.body.validFields
        : Object.keys(fieldDescriptionsRaw);
      const validFields = validFieldsRaw
        .filter((f: unknown): f is string => typeof f === 'string' && !BLOCKED_KEY_RE.test(f))
        .slice(0, 60);
      const allowedSet = new Set<string>(validFields);
      const schemaGuide = buildFieldSchemaLines(validFields, fieldDescriptionsRaw);

      const systemInstruction = `You read Indian government certificate photos (such as Income Certificate, Caste Certificate, or Land Record / 7/12 / Khatauni) to suggest profile fields for the user to confirm.

STRICT PRIVACY & ACCURACY RULES:
1. Completely IGNORE Aadhaar numbers, bank account numbers, IFSC codes, phone numbers, mobile numbers, emails, and exact street addresses. NEVER include them anywhere in your response.
2. Suggest ONLY clearly readable values matching these exact field names:
${schemaGuide}
   - Examples: state, district, socialCategory ("General" | "OBC" | "SC" | "ST"), annualHouseholdIncomeINR (annual number in rupees), landHoldingHectares (number in hectares; 1 acre = 0.405 ha), isFarmer ("true" if land record clearly shows agricultural land), areaType ("rural" | "urban" if clearly indicated).
3. If the photo is blurry, not a certificate, or shows nothing clearly readable from the allowlist, return an empty suggestions array and explain gently in ${LANG_NAMES[lang]}.
4. Write the "note" and each suggestion "evidence" in ${LANG_NAMES[lang]}, keeping them very short and simple. Never include any long numbers that look like ID or phone numbers.`;

      const interaction = await ai.interactions.create({
        model: MODEL,
        system_instruction: systemInstruction,
        store: false,
        generation_config: { thinking_level: 'low' },
        input: [
          {
            type: 'image',
            mime_type: mimeType,
            data: rawBase64,
          },
          {
            type: 'text',
            text: `Read this certificate photo and suggest profile fields from: ${validFields.join(', ')}. Ignore any Aadhaar, bank account, or phone numbers. Reply in JSON.`,
          },
        ],
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              documentType: { type: 'string', description: 'Short label like Income Certificate, Caste Certificate, Land Record, or Unclear.' },
              note: { type: 'string', description: 'One short friendly sentence explaining what was found.' },
              suggestions: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    field: { type: 'string' },
                    value: { type: 'string' },
                    evidence: { type: 'string', description: 'Short plain description of where this came from on the paper (no ID numbers).' },
                  },
                  required: ['field', 'value', 'evidence'],
                },
              },
            },
            required: ['documentType', 'note', 'suggestions'],
          },
        },
      });

      const parsed = parseJsonSafe<{
        documentType?: string;
        note?: string;
        suggestions?: Array<{ field?: string; value?: unknown; evidence?: string }>;
      }>(interaction.output_text, {});

      const suggestions: Array<{ field: string; value: string | number | boolean | number[]; evidence: string }> = [];
      const seen = new Set<string>();

      if (Array.isArray(parsed.suggestions)) {
        for (const s of parsed.suggestions) {
          if (!s || typeof s.field !== 'string') continue;
          if (!allowedSet.has(s.field) || BLOCKED_KEY_RE.test(s.field) || seen.has(s.field)) continue;
          const coerced = coerceProfileValue(s.field, s.value);
          if (coerced === null) continue;
          seen.add(s.field);
          suggestions.push({
            field: s.field,
            value: coerced,
            evidence: typeof s.evidence === 'string' ? sanitizeString(s.evidence) : '',
          });
        }
      }

      res.json({
        documentType: typeof parsed.documentType === 'string' ? sanitizeString(parsed.documentType) : '',
        note: typeof parsed.note === 'string' ? sanitizeString(parsed.note) : '',
        suggestions,
      });
    } catch (err) {
      const info = getApiErrorInfo(err, lang);
      res.status(info.status).json({ error: info.message });
    }
  });

  const isProd = process.env.NODE_ENV === 'production';
  const distDir = path.resolve(__dirname, 'dist');

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else if (fs.existsSync(distDir)) {
    app.use(express.static(distDir));
    app.get(/^(?!\/api\/).*/, (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Sarkari Saathi server listening on port ${PORT}`);
  });
}

createApp().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
