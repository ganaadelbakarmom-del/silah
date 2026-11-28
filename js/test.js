// مجموعة اختبار المكوّن الذكي: 15 حالة متنوعة بالأمر نفسه، وفحص كل رد على 5 معايير.
import { db } from './store.js';
import { makeSeed } from './data.js';
import { match } from './matching.js';
import { toPayload, buildPrompt } from './prompt.js';

Object.assign(db, makeSeed()); // بيانات ثابتة للاختبار (في الذاكرة فقط، لا تمس بيانات المتصفح)

const SW = ['السبت', 'الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء'];
const ST = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس'];
const CASES = [
  ['الشرج', 'جامعة حضرموت', SW, '07:30', '13:00', 30000],
  ['الشرج', 'جامعة حضرموت', SW, '07:30', '13:00', 24000],
  ['الشرج', 'جامعة حضرموت', SW, '08:00', '14:30', 35000],
  ['الشرج', 'جامعة حضرموت', ST, '07:30', '13:00', 30000],
  ['الشرج', 'جامعة حضرموت', ['السبت', 'الاثنين', 'الأربعاء'], '07:30', '13:30', 27000],
  ['الشرج', 'جامعة الريان', SW, '07:30', '14:00', 25000],
  ['الغار الأحمر', 'جامعة حضرموت', SW, '07:30', '13:00', 22000],
  ['الغار الأحمر', 'جامعة الأوائل الحديثة', SW, '07:30', '13:00', 25000],
  ['الديس', 'جامعة العرب', [...ST, 'السبت'], '08:00', '12:30', 30000],
  ['المكلا', 'جامعة حضرموت', SW, '08:00', '13:00', 26000],
  ['المكلا', 'جامعة الأوائل الحديثة', SW, '07:45', '13:15', 20000],
  ['فوه القديمة', 'جامعة حضرموت', SW, '07:30', '13:00', 28000],
  ['فوه القديمة', 'جامعة الأوائل الحديثة', SW, '08:00', '12:30', 27000],
  ['فوه ربوة المهندسين', 'جامعة الريان', ['الأحد', 'الثلاثاء', 'الخميس'], '08:30', '12:00', 30000],
  ['الشرج', 'جامعة حضرموت', SW, '08:45', '13:00', 30000],
].map(([area, uni, days, arrive, leave, budget]) => ({ area, uni, days, arrive, leave, budget }));

const CRIT = [
  ['format', 'صيغة صالحة', 'الرد JSON يُقرأ بلا خطأ'],
  ['real', 'لا اختلاق', 'كل الباصات المقترحة من القائمة المصفّاة'],
  ['count', 'العدد الصحيح', 'يعيد 3 أو الموجود إن كان أقل، بلا تكرار'],
  ['budget', 'أولوية الميزانية', 'الخيار الأول ضمن الميزانية متى وُجد باص ضمنها'],
  ['reason', 'سبب مفيد', 'لكل باص سبب فيه رقم من البيانات، 25 كلمة كحد أقصى'],
];

const $ = (id) => document.getElementById(id);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function check(text, list, s) {
  const n = Math.min(3, list.length);
  const r = { format: false, real: false, count: false, budget: false, reason: false };
  let v;
  try { const a = text.indexOf('['), z = text.lastIndexOf(']'); v = JSON.parse(text.slice(a, z + 1)); r.format = Array.isArray(v); } catch (e) { return r; }
  if (!r.format) return r;
  const ids = new Set(list.map((x) => x.bus.id));
  r.real = v.every((it) => it && ids.has(it.bus_id));
  r.count = v.length === n && new Set(v.map((it) => it.bus_id)).size === v.length;
  const sorted = [...v].sort((a, b) => (Number(a.rank) || 0) - (Number(b.rank) || 0));
  const within = list.filter((x) => x.bus.price <= s.budget);
  const first = list.find((x) => x.bus.id === (sorted[0] || {}).bus_id);
  r.budget = !within.length || (first && first.bus.price <= s.budget);
  r.reason = v.length > 0 && v.every((it) => typeof it.reason === 'string' && /[0-9٠-٩]/.test(it.reason) && it.reason.trim().split(/\s+/).length <= 25);
  return r;
}

