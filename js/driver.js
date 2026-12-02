// واجهة السائق / صاحب الباص.
import * as S from './store.js';
import { nav, go, rerender } from './router.js';
import { shell, pageHead, backBtn } from './layout.js';
import { AREAS, UNIS, DAYS, VEHICLES } from './data.js';
import {
  esc, fmt, money, icon, toast, busImage, avatar, sticker, statusChip, stars, field, inp, sel, checks,
  readForm, showErrors, readImage, empty, dateAr, openModal, closeModal,
} from './ui.js';

const LEVEL = { high: ['مرتفع', 'high'], mid: ['متوسط', 'mid'], low: ['منخفض', 'low'] };

function reqCard(r, withActions) {
  const s = S.student(r.studentId); const b = S.bus(r.busId);
  return `<li class="req drv">
<div class="req-main">
  <div class="driver-line">${avatar(s, 40)}<div><strong>${esc(s.name)}</strong><small>طلب على <b dir="ltr">${esc(b.id)}</b> · ${dateAr(r.createdAt)}</small></div></div>
  <ul class="facts compact">
    <li>${icon('pin')}<span>${esc(s.area)}</span></li><li>${icon('cap')}<span>${esc(s.uni)}</span></li>
    <li>${icon('clock')}<span>${esc(s.days.join('، '))} · ${esc(s.arrive)}–${esc(s.leave)}</span></li>
    ${r.status === 'accepted' ? `<li>${icon('user')}<span dir="ltr">${esc(s.phone)}</span></li>` : ''}
  </ul>
</div>
<div class="req-side">${statusChip(r.status)}
${withActions && r.status === 'pending' ? `<div class="actions"><button class="btn ghost danger" data-act="reject" data-id="${esc(r.id)}">رفض</button><button class="btn" data-act="accept" data-id="${esc(r.id)}">قبول</button></div>
<small class="muted">المقاعد المتاحة: ${S.availableSeats(b)}</small>` : ''}</div></li>`;
}

function busRow(b) {
  const seats = S.availableSeats(b); const acc = S.acceptedCount(b.id);
  return `<article class="card bus-row">
${busImage(b, 'small')}
<div class="bus-row-info">
  <div class="row-between"><h3 dir="ltr">${esc(b.id)}</h3>${stars(b.rating)}</div>
  <p>${esc(b.type)} · ${esc(b.model)} · ${esc(b.plate)}</p>
  <p class="muted">${esc(b.route)}</p>
  <ul class="facts compact"><li>${icon('clock')}<span>${esc(b.depart)} – ${esc(b.ret)}</span></li>
  <li>${icon('seat')}<span><b>${seats}</b> متاح · ${acc} مقبول · ${b.totalSeats} إجمالي</span></li>
  <li><span class="price">${money(b.price)}</span></li></ul>
  <div class="meter" aria-label="نسبة الإشغال ${Math.round(acc / b.totalSeats * 100)}٪"><span style="width:${Math.round(acc / b.totalSeats * 100)}%"></span></div>
</div>
<div class="bus-row-side">${sticker(b)}<button class="btn ghost" data-go="driver/busform" data-id="${esc(b.id)}">${icon('edit')} تعديل</button></div>
</article>`;
}

