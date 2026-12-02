// المخزن المشترك بين حساب الطالبة وحساب السائق.
// يحفظ في التخزين المحلي للمتصفح، ويعمل في الذاكرة إن تعذّر ذلك.
import { makeSeed } from './data.js';
import { g } from './i18n.js';

const KEY = 'silah-prototype-v2';

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const d = JSON.parse(raw);
      if (d && d.version === 2) return d;
    }
  } catch (e) { /* التخزين غير متاح */ }
  return makeSeed();
}

export const db = load();
export let persistent = true;

export function save() {
  try { localStorage.setItem(KEY, JSON.stringify(db)); persistent = true; return true; }
  catch (e) { persistent = false; return false; }
}

export function resetDemo() {
  const fresh = makeSeed();
  for (const k of Object.keys(db)) delete db[k];
  Object.assign(db, fresh);
  save();
}

// ——— قراءة ———
export const student = (id) => db.students.find((s) => s.id === id);
export const driver = (id) => db.drivers.find((d) => d.id === id);
export const bus = (id) => db.buses.find((b) => b.id === id);
export const acceptedCount = (busId) => db.requests.filter((r) => r.busId === busId && r.status === 'accepted').length;
export const availableSeats = (b) => Math.max(0, b.totalSeats - acceptedCount(b.id));
export const busesOf = (driverId) => db.buses.filter((b) => b.driverId === driverId);
export const requestsOfStudent = (sid) => db.requests.filter((r) => r.studentId === sid).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
export const requestsOfDriver = (did) => {
  const ids = new Set(busesOf(did).map((b) => b.id));
  return db.requests.filter((r) => ids.has(r.busId)).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
};
export const activeSubscription = (sid) => db.requests.find((r) => r.studentId === sid && r.status === 'accepted');
export const me = () => (db.session ? (db.session.role === 'student' ? student(db.session.id) : driver(db.session.id)) : null);
export const profileComplete = (s) => !!(s && s.area && s.uni && s.days && s.days.length && s.arrive && s.leave && s.budget);

// ——— تحقق مشترك ———
export const emailOk = (e) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e);
export const phoneOk = (p) => /^\+?\d{9,15}$/.test(p.replace(/[\s-]/g, ''));
const emailTaken = (list, email, exceptId) => list.some((u) => u.email.toLowerCase() === email.toLowerCase() && u.id !== exceptId);

// ——— الحسابات ———
export function login(role, email, password) {
  const list = role === 'student' ? db.students : db.drivers;
  const u = list.find((x) => x.email.toLowerCase() === email.trim().toLowerCase());
  if (!u || u.password !== password) return { ok: false, error: 'البريد الإلكتروني أو كلمة المرور غير صحيحة' };
  db.session = { role, id: u.id };
  save();
  return { ok: true, user: u };
}

export function logout() { db.session = null; save(); }

export function register(role, data) {
  const list = role === 'student' ? db.students : db.drivers;
  const errors = validateAccount(data, list, null, true);
  if (Object.keys(errors).length) return { ok: false, errors };
  const id = (role === 'student' ? 's' : 'd') + db.seq[role]++;
  const base = { id, name: data.name.trim(), email: data.email.trim(), phone: data.phone.replace(/[\s-]/g, ''), password: data.password, photo: data.photo || '' };
  if (role === 'student') Object.assign(base, { area: '', uni: '', major: '', days: [], arrive: '', leave: '', budget: 0 });
  list.push(base);
  db.session = { role, id };
  save();
  return { ok: true, user: base };
}

export function validateAccount(d, list, exceptId, withPassword) {
  const e = {};
  if (!d.name || d.name.trim().length < 3) e.name = `${g('اكتبي', 'اكتب')} الاسم الكامل (3 أحرف على الأقل)`;
  if (!d.email || !emailOk(d.email.trim())) e.email = 'بريد إلكتروني غير صالح';
  else if (emailTaken(list, d.email.trim(), exceptId)) e.email = 'هذا البريد مسجّل مسبقًا';
  if (!d.phone || !phoneOk(d.phone)) e.phone = 'رقم الهاتف من 9 إلى 15 رقمًا';
  if (withPassword) {
    if (!d.password || d.password.length < 6) e.password = 'كلمة المرور 6 أحرف على الأقل';
    if ('confirm' in d && d.confirm !== d.password) e.confirm = 'كلمتا المرور غير متطابقتين';
  }
  return e;
}

