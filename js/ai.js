// المكوّن الذكي: ترتيب الباصات المطابقة بنموذج لغوي.
// التصفية تبقى بقواعد ثابتة، والنموذج يرتّب فقط ما اجتاز التصفية، ثم نتحقق من ردّه.
// الترتيب: Gemini عبر دالة الخادم (عند النشر على Netlify) ← Claude (داخل claude.ai) ← الخوارزمية الاحتياطية.
import { toPayload, buildPrompt } from './prompt.js';

const API = '/api/rank';
let samplePromise = null;
function getSample() {
  if (!samplePromise) {
    try { samplePromise = window.claude && window.claude.use ? window.claude.use('sample') : Promise.resolve(null); }
    catch (e) { samplePromise = Promise.resolve(null); }
  }
  return samplePromise;
}

export function verify(text, list) {
  const n = Math.min(3, list.length);
  let v;
  try {
    const a = text.indexOf('['); const z = text.lastIndexOf(']');
    if (a < 0 || z < a) throw new Error();
    v = JSON.parse(text.slice(a, z + 1));
  } catch (e) { return { ok: false, why: 'الرد ليس JSON صالحًا' }; }
  if (!Array.isArray(v) || v.length !== n) return { ok: false, why: `عدد الخيارات غير صحيح (المطلوب ${n})` };
  const byId = Object.fromEntries(list.map((r) => [r.bus.id, r]));
  const seen = new Set();
  for (const it of v) {
    if (!it || typeof it.bus_id !== 'string' || !byId[it.bus_id]) return { ok: false, why: 'ظهر رقم باص غير موجود في القائمة' };
    if (seen.has(it.bus_id)) return { ok: false, why: 'تكرر رقم باص' };
    seen.add(it.bus_id);
    if (typeof it.reason !== 'string' || !it.reason.trim()) return { ok: false, why: 'سبب فارغ' };
    if (it.reason.trim().split(/\s+/).length > 40) return { ok: false, why: 'السبب أطول من المسموح' };
  }
  v.sort((a, b) => (Number(a.rank) || 0) - (Number(b.rank) || 0));
  return { ok: true, items: v.map((it) => ({ ...byId[it.bus_id], reason: it.reason.trim() })) };
}

// Gemini عبر دالة Netlify — المفتاح محفوظ في الخادم وليس في الصفحة
async function askGemini(payload) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 20000);
  try {
    const res = await fetch(API, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload), signal: ctrl.signal });
    if (res.status === 404 || !(res.headers.get('content-type') || '').includes('application/json')) return { missing: true };
    const data = await res.json().catch(() => null);
    if (!data || (typeof data.text !== 'string' && !data.error)) return { missing: true };
    if (!res.ok || data.error) return { error: data.error || 'server' };
    return { text: String(data.text || ''), model: data.model || 'Gemini' };
  } catch (e) { return { missing: true }; }
  finally { clearTimeout(timer); }
}

const ERR = {
  rate_limited: 'تجاوز التطبيق حد الطلبات المجاني مؤقتًا',
  no_key: 'مفتاح Gemini غير مضبوط في إعدادات الموقع',
  bad_request: 'بيانات الطلب غير مكتملة',
  server: 'تعذّر الاتصال بالنموذج',
};

// يعيد { source: 'ai' | 'algo', provider, items, note, prompt, raw }
export async function rank(s, list) {
  const top = list.slice(0, 8);
  const payload = top.length ? toPayload(s, top) : null;
  const prompt = payload ? buildPrompt(payload) : '';
  const raws = [];
  const algo = (note) => ({ source: 'algo', provider: '', items: list.slice(0, 3), note, prompt, raw: raws.join('\n\n') });
  if (!top.length) return algo('');
  let why = '';

  // 1) Gemini
  let usedServer = false;
  for (let t = 0; t < 2; t++) {
    const g = await askGemini(payload);
    if (g.missing) break;
    usedServer = true;
    if (g.error) { why = ERR[g.error] || ERR.server; if (g.error === 'rate_limited' || g.error === 'no_key') break; continue; }
    raws.push(g.text);
    const v = verify(g.text, top);
    if (v.ok) return { source: 'ai', provider: 'Gemini', items: v.items, note: '', prompt, raw: raws.join('\n\n') };
    why = v.why;
  }
  if (usedServer) return algo(`${why}${raws.length > 1 ? ' بعد محاولتين' : ''}، فرُتّبت الباصات بالخوارزمية الاحتياطية.`);

  // 2) Claude داخل claude.ai
  let sample = null;
  try { sample = await getSample(); } catch (e) { sample = null; }
  if (!sample) return algo('الترتيب الذكي غير متاح في هذا العرض، فرُتّبت الباصات بالخوارزمية الاحتياطية.');
  for (let t = 0; t < 2; t++) {
    try {
      const res = await sample(prompt, { modelTier: 'quick' });
      raws.push(res.text);
      const v = verify(res.text, top);
      if (v.ok) return { source: 'ai', provider: 'Claude', items: v.items, note: '', prompt, raw: raws.join('\n\n') };
      why = v.why;
    } catch (e) {
      if (e && e.code === 'not_granted') return algo('لم يُسمح باستخدام الذكاء الاصطناعي، فرُتّبت الباصات بالخوارزمية الاحتياطية.');
      if (e && e.code === 'rate_limited') return algo('تجاوزتِ حد الطلبات مؤقتًا، فرُتّبت الباصات بالخوارزمية الاحتياطية.');
      why = 'تعذّر الاتصال بالنموذج';
    }
  }
  return algo(`${why} بعد محاولتين، فرُتّبت الباصات بالخوارزمية الاحتياطية.`);
}
