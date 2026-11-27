// دالة خادم على Netlify: تستقبل بيانات البحث، وتبني الأمر، وترسله إلى Gemini بالمفتاح المحفوظ في إعدادات الموقع.
// المفتاح لا يظهر في الصفحة أبدًا. ضعيه في Netlify باسم GEMINI_API_KEY.
// إذا كان أحد النماذج مشغولًا (503) أو غير متاح (404) تجرّب الدالة النموذج التالي.
import { buildPrompt, validPayload } from '../../js/prompt.js';

const MODELS = [process.env.GEMINI_MODEL, 'gemini-flash-lite-latest', 'gemini-2.5-flash-lite', 'gemini-flash-latest', 'gemini-2.5-flash'].filter(Boolean);
const BUDGET_MS = 8500; // حد Netlify للدالة حوالي 10 ثوانٍ
const json = (status, body) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json; charset=utf-8' } });

export default async (req) => {
  if (req.method !== 'POST') return json(405, { error: 'bad_request' });
  const key = (process.env.GEMINI_API_KEY || '').trim();
  if (!key) return json(500, { error: 'no_key' });

  let payload;
  try { payload = await req.json(); } catch (e) { return json(400, { error: 'bad_request' }); }
  if (!validPayload(payload)) return json(400, { error: 'bad_request' });

  const prompt = buildPrompt(payload);
  const started = Date.now();
  let lastStatus = 0;
  for (const model of MODELS) {
    const left = BUDGET_MS - (Date.now() - started);
    if (left < 1500) break;
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), left);
    let res;
    try {
      res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
        method: 'POST',
        signal: ctrl.signal,
        headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
        body: JSON.stringify({
          contents: [{ role: 'user', parts: [{ text: prompt }] }],
          generationConfig: { temperature: 0.2, responseMimeType: 'application/json', maxOutputTokens: 800 },
        }),
      });
    } catch (e) {
      console.error('Gemini timeout or network error', model, String(e));
      lastStatus = 504;
      continue;
    } finally { clearTimeout(timer); }

    if (res.ok) {
      const data = await res.json();
      const text = (data.candidates?.[0]?.content?.parts || []).map((p) => p.text || '').join('');
      return json(200, { text, model });
    }
    lastStatus = res.status;
    console.error('Gemini error', model, res.status, (await res.text().catch(() => '')).slice(0, 300));
    if (res.status === 404 || res.status === 500 || res.status === 503) continue; // جرّب النموذج التالي
    if (res.status === 429) return json(429, { error: 'rate_limited' });
    break;
  }
  return json(502, { error: 'server', status: lastStatus });
};

export const config = { path: '/api/rank' };
