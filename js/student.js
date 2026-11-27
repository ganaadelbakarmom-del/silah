// واجهة الطالبة.
import * as S from './store.js';
import { match } from './matching.js';
import { rank } from './ai.js';
import { nav, go, rerender } from './router.js';
import { shell, pageHead, backBtn } from './layout.js';
import { AREAS, UNIS, DAYS } from './data.js';
import {
  esc, money, icon, toast, openModal, closeModal, busImage, avatar, sticker, statusChip, stars, field, inp, sel,
  checks, readForm, showErrors, readImage, empty, dateAr,
} from './ui.js';

const studyFields = (s) => `
<div class="grid2">
${field('منطقة السكن أو الحي', 'area', sel('area', AREAS, s.area, 'اختاري الحي'))}
${field('الجامعة', 'uni', sel('uni', UNIS, s.uni, 'اختاري الجامعة'))}
</div>
${field('التخصص الدراسي <small>(اختياري)</small>', 'major', inp('major', s.major, 'text', 'maxlength="60" placeholder="مثال: تقنية المعلومات"'))}
${field('أيام الدوام الجامعي', 'days', checks('days', DAYS, s.days || []))}
<div class="grid3">
${field('وقت الحضور', 'arrive', inp('arrive', s.arrive, 'time'))}
${field('وقت الانصراف', 'leave', inp('leave', s.leave, 'time'))}
${field('الميزانية الشهرية (ريال)', 'budget', inp('budget', s.budget || '', 'number', 'inputmode="numeric" min="1000" step="500" placeholder="30000"'))}
</div>`;

function busCard(r, rank, s, source, provider) {
  const b = r.bus; const d = S.driver(b.driverId);
  return `<article class="bus-card">
${busImage(b)}
<div class="bus-card-body">
  <div class="row-between"><span class="rank">الخيار ${rank}</span>${source === 'ai' ? `<span class="fit ai">اقتراح ${esc(provider)}</span>` : `<span class="fit" title="درجة الملاءمة من 100">ملاءمة ${r.score}٪</span>`}</div>
  <div class="driver-line">${avatar(d, 34)}<div><strong>${esc(d.name)}</strong><small>${esc(b.type)} · ${esc(b.model)}</small></div>${stars(b.rating)}</div>
  <ul class="facts">
    <li>${icon('pin')}<span>${esc(b.route)}</span></li>
    <li>${icon('cap')}<span>${esc(b.unis.join('، '))}</span></li>
    <li>${icon('clock')}<span>الذهاب <b>${esc(b.depart)}</b> · العودة <b>${esc(b.ret)}</b></span></li>
    <li>${icon('seat')}<span><b>${r.seats}</b> مقاعد متاحة من ${b.totalSeats}</span></li>
  </ul>
  <p class="reason">${icon('check')}<span>${esc(r.reason)}</span></p>
  <div class="row-between price-row"><span class="price">${money(b.price)} <small>شهريًا</small></span>
  <span class="actions"><button class="btn ghost" data-go="student/bus" data-id="${esc(b.id)}">عرض التفاصيل</button>
  <button class="btn" data-act="subscribe" data-id="${esc(b.id)}">طلب اشتراك</button></span></div>
</div></article>`;
}

const studySummary = (s) => `<ul class="summary">
<li><span>الحي</span><b>${esc(s.area)}</b></li><li><span>الجامعة</span><b>${esc(s.uni)}</b></li>
<li><span>الدوام</span><b>${esc(s.days.join('، '))}</b></li><li><span>الوقت</span><b>${esc(s.arrive)} – ${esc(s.leave)}</b></li>
<li><span>الميزانية</span><b>${money(s.budget)}</b></li></ul>`;

function verifyCard(b) {
  return `<section class="card verify" aria-labelledby="vh-${esc(b.id)}">
<h3 id="vh-${esc(b.id)}">${icon('shield')} تحققي من الباص قبل الصعود</h3>
<div class="verify-grid">
  ${busImage(b, 'small')}
  <dl class="kv"><div><dt>الرقم التعريفي</dt><dd class="id" dir="ltr">${esc(b.id)}</dd></div>
  <div><dt>رقم اللوحة</dt><dd>${esc(b.plate)}</dd></div>
  <div><dt>السائق</dt><dd>${esc(S.driver(b.driverId).name)}</dd></div>
  <div><dt>المركبة</dt><dd>${esc(b.type)} · ${esc(b.model)}</dd></div></dl>
</div>
<p class="muted">قارني الرقم الموجود على ملصق صِلَّة ورقم اللوحة بما يظهر هنا. إن لم يتطابقا فلا تصعدي.</p>
${sticker(b)}
</section>`;
}