export function updateAccount(role, id, d) {
  const list = role === 'student' ? db.students : db.drivers;
  const u = list.find((x) => x.id === id);
  const errors = validateAccount(d, list, id, false);
  if (Object.keys(errors).length) return { ok: false, errors };
  u.name = d.name.trim(); u.email = d.email.trim(); u.phone = d.phone.replace(/[\s-]/g, '');
  if (d.photo !== undefined) u.photo = d.photo;
  return { ok: save(), errors: {} };
}

export function validateStudy(d) {
  const e = {};
  if (!d.area) e.area = 'اختاري منطقة السكن';
  if (!d.uni) e.uni = 'اختاري الجامعة';
  if (!d.days || !d.days.length) e.days = 'اختاري يوم دوام واحدًا على الأقل';
  if (!d.arrive) e.arrive = 'حدّدي وقت الحضور';
  if (!d.leave) e.leave = 'حدّدي وقت الانصراف';
  if (d.arrive && d.leave && d.leave <= d.arrive) e.leave = 'وقت الانصراف يجب أن يكون بعد الحضور';
  const b = Number(d.budget);
  if (!d.budget) e.budget = 'أدخلي الميزانية الشهرية';
  else if (!Number.isInteger(b) || b < 1000 || b > 500000) e.budget = 'الميزانية رقم صحيح بين 1,000 و500,000';
  return e;
}

export function updateStudy(id, d) {
  const errors = validateStudy(d);
  if (Object.keys(errors).length) return { ok: false, errors };
  const s = student(id);
  Object.assign(s, { area: d.area, uni: d.uni, major: (d.major || '').trim(), days: d.days, arrive: d.arrive, leave: d.leave, budget: Number(d.budget) });
  save();
  return { ok: true };
}

// ——— الباصات ———
export function nextBusId() {
  let n = db.seq.bus;
  const has = (id) => db.buses.some((b) => b.id === id);
  while (has('SL-' + String(n).padStart(3, '0'))) n++;
  return 'SL-' + String(n).padStart(3, '0');
}

export function validateBus(d, exceptId) {
  const e = {};
  if (!d.type) e.type = 'اختر نوع المركبة';
  if (!d.model || d.model.trim().length < 2) e.model = 'اكتب موديل المركبة';
  if (!d.plate || d.plate.trim().length < 4) e.plate = 'اكتب رقم اللوحة';
  else if (db.buses.some((b) => b.plate.replace(/\s/g, '') === d.plate.replace(/\s/g, '') && b.id !== exceptId)) e.plate = 'رقم اللوحة مسجّل لباص آخر';
  const seats = Number(d.totalSeats);
  if (!Number.isInteger(seats) || seats < 4 || seats > 60) e.totalSeats = 'عدد المقاعد بين 4 و60';
  else if (exceptId && seats < acceptedCount(exceptId)) e.totalSeats = `لا يمكن أن يقل عن الاشتراكات المقبولة (${acceptedCount(exceptId)})`;
  if (!d.areas || !d.areas.length) e.areas = 'اختر منطقة واحدة على الأقل';
  if (!d.unis || !d.unis.length) e.unis = 'اختر جامعة واحدة على الأقل';
  if (!d.route || d.route.trim().length < 5) e.route = 'صف مسار الباص باختصار';
  if (!d.days || !d.days.length) e.days = 'اختر يوم عمل واحدًا على الأقل';
  if (!d.depart) e.depart = 'حدّد وقت الذهاب';
  if (!d.ret) e.ret = 'حدّد وقت العودة';
  if (d.depart && d.ret && d.ret <= d.depart) e.ret = 'وقت العودة يجب أن يكون بعد الذهاب';
  const p = Number(d.price);
  if (!Number.isInteger(p) || p < 1000 || p > 500000) e.price = 'السعر رقم صحيح بين 1,000 و500,000';
  return e;
}