function busForm(b) {
  const v = b || { type: '', model: '', plate: '', totalSeats: '', areas: [], unis: [], route: '', days: ['السبت', 'الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء'], depart: '', ret: '', price: '' };
  // عدد الطالبات في كل حي (من مؤشر الطلب) يساعد السائق على اختيار مناطقه
  const counts = Object.fromEntries(S.demand().rows.map((r) => [r.area, r.count]));
  const nStudents = (n) => (n === 1 ? 'طالبة واحدة' : n === 2 ? 'طالبتان' : n <= 10 ? `${n} طالبات` : `${n} طالبة`);
  const areaLabels = AREAS.map((a) => (counts[a] ? `${a} · ${nStudents(counts[a])}` : a));
  return `<form class="card" data-form="bus" data-id="${b ? esc(b.id) : ''}" novalidate>
<p class="id-preview">الرقم التعريفي: <b dir="ltr">${b ? esc(b.id) : esc(S.nextBusId())}</b> <small>${b ? '' : '(يُولَّد تلقائيًا ولا يتكرر)'}</small></p>
<div class="grid3">
${field('نوع المركبة', 'type', sel('type', VEHICLES, v.type, 'اختر النوع'))}
${field('موديل المركبة', 'model', inp('model', v.model, 'text', 'placeholder="تويوتا 2020" maxlength="40"'))}
${field('رقم اللوحة', 'plate', inp('plate', v.plate, 'text', 'placeholder="حضرموت 4-12345" maxlength="30"'))}
</div>
<div class="grid2">
${field('صورة الباص <small>(اختياري)</small>', 'photo', '<input id="f-photo" name="photo" type="file" accept="image/*">', 'إن لم تُرفع صورة يظهر رسم توضيحي')}
${field('عدد المقاعد الكلي', 'totalSeats', inp('totalSeats', v.totalSeats, 'number', 'inputmode="numeric" min="4" max="60"'))}
</div>
${field('المناطق التي يخدمها', 'areas', checks('areas', AREAS, v.areas, areaLabels), 'الرقم بجانب كل حي = عدد الطالبات المسجلات فيه. أول منطقة مختارة تُعد نقطة الانطلاق')}
${field('الجامعات', 'unis', checks('unis', UNIS, v.unis))}
${field('مسار الباص', 'route', `<div class="route-row">${inp('route', v.route, 'text', 'placeholder="الشرج ← فوه القديمة ← جامعة حضرموت" maxlength="120"')}<button type="button" class="btn ghost" data-act="suggestRoute">اقترح المسار</button></div>`, 'اختر المناطق والجامعات ثم اضغط «اقترح المسار» ليُكتب تلقائيًا، وعدّله إن أردت')}
${field('أيام العمل', 'days', checks('days', DAYS, v.days))}
<div class="grid3">
${field('وقت الذهاب (الوصول للجامعة)', 'depart', inp('depart', v.depart, 'time'))}
${field('وقت العودة (المغادرة من الجامعة)', 'ret', inp('ret', v.ret, 'time'))}
${field('السعر الشهري (ريال)', 'price', inp('price', v.price, 'number', 'inputmode="numeric" min="1000" step="500"'))}
</div>
<div class="row-end"><button class="btn ghost" type="button" data-go="driver/buses">إلغاء</button><button class="btn" type="submit">${b ? 'حفظ التعديلات' : 'إضافة الباص'}</button></div>
</form>`;
}

function bars(rows, max, cls = '') {
  return `<div class="bars ${cls}">${rows.map(([label, n, level]) => `<div class="bar-row"><span class="bar-label">${esc(label)}</span>
<span class="bar-track"><span class="bar ${level || ''}" style="width:${max ? Math.max(4, Math.round(n / max * 100)) : 0}%"></span></span>
<span class="bar-n">${n}${level ? ` · ${LEVEL[level][0]}` : ''}</span></div>`).join('')}</div>`;
}