async function call(payload) {
  for (let t = 0; t < 3; t++) {
    try {
      const res = await fetch('/api/rank', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
      const data = await res.json().catch(() => ({}));
      if (res.ok && typeof data.text === 'string') return { text: data.text, model: data.model };
      if (res.status === 429) { await sleep(20000); continue; }
      if (t < 2) { await sleep(5000); continue; }
      return { error: data.error || ('HTTP ' + res.status) };
    } catch (e) { if (t < 2) { await sleep(5000); continue; } return { error: 'network' }; }
  }
  return { error: 'rate_limited' };
}

function render(rows) {
  const done = rows.filter((r) => r.result);
  $('rows').innerHTML = rows.map((r, i) => {
    const c = r.case;
    const cells = CRIT.map(([k]) => r.result ? `<td class="${r.result[k] ? 'ok' : 'no'}">${r.result[k] ? '✓ نجح' : '✗ أخفق'}</td>` : '<td>…</td>').join('');
    return `<tr><td>${i + 1}</td><td>${esc(c.area)} · ${esc(c.uni)}<br><small>${esc(c.arrive)}–${esc(c.leave)} · ${c.budget} · ${r.n} باص</small></td>${cells}
<td>${r.error ? `<span class="no">${esc(r.error)}</span>` : r.result ? (CRIT.every(([k]) => r.result[k]) ? '<b class="ok">كامل</b>' : '<b class="no">لا</b>') : ''}</td>
<td>${r.raw ? `<details><summary>الرد</summary><pre>${esc(r.raw)}</pre><small>${esc(r.model || '')}</small></details>` : ''}</td></tr>`;
  }).join('');
  const total = done.length;
  const per = CRIT.map(([k, name, rule]) => `<tr><td>${name}</td><td>${rule}</td><td><b>${done.filter((r) => r.result[k]).length} من ${total}</b></td></tr>`).join('');
  const full = done.filter((r) => CRIT.every(([k]) => r.result[k])).length;
  const fails = done.filter((r) => !CRIT.every(([k]) => r.result[k])).map((r) => `الحالة ${rows.indexOf(r) + 1}: ${CRIT.filter(([k]) => !r.result[k]).map(([, n]) => n).join('، ')}`);
  const errs = rows.filter((r) => r.error).length;
  $('summary').innerHTML = `<table><thead><tr><th>المعيار</th><th>نجح إذا</th><th>نجح في</th></tr></thead><tbody>${per}</tbody></table>
<p class="big">نجاح كامل: <b>${full} من ${total}</b>${total ? ` (${Math.round(full / total * 100)}%)` : ''}${errs ? ` · ${errs} حالة لم تصل للنموذج` : ''}</p>
${fails.length ? `<p><b>الإخفاقات:</b> ${fails.map(esc).join(' · ')}</p>` : ''}`;
  $('copy').hidden = !total;
  $('copy').onclick = async () => {
    const txt = CRIT.map(([k, name, rule]) => `${name} | ${rule} | ${done.filter((r) => r.result[k]).length} من ${total}`).join('\n') +
      `\nنجاح كامل: ${full} من ${total}\n` + fails.join('\n');
    try { await navigator.clipboard.writeText(txt); $('copy').textContent = 'تم النسخ ✓'; } catch (e) { $('copy').textContent = 'انسخي يدويًا'; }
  };
}

$('run').onclick = async () => {
  $('run').disabled = true;
  const rows = CASES.map((c) => { const m = match(c, db.buses); return { case: c, list: m.list, n: m.count }; });
  render(rows);
  for (let i = 0; i < rows.length; i++) {
    const r = rows[i];
    $('status').textContent = `جارٍ تشغيل الحالة ${i + 1} من ${rows.length}…`;
    const payload = toPayload(r.case, r.list.slice(0, 8));
    if (i === 0) $('prompt').textContent = buildPrompt(payload);
    const res = await call(payload);
    if (res.error) r.error = res.error; else { r.raw = res.text; r.model = res.model; r.result = check(res.text, r.list.slice(0, 8), r.case); }
    render(rows);
    if (i < rows.length - 1) await sleep(7000); // الخطة المجانية: حوالي 10 طلبات في الدقيقة
  }
  $('status').textContent = 'انتهى الاختبار ✓';
  $('run').disabled = false;
};