export const routes = {
  'student/onboarding': () => {
    const s = S.me();
    return `<div class="auth-wrap"><section class="card auth-card wide">
<img src="logo.png" alt="" class="auth-logo"><h1>أكملي بياناتك الجامعية</h1>
<p class="muted">مرحبًا ${esc(s.name.split(' ')[0])}! نحتاج هذه البيانات لنقترح عليك الباصات المناسبة.</p>
<form data-form="study" novalidate>${studyFields(s)}<button class="btn wide" type="submit">حفظ والمتابعة</button></form>
</section></div>`;
  },

  'student/home': () => {
    const s = S.me();
    const m = match(s, S.db.buses);
    const sub = S.activeSubscription(s.id);
    const reqs = S.requestsOfStudent(s.id);
    const pending = reqs.filter((r) => r.status === 'pending').length;
    const subBus = sub && S.bus(sub.busId);
    return shell('student', 'student/home', `
${pageHead(`مرحبًا ${esc(s.name.split(' ')[0])}`, 'طريقك الجامعي يبدأ معنا')}
<div class="stats">
  <div class="stat"><span>باصات مناسبة لك</span><strong>${m.count}</strong></div>
  <div class="stat"><span>طلبات قيد الانتظار</span><strong>${pending}</strong></div>
  <div class="stat"><span>حالة الاشتراك</span><strong class="sm">${sub ? 'مشتركة' : 'لا يوجد'}</strong></div>
</div>
<div class="grid2 top">
<section class="card">
  <div class="row-between"><h2>${icon('search')} ابحثي عن باص</h2></div>
  <p class="muted">نصفّي الباصات حسب منطقتك وجامعتك وجدولك وميزانيتك، ونعرض أفضل ثلاثة.</p>
  <button class="btn wide" data-act="search">ابحثي عن باص</button>
</section>
<section class="card">
  <div class="row-between"><h2>${icon('cap')} بياناتي الجامعية</h2><button class="link" data-go="student/profile">تعديل</button></div>
  ${studySummary(s)}
</section>
</div>
<section class="card">
  <div class="row-between"><h2>${icon('bus')} الباص المشترك فيه</h2>${subBus ? '<button class="link" data-go="student/subscription">التفاصيل</button>' : ''}</div>
  ${subBus ? `<div class="mini-bus">${busImage(subBus, 'small')}<div><strong dir="ltr">${esc(subBus.id)}</strong><p>${esc(subBus.route)}</p><p class="muted">الذهاب ${esc(subBus.depart)} · العودة ${esc(subBus.ret)}</p></div></div>`
    : `<p class="muted">لا يوجد اشتراك حاليًا.${pending ? ' لديك طلب قيد الانتظار.' : ''}</p>`}
</section>
<section class="card">
  <div class="row-between"><h2>${icon('list')} آخر طلبات الاشتراك</h2><button class="link" data-go="student/requests">الكل</button></div>
  ${reqs.length ? `<ul class="req-list">${reqs.slice(0, 3).map(reqRow).join('')}</ul>` : '<p class="muted">لم ترسلي أي طلب بعد.</p>'}
</section>`);
  },

  'student/search': () => {
    const s = S.me();
    const res = nav.flags.result;
    const searched = !!res || nav.flags.searching;
    let body = '';
    if (nav.flags.searching) {
      body = `<div class="card loading-card" role="status"><span class="spinner" aria-hidden="true"></span><div><strong>جارٍ البحث…</strong><p class="muted">المرحلة 1: تصفية الباصات بقواعد ثابتة · المرحلة 2: ترتيبها بالذكاء الاصطناعي</p></div></div>`;
    } else if (res) {
      body = `<p class="filter-note">${icon('check')}<span>المرحلة 1 — التصفية: استُبعد <b>${res.excluded}</b> من ${res.total} باصات لا تطابق شروطك، وبقي <b>${res.count}</b>.
      المرحلة 2 — الترتيب: ${res.source === 'ai' ? `رتّبها نموذج ${esc(res.provider)} للذكاء الاصطناعي وكتب سبب كل اقتراح، ثم تحقق التطبيق أن كل باص مقترح موجود في القائمة.` : 'درجة ملاءمة بالخوارزمية الاحتياطية تجمع السعر مقابل الميزانية، وقرب المواعيد، والمقاعد، والمنطقة.'}</span></p>
      ${res.note ? `<p class="ai-warn">${icon('clock')}<span>${esc(res.note)}</span></p>` : ''}
      ${res.items.length ? `<div class="results">${res.items.map((r, i) => busCard(r, i + 1, s, res.source, res.provider)).join('')}</div>`
        : empty('search', 'لا توجد باصات مطابقة حاليًا', 'جرّبي تعديل وقت الحضور أو الانصراف أو الميزانية من ملفك.', '<button class="btn ghost" data-go="student/profile">تعديل بياناتي</button>')}
      ${res.prompt ? `<details class="ai-details"><summary>الأمر المرسل إلى الذكاء الاصطناعي وردّه (للتوثيق)</summary><pre>${esc(res.prompt)}</pre>${res.raw ? `<pre>${esc(res.raw)}</pre>` : ''}</details>` : ''}`;
    }
    return shell('student', 'student/search', `
${pageHead('البحث عن باص', 'أفضل ثلاثة خيارات تناسب سكنك وجدولك وميزانيتك')}
<section class="card search-box">${studySummary(s)}
<div class="row-end"><button class="btn ghost" data-go="student/profile">تعديل المعايير</button><button class="btn" data-act="search"${nav.flags.searching ? ' disabled' : ''}>${searched ? 'إعادة البحث' : 'ابحثي عن باص'}</button></div></section>
${body}`);
  },

  'student/bus': () => {
    const s = S.me();
    const b = S.bus(nav.params.id);
    if (!b) return shell('student', 'student/search', empty('bus', 'الباص غير موجود', '', backBtn('student/search')));
    const d = S.driver(b.driverId);
    const seats = S.availableSeats(b);
    const pend = S.db.requests.find((r) => r.studentId === s.id && r.busId === b.id && r.status === 'pending');
    const sub = S.activeSubscription(s.id);
    const mine = sub && sub.busId === b.id;
    const cta = mine ? '<span class="status accepted">أنتِ مشتركة في هذا الباص</span>'
      : pend ? '<span class="status pending">طلبك قيد الانتظار</span>'
      : sub ? '<span class="status">لديك اشتراك فعّال في باص آخر</span>'
      : seats <= 0 ? '<span class="status rejected">لا توجد مقاعد متاحة</span>'
      : `<button class="btn" data-act="subscribe" data-id="${esc(b.id)}">طلب اشتراك شهري</button>`;
    return shell('student', 'student/search', `
${backBtn('student/search', 'رجوع إلى النتائج')}
<div class="detail">
  <div class="detail-media">${busImage(b, 'large')}${sticker(b)}</div>
  <div class="detail-info">
    <p class="eyebrow" dir="ltr">${esc(b.id)}</p><h1>${esc(b.type)} · ${esc(b.model)}</h1>
    <div class="driver-line big">${avatar(d, 56)}<div><strong>${esc(d.name)}</strong><small>السائق وصاحب الباص</small></div>${stars(b.rating)}</div>
    <dl class="kv cols">
      <div><dt>الرقم التعريفي</dt><dd class="id" dir="ltr">${esc(b.id)}</dd></div>
      <div><dt>رقم اللوحة</dt><dd>${esc(b.plate)}</dd></div>
      <div><dt>المناطق</dt><dd>${esc(b.areas.join('، '))}</dd></div>
      <div><dt>الجامعات</dt><dd>${esc(b.unis.join('، '))}</dd></div>
      <div class="span2"><dt>المسار</dt><dd>${esc(b.route)}</dd></div>
      <div><dt>وقت الذهاب (الوصول للجامعة)</dt><dd>${esc(b.depart)}</dd></div>
      <div><dt>وقت العودة</dt><dd>${esc(b.ret)}</dd></div>
      <div class="span2"><dt>أيام العمل</dt><dd>${esc(b.days.join('، '))}</dd></div>
      <div><dt>المقاعد المتاحة</dt><dd><b>${seats}</b> من ${b.totalSeats}</dd></div>
      <div><dt>السعر الشهري</dt><dd class="price">${money(b.price)}</dd></div>
    </dl>
    <div class="card soft"><h3>تفاصيل الاشتراك</h3><p>اشتراك شهري يشمل الذهاب والعودة في أيام العمل المذكورة. يرسل الطلب إلى السائق، ويُحجز المقعد بعد موافقته.</p></div>
    <div class="row-end">${cta}</div>
  </div>
</div>
${verifyCard(b)}`);
  },

  'student/requests': () => {
    const s = S.me();
    const reqs = S.requestsOfStudent(s.id);
    return shell('student', 'student/requests', `
${pageHead('طلبات الاشتراك', 'تتحدث الحالة فور رد السائق')}
${reqs.length ? `<ul class="req-list big">${reqs.map(reqRow).join('')}</ul>`
  : empty('inbox', 'لا توجد طلبات بعد', 'ابحثي عن باص مناسب وأرسلي طلب اشتراك.', '<button class="btn" data-go="student/search">ابحثي عن باص</button>')}`);
  },

  'student/subscription': () => {
    const s = S.me();
    const sub = S.activeSubscription(s.id);
    if (!sub) return shell('student', 'student/subscription', `${pageHead('اشتراكاتي')}
      ${empty('bus', 'لا يوجد اشتراك فعّال', 'عندما يقبل السائق طلبك سيظهر الباص هنا مع بطاقة التحقق.', '<button class="btn" data-go="student/search">ابحثي عن باص</button>')}`);
    const b = S.bus(sub.busId); const d = S.driver(b.driverId);
    return shell('student', 'student/subscription', `
${pageHead('اشتراكاتي', `اشتراك فعّال منذ ${dateAr(sub.decidedAt)}`)}
<section class="card sub-card">
  ${busImage(b)}
  <div><div class="row-between"><h2 dir="ltr">${esc(b.id)}</h2>${statusChip('accepted')}</div>
  <p>${esc(b.route)}</p>
  <ul class="facts"><li>${icon('clock')}<span>الذهاب <b>${esc(b.depart)}</b> · العودة <b>${esc(b.ret)}</b></span></li>
  <li>${icon('user')}<span>${esc(d.name)} · ${esc(d.phone)}</span></li>
  <li>${icon('seat')}<span>${S.availableSeats(b)} مقاعد متبقية في الباص</span></li></ul>
  <p class="price">${money(b.price)} <small>شهريًا</small></p>
  <button class="btn ghost" data-go="student/bus" data-id="${esc(b.id)}">تفاصيل الباص</button></div>
</section>
${verifyCard(b)}`);
  },

  'student/profile': () => {
    const s = S.me();
    return shell('student', 'student/profile', `
${pageHead('الملف الشخصي')}
<form class="card" data-form="studentProfile" novalidate>
  <div class="profile-head">${avatar(s, 64)}<div><h2>${esc(s.name)}</h2><p class="muted">${esc(s.email)}</p></div></div>
  <h3>بيانات الحساب</h3>
  <div class="grid3">
  ${field('الاسم الكامل', 'name', inp('name', s.name, 'text', 'autocomplete="name"'))}
  ${field('البريد الإلكتروني', 'email', inp('email', s.email, 'email', 'autocomplete="email" dir="ltr"'))}
  ${field('رقم الهاتف', 'phone', inp('phone', s.phone, 'tel', 'inputmode="tel" dir="ltr"'))}
  </div>
  <h3>البيانات الجامعية</h3>
  ${studyFields(s)}
  <div class="row-end"><button class="btn" type="submit">حفظ التعديلات</button></div>
</form>
<div class="row-end"><button class="btn ghost" data-act="resetDemo">${icon('refresh')} إعادة البيانات التجريبية</button><button class="btn ghost" data-act="logout">${icon('out')} تسجيل الخروج</button></div>`);
  },
};

