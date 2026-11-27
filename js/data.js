// بيانات تجريبية فقط — أسماء وأرقام افتراضية، بلا بيانات شخصية حقيقية.
export const AREAS = ['الشرج', 'الديس', 'فوه القديمة', 'المكلا', 'الغار الأحمر', 'فوه ربوة المهندسين'];
export const UNIS = ['جامعة حضرموت', 'جامعة الأوائل الحديثة', 'جامعة العرب', 'جامعة الريان'];
export const DAYS = ['السبت', 'الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس'];
export const VEHICLES = ['هايس', 'كوستر', 'باص صغير', 'فان'];
export const DEMO_PASSWORD = '123456';

const SAT_WED = ['السبت', 'الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء'];
const SAT_THU = [...DAYS];
const SUN_THU = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس'];

const FIRST = ['مريم', 'سارة', 'هدى', 'آمنة', 'رهف', 'شهد', 'أسماء', 'خديجة', 'ريم', 'لمى', 'جود', 'فاطمة', 'إيمان', 'رنا', 'منى', 'دعاء', 'هالة', 'وعد', 'غدير', 'نجلاء', 'أروى', 'سلمى'];
const LAST = ['سالم', 'عمر', 'أحمد', 'محمد', 'عبدالله', 'حسن', 'علي', 'سعيد', 'عوض', 'ناصر', 'صالح'];
const MAJORS = ['تقنية المعلومات', 'إدارة أعمال', 'محاسبة', 'تمريض', 'لغة إنجليزية', 'هندسة مدنية', ''];

// مولّد ثابت حتى تبقى البيانات نفسها في كل تحميل
function rng(seed) { let s = seed; return () => (s = (s * 16807) % 2147483647) / 2147483647; }