export function saveBus(driverId, d, exceptId) {
  const errors = validateBus(d, exceptId);
  if (Object.keys(errors).length) return { ok: false, errors };
  const fields = {
    type: d.type, model: d.model.trim(), plate: d.plate.trim(), totalSeats: Number(d.totalSeats),
    areas: d.areas, unis: d.unis, route: d.route.trim(), days: d.days, depart: d.depart, ret: d.ret, price: Number(d.price),
  };
  if (d.photo !== undefined) fields.photo = d.photo;
  let b;
  if (exceptId) { b = bus(exceptId); Object.assign(b, fields); }
  else {
    const id = nextBusId();
    db.seq.bus = Number(id.slice(3)) + 1;
    b = { id, driverId, rating: null, color: '#F4F1EC', photo: '', ...fields };
    db.buses.push(b);
  }
  const ok = save();
  return { ok: true, bus: b, saved: ok };
}

// ——— طلبات الاشتراك ———
export function createRequest(sid, busId) {
  const b = bus(busId);
  if (!b) return { ok: false, error: 'الباص غير موجود' };
  if (activeSubscription(sid)) return { ok: false, error: 'لديك اشتراك فعّال حاليًا' };
  if (db.requests.some((r) => r.studentId === sid && r.busId === busId && r.status === 'pending')) return { ok: false, error: 'أرسلتِ طلبًا لهذا الباص وهو قيد الانتظار' };
  if (availableSeats(b) <= 0) return { ok: false, error: 'لا توجد مقاعد متاحة في هذا الباص' };
  const r = { id: 'r' + db.seq.req++, studentId: sid, busId, status: 'pending', createdAt: new Date().toISOString(), decidedAt: null };
  db.requests.push(r);
  save();
  return { ok: true, request: r };
}

export function cancelRequest(sid, rid) {
  const i = db.requests.findIndex((r) => r.id === rid && r.studentId === sid && r.status === 'pending');
  if (i < 0) return { ok: false, error: 'لا يمكن إلغاء هذا الطلب' };
  db.requests.splice(i, 1);
  save();
  return { ok: true };
}

export function decide(did, rid, status) {
  const r = db.requests.find((x) => x.id === rid);
  if (!r || r.status !== 'pending') return { ok: false, error: 'الطلب غير متاح للرد' };
  const b = bus(r.busId);
  if (!b || b.driverId !== did) return { ok: false, error: 'هذا الطلب ليس لباصاتك' };
  if (status === 'accepted') {
    if (availableSeats(b) <= 0) return { ok: false, error: 'لا توجد مقاعد متاحة لقبول الطلب' };
    if (activeSubscription(r.studentId)) return { ok: false, error: 'الطالبة مشتركة في باص آخر' };
  }
  r.status = status;
  r.decidedAt = new Date().toISOString();
  // عند القبول تُغلق طلبات الطالبة الأخرى المعلّقة
  if (status === 'accepted') db.requests.forEach((x) => { if (x.studentId === r.studentId && x.status === 'pending' && x.id !== r.id) { x.status = 'rejected'; x.decidedAt = r.decidedAt; x.auto = true; } });
  save();
  return { ok: true };
}

// ——— مؤشر الطلب (أعداد إجمالية فقط) ———
export function demand() {
  const by = {};
  for (const s of db.students) {
    if (!profileComplete(s)) continue;
    const a = (by[s.area] ||= { area: s.area, count: 0, unis: {}, arrive: {}, leave: {} });
    a.count++;
    a.unis[s.uni] = (a.unis[s.uni] || 0) + 1;
    a.arrive[s.arrive] = (a.arrive[s.arrive] || 0) + 1;
    a.leave[s.leave] = (a.leave[s.leave] || 0) + 1;
  }
  const top = (o, k = 1) => Object.entries(o).sort((x, y) => y[1] - x[1]).slice(0, k).map((e) => e[0]);
  const rows = Object.values(by).map((a) => ({
    area: a.area, count: a.count, unis: top(a.unis, 2), arrive: top(a.arrive)[0], leave: top(a.leave)[0],
    level: a.count >= 10 ? 'high' : a.count >= 6 ? 'mid' : 'low',
  })).sort((x, y) => y.count - x.count);
  const times = (key) => {
    const t = {};
    db.students.filter(profileComplete).forEach((s) => { t[s[key]] = (t[s[key]] || 0) + 1; });
    return Object.entries(t).sort((x, y) => x[0].localeCompare(y[0]));
  };
  return { rows, arrive: times('arrive'), leave: times('leave'), total: rows.reduce((s, r) => s + r.count, 0) };
}