function reqRow(r) {
  const b = S.bus(r.busId);
  const d = b && S.driver(b.driverId);
  const note = r.status === 'accepted' ? 'تم حجز مقعدك' : r.status === 'rejected' ? (r.auto ? 'أُغلق تلقائيًا بعد قبول طلب آخر' : 'اعتذر السائق عن الطلب') : 'بانتظار رد السائق';
  return `<li class="req">
<div class="req-main"><strong dir="ltr">${esc(r.busId)}</strong><span>${b ? esc(b.route) : ''}</span><small>${d ? esc(d.name) + ' · ' : ''}${b ? money(b.price) : ''} · ${dateAr(r.createdAt)}</small><small class="muted">${note}</small></div>
<div class="req-side">${statusChip(r.status)}${r.status === 'pending' ? `<button class="link danger" data-act="cancelReq" data-id="${esc(r.id)}">إلغاء الطلب</button>` : ''}
${r.status === 'accepted' ? '<button class="link" data-go="student/subscription">اشتراكي</button>' : ''}</div></li>`;
}

export const actions = {
  search: async () => {
    if (nav.flags.searching) return;
    nav.flags.searching = true; nav.flags.result = null;
    if (nav.route !== 'student/search') go('student/search'); else rerender();
    const s = S.me();
    const m = match(s, S.db.buses);
    let r;
    try { r = await rank(s, m.list); }
    catch (e) { r = { source: 'algo', items: m.list.slice(0, 3), note: 'تعذّر الترتيب الذكي، فرُتّبت الباصات بالخوارزمية الاحتياطية.', prompt: '', raw: '' }; }
    nav.flags.searching = false;
    nav.flags.result = { ...r, count: m.count, excluded: m.excluded, total: S.db.buses.length };
    if (nav.route === 'student/search') rerender();
  },
  subscribe: (id) => {
    const s = S.me(); const b = S.bus(id); if (!b) return;
    const sub = S.activeSubscription(s.id);
    if (sub) return toast('لديك اشتراك فعّال حاليًا', 'warn');
    openModal(`<h2>تأكيد طلب الاشتراك</h2>
<div class="confirm">
  <div class="mini-bus">${busImage(b, 'small')}<div><strong dir="ltr">${esc(b.id)}</strong><p>${esc(b.route)}</p><p class="muted">${esc(S.driver(b.driverId).name)} · ${esc(b.type)}</p></div></div>
  <dl class="kv"><div><dt>السعر الشهري</dt><dd class="price">${money(b.price)}</dd></div>
  <div><dt>الذهاب والعودة</dt><dd>${esc(b.depart)} – ${esc(b.ret)}</dd></div>
  <div><dt>المقاعد المتاحة</dt><dd>${S.availableSeats(b)}</dd></div></dl>
  <h3>بياناتك المرسلة للسائق</h3>
  <dl class="kv"><div><dt>الاسم</dt><dd>${esc(s.name)}</dd></div><div><dt>الحي</dt><dd>${esc(s.area)}</dd></div>
  <div><dt>الجامعة</dt><dd>${esc(s.uni)}</dd></div><div><dt>الدوام</dt><dd>${esc(s.days.join('، '))} · ${esc(s.arrive)}–${esc(s.leave)}</dd></div></dl>
  <p class="muted small">لا يظهر رقم هاتفك للسائق إلا بعد قبول الطلب.</p>
</div>
<div class="row-end"><button class="btn ghost" data-act="closeModal">إلغاء</button><button class="btn" data-act="confirmSub" data-id="${esc(b.id)}">تأكيد إرسال الطلب</button></div>`);
  },
  confirmSub: (id) => {
    const res = S.createRequest(S.me().id, id);
    closeModal();
    if (!res.ok) return toast(res.error, 'err');
    toast('تم إرسال طلب الاشتراك — حالته الآن: قيد الانتظار');
    go('student/requests');
  },
  cancelReq: (id) => {
    const res = S.cancelRequest(S.me().id, id);
    toast(res.ok ? 'تم إلغاء الطلب' : res.error, res.ok ? 'ok' : 'err');
    rerender();
  },
};

export const forms = {
  study: (f) => {
    const d = readForm(f, ['days']);
    const res = S.updateStudy(S.me().id, d);
    if (!showErrors(f, res.errors)) return;
    toast('تم حفظ بياناتك الجامعية');
    go('student/home');
  },
  studentProfile: (f) => {
    const d = readForm(f, ['days']);
    const s = S.me();
    const e1 = S.validateAccount(d, S.db.students, s.id, false);
    const e2 = S.validateStudy(d);
    if (!showErrors(f, { ...e1, ...e2 })) return;
    S.updateAccount('student', s.id, d);
    S.updateStudy(s.id, d);
    nav.flags.result = null;
    toast('تم حفظ التعديلات');
    rerender();
  },
};
