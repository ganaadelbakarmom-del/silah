// المطابقة على مرحلتين:
// 1) تصفية بقواعد ثابتة تستبعد ما لا يناسب الطالبة.
// 2) ترتيب بخوارزمية محاكاة (درجة ملاءمة) — مكانها جاهز لاستبداله بنموذج ذكاء اصطناعي لاحقًا.
import { availableSeats, profileComplete } from './store.js';

export const toMin = (t) => { const [h, m] = t.split(':').map(Number); return h * 60 + m; };
const fmt = (n) => Number(n).toLocaleString('en-US');
const MAX_BEFORE = 90;   // أقصى انتظار قبل الحضور (دقيقة)
const MAX_AFTER = 120;   // أقصى انتظار بعد الانصراف (دقيقة)
const OVER_BUDGET = 0.2; // يُقبل باص يتجاوز الميزانية حتى 20٪

export function filterBuses(s, buses) {
  const kept = [];
  const reasons = { area: 0, uni: 0, days: 0, time: 0, seats: 0, price: 0 };
  for (const b of buses) {
    const before = toMin(s.arrive) - toMin(b.depart);
    const after = toMin(b.ret) - toMin(s.leave);
    const seats = availableSeats(b);
    if (!b.areas.includes(s.area)) reasons.area++;
    else if (!b.unis.includes(s.uni)) reasons.uni++;
    else if (!s.days.every((d) => b.days.includes(d))) reasons.days++;
    else if (before < 0 || before > MAX_BEFORE || after < 0 || after > MAX_AFTER) reasons.time++;
    else if (seats <= 0) reasons.seats++;
    else if (b.price > s.budget * (1 + OVER_BUDGET)) reasons.price++;
    else kept.push({ bus: b, before, after, seats });
  }
  return { kept, reasons };
}

export function scoreMatch(s, m) {
  const { bus: b, before, after, seats } = m;
  const price = b.price <= s.budget ? 40 : 40 * Math.max(0, 1 - (b.price - s.budget) / (s.budget * OVER_BUDGET));
  const time = 30 * Math.max(0, 1 - (before + after) / (MAX_BEFORE + MAX_AFTER));
  const seat = 15 * Math.min(seats, 4) / 4;
  const area = b.areas[0] === s.area ? 15 : 10;
  const parts = { price: Math.round(price), time: Math.round(time), seat: Math.round(seat), area };
  return { ...m, parts, score: Math.round(price + time + seat + area) };
}

export function explain(s, r) {
  const b = r.bus;
  const diff = s.budget - b.price;
  const priceTxt = diff >= 0 ? (diff === 0 ? 'سعره يساوي ميزانيتك' : `سعره أقل من ميزانيتك بـ${fmt(diff)} ريال`) : `سعره يتجاوز ميزانيتك بـ${fmt(-diff)} ريال`;
  const areaTxt = b.areas[0] === s.area ? `ينطلق من ${s.area}` : `يمر بـ${s.area} ضمن مساره`;
  const seatTxt = r.seats <= 2 ? `، وتبقّى ${r.seats === 1 ? 'مقعد واحد' : 'مقعدان'} فقط` : '';
  const mins = (n) => n === 0 ? 'في موعد حضورك تمامًا' : `قبل حضورك ${n === 1 ? 'بدقيقة' : n === 2 ? 'بدقيقتين' : n <= 10 ? `بـ${n} دقائق` : `بـ${n} دقيقة`}`;
  return `مناسب لك لأنه ${areaTxt} ويتوافق مع أيام دوامك، ويصل الجامعة ${mins(r.before)}، و${priceTxt}${seatTxt}.`;
}

export function match(s, buses) {
  if (!profileComplete(s)) return { complete: false, list: [], count: 0, excluded: 0, reasons: {} };
  const { kept, reasons } = filterBuses(s, buses);
  const list = kept.map((m) => scoreMatch(s, m)).sort((a, b) => b.score - a.score || a.bus.price - b.bus.price);
  list.forEach((r) => { r.reason = explain(s, r); });
  return { complete: true, list, count: list.length, excluded: buses.length - list.length, reasons };
}