export const routes = {
  'driver/home': () => {
    const d = S.me();
    const buses = S.busesOf(d.id);
    const reqs = S.requestsOfDriver(d.id);
    const pending = reqs.filter((r) => r.status === 'pending');
    const accepted = reqs.filter((r) => r.status === 'accepted').length;
    const seats = buses.reduce((n, b) => n + S.availableSeats(b), 0);
    const dm = S.demand();
    const topArea = dm.rows[0];
    return shell('driver', 'driver/home', `
${pageHead(`أهلًا ${esc(d.name.split(' ')[0])}`, 'لوحة تحكم السائق', `<button class="btn" data-go="driver/busform">${icon('plus')} إضافة باص</button>`)}
<div class="stats four">
  <div class="stat"><span>الباصات المسجلة</span><strong>${buses.length}</strong></div>
  <div class="stat"><span>الاشتراكات المقبولة</span><strong>${accepted}</strong></div>
  <div class="stat accent"><span>طلبات جديدة</span><strong>${pending.length}</strong></div>
  <div class="stat"><span>المقاعد المتاحة</span><strong>${seats}</strong></div>
</div>
<div class="grid2 top">
<section class="card">
  <div class="row-between"><h2>${icon('list')} طلبات جديدة</h2><button class="link" data-go="driver/requests">الكل</button></div>
  ${pending.length ? `<ul class="req-list">${pending.slice(0, 3).map((r) => reqCard(r, true)).join('')}</ul>` : '<p class="muted">لا توجد طلبات جديدة حاليًا.</p>'}
</section>
<section class="card">
  <div class="row-between"><h2>${icon('chart')} مؤشر الطلب الذكي</h2><button class="link" data-go="driver/demand">فتح المؤشر</button></div>
  ${topArea ? `<p>أعلى طلب الآن في <b>${esc(topArea.area)}</b>: ${topArea.count} طالبة، أغلبهن يحضرن ${esc(topArea.arrive)}.</p>
  ${bars(dm.rows.slice(0, 4).map((r) => [r.area, r.count, r.level]), dm.rows[0].count)}` : '<p class="muted">لا توجد بيانات بعد.</p>'}
</section>
</div>
<section class="card">
  <div class="row-between"><h2>${icon('bus')} باصاتي</h2><button class="link" data-go="driver/buses">إدارة الباصات</button></div>
  ${buses.length ? `<ul class="mini-list">${buses.map((b) => `<li><b dir="ltr">${esc(b.id)}</b><span>${esc(b.route)}</span><span>${S.availableSeats(b)} مقاعد متاحة</span></li>`).join('')}</ul>`
    : empty('bus', 'لم تضف أي باص بعد', 'أضف باصك ليظهر للطالبات في نتائج البحث.', `<button class="btn" data-go="driver/busform">${icon('plus')} إضافة باص</button>`)}
</section>`);
  },

  'driver/buses': () => {
    const buses = S.busesOf(S.me().id);
    return shell('driver', 'driver/buses', `
${pageHead('إدارة الباصات', 'كل باص يحصل على رقم تعريفي فريد وملصق صِلَّة', `<button class="btn" data-go="driver/busform">${icon('plus')} إضافة باص</button>`)}
${buses.length ? buses.map(busRow).join('') : empty('bus', 'لا توجد باصات', 'أضف باصك الأول الآن.', `<button class="btn" data-go="driver/busform">${icon('plus')} إضافة باص</button>`)}`);
  },

  'driver/busform': () => {
    const id = nav.params.id;
    const b = id ? S.bus(id) : null;
    if (id && (!b || b.driverId !== S.me().id)) return shell('driver', 'driver/buses', empty('bus', 'الباص غير متاح', '', backBtn('driver/buses')));
    return shell('driver', 'driver/buses', `${backBtn('driver/buses', 'رجوع إلى باصاتي')}${pageHead(b ? `تعديل الباص ${esc(b.id)}` : 'إضافة باص جديد')}${busForm(b)}`);
  },

  'driver/requests': () => {
    const tab = nav.params.tab || 'pending';
    const all = S.requestsOfDriver(S.me().id);
    const list = tab === 'all' ? all : all.filter((r) => r.status === tab);
    const count = (st) => all.filter((r) => r.status === st).length;
    const tabs = [['pending', 'جديدة', count('pending')], ['accepted', 'مقبولة', count('accepted')], ['rejected', 'مرفوضة', count('rejected')], ['all', 'الكل', all.length]];
    return shell('driver', 'driver/requests', `
${pageHead('طلبات الاشتراك', 'تظهر للسائق بيانات الطالبة الضرورية فقط، والهاتف بعد القبول')}
<div class="tabs" role="tablist">${tabs.map(([k, l, n]) => `<button role="tab" aria-selected="${k === tab}" class="tab${k === tab ? ' on' : ''}" data-go="driver/requests" data-tab="${k}">${l} <span>${n}</span></button>`).join('')}</div>
${list.length ? `<ul class="req-list big">${list.map((r) => reqCard(r, true)).join('')}</ul>`
  : empty('inbox', tab === 'pending' ? 'لا توجد طلبات جديدة' : 'لا توجد طلبات هنا', 'ستظهر الطلبات هنا فور إرسالها من الطالبات.')}`);
  },

  'driver/demand': () => {
    const dm = S.demand();
    const maxA = Math.max(1, ...dm.rows.map((r) => r.count));
    const maxT = (arr) => Math.max(1, ...arr.map((x) => x[1]));
    return shell('driver', 'driver/demand', `
${pageHead('مؤشر الطلب الذكي', `مبني على بيانات ${dm.total} طالبة مسجلة · يتحدث تلقائيًا عند تسجيل طالبة أو تعديل بياناتها`)}
<p class="privacy">${icon('shield')} أعداد إجمالية فقط — لا تظهر أسماء الطالبات أو عناوينهن أو أرقام هواتفهن.</p>
<div class="legend"><span><i class="dot high"></i> أخضر: طلب مرتفع (10 فأكثر)</span><span><i class="dot mid"></i> أصفر: متوسط (6–9)</span><span><i class="dot low"></i> أحمر: منخفض (5 فأقل)</span></div>
<section class="card"><h2>توزيع الطلب حسب المنطقة</h2>${bars(dm.rows.map((r) => [r.area, r.count, r.level]), maxA, 'wide')}</section>
<div class="grid2 top">
<section class="card"><h2>أوقات الحضور الأكثر طلبًا</h2>${bars(dm.arrive.map(([t, n]) => [t, n]), maxT(dm.arrive))}</section>
<section class="card"><h2>أوقات الانصراف الأكثر طلبًا</h2>${bars(dm.leave.map(([t, n]) => [t, n]), maxT(dm.leave))}</section>
</div>
<section class="card"><h2>تفاصيل المناطق</h2>
<div class="scroll"><table class="stack"><thead><tr><th>المنطقة</th><th>عدد الطالبات</th><th>الجامعات المطلوبة</th><th>الذهاب الأكثر طلبًا</th><th>العودة الأكثر طلبًا</th><th>مستوى الطلب</th></tr></thead>
<tbody>${dm.rows.map((r) => `<tr><td data-l="المنطقة"><b>${esc(r.area)}</b></td><td class="n" data-l="عدد الطالبات">${r.count}</td><td data-l="الجامعات">${esc(r.unis.join('، '))}</td><td class="n" data-l="الذهاب">${esc(r.arrive)}</td><td class="n" data-l="العودة">${esc(r.leave)}</td><td data-l="المستوى"><span class="level ${LEVEL[r.level][1]}">${LEVEL[r.level][0]}</span></td></tr>`).join('')}</tbody></table></div>
</section>`);
  },

  'driver/profile': () => {
    const d = S.me();
    return shell('driver', 'driver/profile', `
${pageHead('الملف الشخصي')}
<form class="card" data-form="driverProfile" novalidate>
  <div class="profile-head">${avatar(d, 64)}<div><h2>${esc(d.name)}</h2><p class="muted">${S.busesOf(d.id).length} باصات مسجلة</p></div></div>
  <div class="grid2">
  ${field('الاسم الكامل', 'name', inp('name', d.name, 'text', 'autocomplete="name"'))}
  ${field('رقم الهاتف', 'phone', inp('phone', d.phone, 'tel', 'inputmode="tel" dir="ltr"'))}
  ${field('البريد الإلكتروني', 'email', inp('email', d.email, 'email', 'dir="ltr"'))}
  ${field('صورة شخصية <small>(اختياري)</small>', 'photo', '<input id="f-photo" name="photo" type="file" accept="image/*">')}
  </div>
  <div class="row-end"><button class="btn" type="submit">حفظ التعديلات</button></div>
</form>
<div class="row-end"><button class="btn ghost" data-act="resetDemo">${icon('refresh')} إعادة البيانات التجريبية</button><button class="btn ghost" data-act="logout">${icon('out')} تسجيل الخروج</button></div>`);
  },
};

