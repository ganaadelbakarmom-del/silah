// دالة خادم على Netlify: تستقبل بيانات البحث، وتبني الأمر، وترسله إلى Gemini بالمفتاح المحفوظ في إعدادات الموقع.
// المفتاح لا يظهر في الصفحة أبدًا. ضعيه في Netlify باسم GEMINI_API_KEY.
import { buildPrompt, validPayload } from '../../js/prompt.js';

const MODELS = [process.env.GEMINI_MODEL, 'gemini-flash-latest', 'gemini-2.5-flash'].filter(Boolean);
const json = (status, body) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json; charset=utf-8' } });

export default async (req) => {
  if (req.method !== 'POST') return json(405, { error: 'bad_request' });
  const key = process.env.GEMINI_API_KEY;
  if (!key) return json(500, { error: 'no_key' });

  let payload;
  try { payload = await req.json(); } catch (e) { return json(400, { error: 'bad_request' }); }
  if (!validPayload(payload)) return json(400, { error: 'bad_request' });

  const prompt = buildPrompt(payload);
  for (const model of MODELS) {
    const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
      body: JSON.stringify({
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
        generationConfig: { temperature: 0.2, responseMimeType: 'application/json', maxOutputTokens: 800 },
      }),
    });
    if (res.status === 404) continue; // اسم النموذج غير متاح، جرّب التالي
    if (res.status === 429) return json(429, { error: 'rate_limited' });
    if (!res.ok) {
      console.error('Gemini error', res.status, await res.text().catch(() => ''));
      return json(502, { error: 'server' });
    }
    const data = await res.json();
    const text = (data.candidates?.[0]?.content?.parts || []).map((p) => p.text || '').join('');
    return json(200, { text, model });
  }
  return json(502, { error: 'server' });
};

export const config = { path: '/api/rank' };
