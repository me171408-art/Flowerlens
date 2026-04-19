import { FlowerResult } from '../types';

const GEMINI_API_KEY = 'AQ.Ab8RN6Iya1C57ngHRN5ATj31TRTO7kxIZC1c5g-hlbKLgxL7Mw';
const MODELS = ['gemini-2.0-flash', 'gemini-2.0-flash-lite', 'gemini-1.5-flash', 'gemini-2.5-flash'];

const LANGUAGE_NAMES: Record<string, string> = {
  tr: 'Turkish',
  en: 'English',
  fr: 'French',
  es: 'Spanish',
  de: 'German',
  ru: 'Russian',
  ar: 'Arabic',
};

function buildPrompt(lang: string): string {
  const langName = LANGUAGE_NAMES[lang] || 'English';
  return `You are a plant expert. Identify the plant, flower, cactus, succulent, tree, or any vegetation in this image.

Respond ONLY with a JSON object — no markdown, no extra text, just the raw JSON.

If a plant is visible, return:
{"name":"Common name in ${langName}","scientificName":"Genus species","confidence":0.9,"description":"1-2 sentences in ${langName}.","care":{"watering":"if known","sunlight":"if known","height":"if known","origin":"if known","bloom":"if known","type":"if known"},"tags":["tag1","tag2"]}

Rules:
- All text in ${langName} except scientificName (always Latin)
- Omit any care field you are unsure about
- If truly no plant: {"error":"No plant detected."}`;
}

async function callGemini(model: string, base64: string, mimeType: string, lang: string): Promise<Response> {
  const isBearer = GEMINI_API_KEY.startsWith('AQ.');
  const apiUrl = isBearer
    ? `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`
    : `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${GEMINI_API_KEY}`;
  return fetch(apiUrl, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(isBearer ? { Authorization: `Bearer ${GEMINI_API_KEY}` } : {}),
    },
    body: JSON.stringify({
      contents: [{ parts: [{ inlineData: { mimeType, data: base64 } }, { text: buildPrompt(lang) }] }],
      generationConfig: { temperature: 0.1, maxOutputTokens: 512 },
    }),
  });
}

function delay(ms: number) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

export async function identifyFlower(base64: string, mimeType: string = 'image/jpeg', lang: string = 'en'): Promise<FlowerResult> {
  let lastError = '';

  for (const model of MODELS) {
    for (let attempt = 0; attempt < 4; attempt++) {
      try {
        const response = await callGemini(model, base64, mimeType, lang);

        if (response.status === 503) {
          lastError = '503';
          await delay(2000 * (attempt + 1));
          continue;
        }

        if (response.status === 429) {
          lastError = '429';
          break; // quota exhausted for this model, try next
        }

        if (!response.ok) {
          lastError = `${response.status}`;
          throw new Error(`Sunucu hatası (${response.status}). Lütfen tekrar deneyin.`);
        }

        const data = await response.json();
        const text = data.candidates?.[0]?.content?.parts?.[0]?.text || '';

        if (!text) throw new Error('Boş yanıt alındı. Tekrar deneyin.');

        const jsonStart = text.indexOf('{');
        const jsonEnd = text.lastIndexOf('}');
        if (jsonStart === -1 || jsonEnd === -1) throw new Error('Geçersiz yanıt formatı.');
        const parsed = JSON.parse(text.slice(jsonStart, jsonEnd + 1));

        if (parsed.error) throw new Error('Bu fotoğrafta bitki tespit edilemedi.');

        return parsed as FlowerResult;

      } catch (err: any) {
        if (err.message.includes('bitki tespit') || err.message.includes('Sunucu')) {
          throw err;
        }
        lastError = err.message;
        await delay(1000);
      }
    }
  }

  if (lastError === '429') {
    throw new Error('API kotası doldu. Birkaç dakika bekleyip tekrar dene.');
  }
  if (lastError === '503') {
    throw new Error('Sunucu şu an yoğun. Birkaç saniye bekleyip tekrar dene.');
  }
  throw new Error(`Tanımlama başarısız (${lastError || 'bilinmeyen hata'}). İnternet bağlantını kontrol edip tekrar dene.`);
}