export function makeSeed() {
  const r = rng(42);
  const pick = (a) => a[Math.floor(r() * a.length)];

  const drivers = [
    { id: 'd1', name: 'سالم عمر', email: 'driver@silah.test', phone: '770000101', password: DEMO_PASSWORD, photo: '' },
    { id: 'd2', name: 'خالد سعيد', email: 'driver2@silah.test', phone: '770000102', password: DEMO_PASSWORD, photo: '' },
    { id: 'd3', name: 'محمد عوض', email: 'driver3@silah.test', phone: '770000103', password: DEMO_PASSWORD, photo: '' },
    { id: 'd4', name: 'فهد ناصر', email: 'driver4@silah.test', phone: '770000104', password: DEMO_PASSWORD, photo: '' },
  ];

  const bus = (id, driverId, type, model, plate, totalSeats, areas, unis, route, days, depart, ret, price, rating, color) =>
    ({ id, driverId, type, model, plate, totalSeats, areas, unis, route, days, depart, ret, price, rating, color, photo: '' });

  const buses = [
    bus('SL-021', 'd1', 'هايس', 'تويوتا 2019', 'حضرموت 4-21573', 14, ['الشرج', 'فوه القديمة'], ['جامعة حضرموت'], 'الشرج ← فوه القديمة ← جامعة حضرموت', SAT_WED, '07:15', '13:30', 28000, 4.8, '#F4F1EC'),
    bus('SL-022', 'd1', 'كوستر', 'تويوتا 2017', 'حضرموت 4-18820', 22, ['الديس', 'المكلا'], ['جامعة حضرموت', 'جامعة العرب'], 'الديس ← المكلا ← جامعة العرب ← جامعة حضرموت', SAT_THU, '07:20', '14:00', 25000, 4.6, '#D9D4CE'),
    bus('SL-023', 'd2', 'هايس', 'تويوتا 2021', 'حضرموت 4-30412', 9, ['الشرج'], ['جامعة حضرموت'], 'الشرج ← جامعة حضرموت (مباشر)', SAT_WED, '07:25', '13:15', 32000, 4.9, '#FFFFFF'),
    bus('SL-024', 'd2', 'باص صغير', 'هيونداي 2016', 'حضرموت 4-11937', 10, ['الشرج', 'الغار الأحمر'], ['جامعة حضرموت', 'جامعة الريان'], 'الغار الأحمر ← الشرج ← جامعة حضرموت ← جامعة الريان', SAT_WED, '07:00', '14:30', 24000, 4.5, '#EDE3D6'),
    bus('SL-025', 'd3', 'هايس', 'تويوتا 2018', 'حضرموت 4-27751', 14, ['فوه القديمة', 'فوه ربوة المهندسين'], ['جامعة الأوائل الحديثة', 'جامعة الريان'], 'فوه ربوة المهندسين ← فوه القديمة ← جامعة الأوائل الحديثة ← جامعة الريان', SAT_THU, '07:45', '13:00', 27000, 4.7, '#F4F1EC'),
    bus('SL-026', 'd3', 'فان', 'نيسان 2020', 'حضرموت 4-35590', 8, ['الشرج'], ['جامعة حضرموت'], 'الشرج ← جامعة حضرموت', SUN_THU, '07:15', '13:30', 26000, 4.4, '#C9C3BC'),
    bus('SL-027', 'd4', 'هايس', 'تويوتا 2015', 'حضرموت 4-09864', 14, ['الشرج'], ['جامعة حضرموت'], 'الشرج ← جامعة حضرموت (فترة ثانية)', SAT_WED, '08:30', '13:30', 22000, 4.3, '#EDE3D6'),
    bus('SL-028', 'd4', 'باص صغير', 'كيا 2019', 'حضرموت 4-22408', 12, ['المكلا', 'الغار الأحمر'], ['جامعة حضرموت', 'جامعة الأوائل الحديثة'], 'المكلا ← الغار الأحمر ← جامعة الأوائل الحديثة ← جامعة حضرموت', SAT_WED, '07:20', '13:30', 23000, 4.6, '#FFFFFF'),
  ];

  // الطالبة التجريبية الأساسية لسيناريو العرض
  const students = [{
    id: 's1', name: 'نور عبدالله', email: 'student@silah.test', phone: '730000001', password: DEMO_PASSWORD,
    area: 'الشرج', uni: 'جامعة حضرموت', major: 'تقنية المعلومات', days: [...SAT_WED], arrive: '07:30', leave: '13:00', budget: 30000, photo: '',
  }];

  // توزيع الطالبات على المناطق (الشرج 12 مع نور، فوه القديمة 9، الديس 8...)
  const perArea = { 'الشرج': 11, 'فوه القديمة': 9, 'الديس': 8, 'المكلا': 5, 'الغار الأحمر': 4, 'فوه ربوة المهندسين': 3 };
  const arrivals = ['07:30', '07:30', '08:00', '08:00', '09:30', '10:00'];
  const leaves = ['12:00', '13:00', '13:00', '14:00', '14:00', '15:00'];
  let n = 2;
  for (const [area, count] of Object.entries(perArea)) {
    for (let i = 0; i < count; i++, n++) {
      const uni = area.startsWith('فوه') ? pick(['جامعة حضرموت', 'جامعة الأوائل الحديثة', 'جامعة الريان']) : r() < 0.75 ? 'جامعة حضرموت' : pick(UNIS);
      students.push({
        id: 's' + n, name: `${FIRST[(n * 7) % FIRST.length]} ${LAST[(n * 3) % LAST.length]}`,
        email: `s${n}@silah.test`, phone: '73' + String(1000000 + n).slice(1), password: DEMO_PASSWORD,
        area, uni, major: pick(MAJORS), days: r() < 0.7 ? [...SAT_WED] : [...SUN_THU],
        arrive: pick(arrivals), leave: pick(leaves), budget: 20000 + Math.round(r() * 15) * 1000, photo: '',
      });
    }
  }

  // اشتراكات مقبولة مترابطة: الطالبة تُسند إلى باص يخدم منطقتها وجامعتها، مع إبقاء مقعدين على الأقل
  const requests = [];
  let rq = 1;
  const accepted = {};
  const day = (d) => new Date(Date.UTC(2026, 10, d, 9)).toISOString();
  for (const s of students.slice(1)) {
    if (r() > 0.6) continue;
    const b = buses.find((b) => b.areas.includes(s.area) && b.unis.includes(s.uni) && (accepted[b.id] || 0) < b.totalSeats - 2);
    if (!b) continue;
    accepted[b.id] = (accepted[b.id] || 0) + 1;
    requests.push({ id: 'r' + rq++, studentId: s.id, busId: b.id, status: 'accepted', createdAt: day(10), decidedAt: day(11) });
  }
  // طلبات جديدة لسائق العرض، وطلب مرفوض
  const free = students.slice(1).filter((s) => !requests.some((q) => q.studentId === s.id));
  const forD1 = free.filter((s) => ['الشرج', 'فوه القديمة', 'الديس', 'المكلا'].includes(s.area)).slice(0, 3);
  forD1.forEach((s, i) => requests.push({
    id: 'r' + rq++, studentId: s.id, busId: ['الديس', 'المكلا'].includes(s.area) ? 'SL-022' : 'SL-021',
    status: i === 2 ? 'rejected' : 'pending', createdAt: day(24 + i), decidedAt: i === 2 ? day(26) : null,
  }));

  return {
    version: 2, students, drivers, buses, requests,
    seq: { bus: 29, req: rq, student: n, driver: 5 },
    session: null,
  };
}
