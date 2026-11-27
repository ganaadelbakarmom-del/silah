// أمر المكوّن الذكي بأجزائه الستة — مشترك بين الصفحة ودالة الخادم (Netlify).
// يستقبل بيانات مجردة فقط: لا أسماء ولا أرقام هواتف.

export function toPayload(s, list) {
  return {
    student: { area: s.area, uni: s.uni, days: s.days, arrive: s.arrive, leave: s.leave, budget: s.budget },
    buses: list.slice(0, 8).map((r) => ({
      id: r.bus.id, start: r.bus.areas[0], route: r.bus.route, depart: r.bus.depart, ret: r.bus.ret,
      days: r.bus.days, price: r.bus.price, seats: r.seats,
    })),
  };
}

export function buildPrompt({ student: s, buses }) {
  const n = Math.min(3, buses.length);
  const rows = buses.map((b) =>
    `- bus_id: ${b.id} | ينطلق من: ${b.start} | المسار: ${b.route} | يصل الجامعة: ${b.depart} | يغادر: ${b.ret} | أيام العمل: ${b.days.join('، ')} | السعر الشهري: ${b.price} | المقاعد المتاحة: ${b.seats}`).join('\n');
  return `1. الدور: أنت مساعد مطابقة نقل جامعي في تطبيق صِلَّة لطالبات الجامعات.
2. السياق: الطالبة تسكن في ${s.area}، تدرس في ${s.uni}، أيام دوامها ${s.days.join('، ')}، تحضر ${s.arrive} وتنصرف ${s.leave}، وميزانيتها الشهرية ${s.budget} ريال. هذه الباصات اجتازت التصفية (تخدم منطقتها وجامعتها وأيامها ومواعيدها وفيها مقاعد):
${rows}
3. المهمة: رتّب أفضل ${n} باصات لهذه الطالبة، واكتب لكل باص سببًا مختصرًا يوضح لماذا يناسبها.
4. القيود: استخدم bus_id كما هو في القائمة فقط ولا تخترع باصًا. أعد ${n} عناصر بالضبط دون تكرار. وازن بين: الالتزام بالميزانية، وقِصر الانتظار قبل الحضور وبعد الانصراف، وانطلاق الباص من حيّها، وتوفر المقاعد. اكتب السبب بالعربية، موجّهًا للطالبة بصيغة المؤنث، في 25 كلمة كحد أقصى، واذكر فيه أرقامًا حقيقية من البيانات (دقائق الانتظار أو فرق السعر).
5. الصيغة: أعد JSON بهذا الشكل بالضبط بلا أي نص آخر: [{"bus_id":"","rank":1,"reason":""}]
6. مثال: [{"bus_id":"SL-021","rank":1,"reason":"ينطلق من حيّك ويصل قبل محاضرتك بربع ساعة، وسعره أقل من ميزانيتك بـ2,000 ريال."}]`;
}

// فحص المدخلات في الخادم حتى لا تُستخدم الدالة لأي غرض آخر
export function validPayload(p) {
  const str = (v, max = 120) => typeof v === 'string' && v.length > 0 && v.length <= max;
  const time = (v) => typeof v === 'string' && /^\d{2}:\d{2}$/.test(v);
  const num = (v) => Number.isFinite(v) && v >= 0 && v <= 1000000;
  const days = (v) => Array.isArray(v) && v.length > 0 && v.length <= 7 && v.every((d) => str(d, 12));
  if (!p || typeof p !== 'object' || !p.student || !Array.isArray(p.buses)) return false;
  const s = p.student;
  if (!(str(s.area, 40) && str(s.uni, 60) && days(s.days) && time(s.arrive) && time(s.leave) && num(s.budget))) return false;
  if (p.buses.length < 1 || p.buses.length > 8) return false;
  return p.buses.every((b) => /^SL-\d{3,4}$/.test(b.id) && str(b.start, 40) && str(b.route, 160) && time(b.depart) && time(b.ret) && days(b.days) && num(b.price) && num(b.seats));
}