export const actions = {
  accept: (id) => {
    const r = S.db.requests.find((x) => x.id === id);
    if (!r) return;
    const st = S.student(r.studentId); const b = S.bus(r.busId);
    openModal(`<h2>قبول طلب ${esc(st.name)}؟</h2>
<dl class="kv"><div><dt>الباص</dt><dd dir="ltr">${esc(b.id)}</dd></div><div><dt>الحي والجامعة</dt><dd>${esc(st.area)} · ${esc(st.uni)}</dd></div>
<div><dt>الدوام</dt><dd>${esc(st.days.join('، '))} · ${esc(st.arrive)}–${esc(st.leave)}</dd></div><div><dt>المقاعد بعد القبول</dt><dd>${Math.max(0, S.availableSeats(b) - 1)} من ${b.totalSeats}</dd></div></dl>
<p>سيُحجز لها مقعد، وتتغير حالة طلبها إلى «مقبول»، ويظهر لك رقم هاتفها.</p>
<div class="row-end"><button class="btn ghost" data-act="closeModal">تراجع</button><button class="btn" data-act="confirmAccept" data-id="${esc(id)}">قبول الطلب</button></div>`);
  },
  confirmAccept: (id) => {
    closeModal();
    const r = S.db.requests.find((x) => x.id === id);
    const name = r ? S.student(r.studentId).name.split(' ')[0] : '';
    const res = S.decide(S.me().id, id, 'accepted');
    toast(res.ok ? `تم قبول طلب ${name} وحُجز لها مقعد` : res.error, res.ok ? 'ok' : 'err');
    rerender();
  },
  reject: (id) => {
    const r = S.db.requests.find((x) => x.id === id);
    if (!r) return;
    const s = S.student(r.studentId);
    openModal(`<h2>رفض طلب ${esc(s.name)}؟</h2><p>ستظهر لها حالة الطلب «مرفوض»، ولن يتغير عدد المقاعد.</p>
<div class="row-end"><button class="btn ghost" data-act="closeModal">تراجع</button><button class="btn danger-fill" data-act="confirmReject" data-id="${esc(id)}">رفض الطلب</button></div>`);
  },
  confirmReject: (id) => {
    closeModal();
    const res = S.decide(S.me().id, id, 'rejected');
    toast(res.ok ? 'تم رفض الطلب' : res.error, res.ok ? 'warn' : 'err');
    rerender();
  },
  suggestRoute: (_, el) => {
    const f = el.closest('form');
    const pick = (n) => [...f.querySelectorAll(`[name="${n}"]:checked`)].map((x) => x.value);
    const areas = pick('areas'); const unis = pick('unis');
    if (!areas.length || !unis.length) return toast('اختر المناطق والجامعات أولًا', 'warn');
    f.querySelector('[name="route"]').value = [...areas, ...unis].join(' ← ');
    toast('تمت كتابة المسار، تقدر تعدّله');
  },
};

export const forms = {
  bus: async (f) => {
    const id = f.dataset.id || null;
    const d = readForm(f, ['areas', 'unis', 'days']);
    delete d.photo;
    const file = f.querySelector('[name="photo"]').files[0];
    const errors = S.validateBus(d, id);
    if (!showErrors(f, errors)) return;
    if (file) {
      try { d.photo = await readImage(file); }
      catch (e) { return showErrors(f, { photo: e.message }); }
    }
    const res = S.saveBus(S.me().id, d, id);
    if (!res.ok) return showErrors(f, res.errors);
    if (!res.saved) toast('حُفظ الباص لهذه الجلسة فقط — مساحة التخزين ممتلئة', 'warn');
    toast(id ? 'تم حفظ تعديلات الباص' : `تمت إضافة الباص برقم ${res.bus.id}`);
    go('driver/buses');
  },
  driverProfile: async (f) => {
    const d = readForm(f);
    delete d.photo;
    const file = f.querySelector('[name="photo"]').files[0];
    const errors = S.validateAccount(d, S.db.drivers, S.me().id, false);
    if (!showErrors(f, errors)) return;
    if (file) {
      try { d.photo = await readImage(file, 240); }
      catch (e) { return showErrors(f, { photo: e.message }); }
    }
    S.updateAccount('driver', S.me().id, d);
    toast('تم حفظ التعديلات');
    rerender();
  },
};
