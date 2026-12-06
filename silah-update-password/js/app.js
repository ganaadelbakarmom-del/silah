// نقطة البداية: الصفحة الترحيبية، الدخول وإنشاء الحساب، وربط التنقل والأحداث.
import * as S from './store.js';
import { nav, go, setRenderer, rerender } from './router.js';
import * as student from './student.js';
import * as driver from './driver.js';
import { DEMO_PASSWORD } from './data.js';
import { esc, icon, toast, closeModal, openModal, field, inp, pwd, readForm, showErrors, readImage } from './ui.js';
import { demoNote } from './layout.js';
import { g } from './i18n.js';

const ROLE = { student: 'طالبة', driver: 'سائق / صاحب باص' };

function heroArt() {
  return `<svg viewBox="0 0 520 300" class="hero-art" role="img" aria-label="طريق يصل بين الحي والجامعة يسير عليه باص صِلَّة">
<rect width="520" height="300" rx="28" fill="#F3ECE4"/>
<circle cx="430" cy="70" r="34" fill="#F2D9C0"/>
<path d="M40 210h70v-60l35-25 35 25v60M70 210v-30h20v30" fill="#E6DACD" stroke="#CDBFB1" stroke-width="2"/>
<path d="M360 210V120h110v90M375 140h20v20h-20zM405 140h20v20h-20zM435 140h20v20h-20zM375 172h20v20h-20zM435 172h20v20h-20zM400 120l15-24h40l15 24" fill="#EDE2D6" stroke="#CDBFB1" stroke-width="2"/>
<path d="M415 210v-22h18v22" fill="#7A0B33" opacity=".8"/>
<path d="M0 250C120 205 200 285 300 245S450 215 520 235V300H0z" fill="#7A0B33"/>
<path d="M20 262C130 225 205 292 300 258S445 230 505 246" fill="none" stroke="#F7E9EF" stroke-width="4" stroke-dasharray="18 14"/>
<g transform="translate(205 196)">
<ellipse cx="62" cy="50" rx="62" ry="6" fill="#000" opacity=".18"/>
<path d="M4 44V14Q4 4 14 4h86q11 0 15 9l7 15q2 4 2 8v8z" fill="#fff" stroke="#BDB2A7" stroke-width="2"/>
<path d="M14 11h18v14H14zM37 11h18v14H37zM60 11h18v14H60zM83 11h16v14H83z" fill="#4A3B42"/><path d="M103 11h6q5 0 7 6l3 8h-16z" fill="#4A3B42"/>
<path d="M4 31h120v4H4z" fill="#7A0B33"/>
<circle cx="30" cy="46" r="8" fill="#2E2A2B"/><circle cx="98" cy="46" r="8" fill="#2E2A2B"/></g>
<g transform="translate(455 190)"><path d="M0 0c-14 0-24 10-24 23 0 17 24 37 24 37s24-20 24-37C24 10 14 0 0 0z" fill="#7A0B33"/><circle cy="22" r="8" fill="#fff"/></g>
</svg>`;
}

const authRoutes = {
  welcome: () => `<div class="welcome">
<section class="hero">
  <div class="hero-text">
    <div class="brand big"><img src="logo.png" alt="شعار صِلَّة"><div><strong>صِلَّة</strong><small>تطبيق النقل الجامعي الذكي</small></div></div>
    <h1>طريقك الجامعي يبدأ معنا</h1>
    <p>نربط طالبات الجامعات بالسائقين وأصحاب الباصات حسب الحي والجامعة والجدول الدراسي والميزانية، باشتراك شهري واضح ورقم تعريفي لكل باص.</p>
  </div>
  ${heroArt()}
</section>
<section class="roles" aria-label="اختيار نوع الحساب">
  <article class="role-card">
    <span class="role-ic">${icon('cap')}</span><h2>حساب طالبة</h2>
    <p>ابحثي عن باص يناسب سكنك وجدولك، وأرسلي طلب اشتراك شهري، وتحققي من الباص قبل الصعود.</p>
    <div class="role-actions"><button class="btn" data-go="auth" data-role="student" data-mode="login">تسجيل الدخول</button><button class="btn ghost" data-go="auth" data-role="student" data-mode="register">إنشاء حساب جديد</button></div>
  </article>
  <article class="role-card">
    <span class="role-ic">${icon('bus')}</span><h2>حساب سائق / صاحب باص</h2>
    <p>أضف باصك ومسارك وسعرك، واستقبل طلبات الاشتراك، واعرف المناطق والأوقات الأكثر طلبًا.</p>
    <div class="role-actions"><button class="btn" data-go="auth" data-role="driver" data-mode="login">تسجيل الدخول</button><button class="btn ghost" data-go="auth" data-role="driver" data-mode="register">إنشاء حساب جديد</button></div>
  </article>
</section>
${demoNote()}
</div>`,

  auth: () => {
    const role = nav.params.role === 'driver' ? 'driver' : 'student';
    const mode = nav.params.mode === 'register' ? 'register' : 'login';
    const other = mode === 'login' ? 'register' : 'login';
    const demoEmail = role === 'student' ? 'student@silah.test' : 'driver@silah.test';
    const body = mode === 'login' ? `
<form data-form="login" data-role="${role}" novalidate>
  ${field('البريد الإلكتروني', 'email', inp('email', '', 'email', 'autocomplete="email" dir="ltr"'))}
  ${field('كلمة المرور', 'password', pwd('password', 'current-password'))}
  <button class="btn wide" type="submit">تسجيل الدخول</button>
</form>
<div class="demo-box"><p>${icon('user')} حساب تجريبي جاهز: <b dir="ltr">${demoEmail}</b> · كلمة المرور <b dir="ltr">${DEMO_PASSWORD}</b></p>
<button class="btn ghost" data-act="demoLogin" data-role="${role}">الدخول بالحساب التجريبي</button></div>` : `
<form data-form="register" data-role="${role}" novalidate>
  ${field('الاسم الكامل', 'name', inp('name', '', 'text', 'autocomplete="name"'))}
  <div class="grid2">
  ${field('البريد الإلكتروني', 'email', inp('email', '', 'email', 'autocomplete="email" dir="ltr"'))}
  ${field('رقم الهاتف', 'phone', inp('phone', '', 'tel', 'inputmode="tel" dir="ltr" placeholder="7xxxxxxxx"'))}
  </div>
  <div class="grid2">
  ${field('كلمة المرور', 'password', pwd('password', 'new-password'), '6 أحرف على الأقل')}
  ${role === 'student' ? field('تأكيد كلمة المرور', 'confirm', pwd('confirm', 'new-password'))
    : field('صورة شخصية تجريبية <small>(اختياري)</small>', 'photo', '<input id="f-photo" name="photo" type="file" accept="image/*">')}
  </div>
  <p class="muted small">نموذج أولي: ${role === 'driver' ? 'لا تستخدم' : 'لا تستخدمي'} كلمة مرور حقيقية؛ البيانات تُحفظ في هذا المتصفح فقط.</p>
  <button class="btn wide" type="submit">إنشاء الحساب</button>
</form>`;
    return `<div class="auth-wrap"><section class="card auth-card">
<button class="back" data-go="welcome">${icon('back')}<span>الصفحة الرئيسية</span></button>
<img src="logo.png" alt="" class="auth-logo">
<p class="eyebrow">${ROLE[role]}</p>
<h1>${mode === 'login' ? 'تسجيل الدخول' : 'إنشاء حساب جديد'}</h1>
${body}
<p class="switch">${mode === 'login' ? 'ليس لديك حساب؟' : 'لديك حساب؟'} <button class="link" data-go="auth" data-role="${role}" data-mode="${other}">${mode === 'login' ? (role === 'driver' ? 'أنشئ حسابًا جديدًا' : 'أنشئي حسابًا جديدًا') : (role === 'driver' ? 'سجّل الدخول' : 'سجّلي الدخول')}</button></p>
</section></div>`;
  },
};

const routes = { ...authRoutes, ...student.routes, ...driver.routes };

function homeFor() {
  const s = db().session;
  if (!s) return 'welcome';
  if (s.role === 'driver') return 'driver/home';
  return S.profileComplete(S.me()) ? 'student/home' : 'student/onboarding';
}
const db = () => S.db;

function guard(route) {
  const sess = S.db.session;
  const u = S.me();
  if (route.startsWith('student/') || route.startsWith('driver/')) {
    const role = route.split('/')[0];
    if (!sess || !u || sess.role !== role) return 'welcome';
    if (role === 'student' && route !== 'student/onboarding' && !S.profileComplete(u)) return 'student/onboarding';
  }
  if ((route === 'welcome' || route === 'auth') && sess && u) return homeFor();
  return route;
}

function render() {
  const g = guard(nav.route);
  if (g !== nav.route) { nav.route = g; nav.params = {}; }
  const view = routes[nav.route] || routes.welcome;
  document.body.dataset.role = S.db.session ? S.db.session.role : (nav.route === 'auth' ? (nav.params.role === 'driver' ? 'driver' : 'student') : '');
  document.getElementById('root').innerHTML = view();
  document.title = 'صِلَّة — النموذج الأولي';
}
setRenderer(render);

const actions = {
  ...student.actions,
  ...driver.actions,
  closeModal,
  togglePwd: (id, el) => {
    const input = document.getElementById(id);
    if (!input) return;
    const show = input.type === 'password';
    input.type = show ? 'text' : 'password';
    el.innerHTML = icon(show ? 'eyeOff' : 'eye');
    el.setAttribute('aria-label', show ? 'إخفاء كلمة المرور' : 'إظهار كلمة المرور');
    el.setAttribute('aria-pressed', String(show));
    input.focus();
  },
  logout: () => { S.logout(); nav.flags = {}; toast('تم تسجيل الخروج'); go('welcome'); },
  demoLogin: (_, el) => {
    const role = el.dataset.role;
    const res = S.login(role, role === 'student' ? 'student@silah.test' : 'driver@silah.test', DEMO_PASSWORD);
    if (!res.ok) return toast(`الحساب التجريبي غير موجود — ${g('أعيدي', 'أعد')} البيانات التجريبية`, 'err');
    toast(`مرحبًا ${res.user.name.split(' ')[0]}`);
    go(homeFor());
  },
  resetDemo: () => openModal(`<h2>إعادة البيانات التجريبية؟</h2><p>تُحذف الحسابات والباصات والطلبات المضافة، وتعود البيانات الأصلية، ويلزم تسجيل الدخول من جديد.</p>
<div class="row-end"><button class="btn ghost" data-act="closeModal">إلغاء</button><button class="btn" data-act="confirmReset">إعادة البيانات</button></div>`),
  confirmReset: () => { S.resetDemo(); nav.flags = {}; closeModal(); toast('أُعيدت البيانات التجريبية'); go('welcome'); },
};

const forms = {
  ...student.forms,
  ...driver.forms,
  login: (f) => {
    const d = readForm(f);
    const e = {};
    if (!d.email) e.email = `${g('أدخلي', 'أدخل')} البريد الإلكتروني`;
    if (!d.password) e.password = `${g('أدخلي', 'أدخل')} كلمة المرور`;
    if (!showErrors(f, e)) return;
    const res = S.login(f.dataset.role, d.email, d.password);
    if (!res.ok) return showErrors(f, { password: res.error });
    toast(`مرحبًا ${res.user.name.split(' ')[0]}`);
    go(homeFor());
  },
  register: async (f) => {
    const role = f.dataset.role;
    const d = readForm(f);
    delete d.photo;
    const fileInput = f.querySelector('[name="photo"]');
    const list = role === 'student' ? S.db.students : S.db.drivers;
    if (!showErrors(f, S.validateAccount(d, list, null, true))) return;
    if (fileInput && fileInput.files[0]) {
      try { d.photo = await readImage(fileInput.files[0], 240); } catch (e) { return showErrors(f, { photo: e.message }); }
    }
    const res = S.register(role, d);
    if (!res.ok) return showErrors(f, res.errors);
    toast('تم إنشاء الحساب بنجاح');
    go(role === 'student' ? 'student/onboarding' : 'driver/home');
  },
};

// ——— الأحداث ———
document.addEventListener('click', (e) => {
  const el = e.target.closest('[data-go],[data-act]');
  if (!el) {
    if (e.target.id === 'modal') closeModal();
    return;
  }
  if (el.dataset.act) {
    const fn = actions[el.dataset.act];
    if (fn) { e.preventDefault(); fn(el.dataset.id, el); }
    return;
  }
  e.preventDefault();
  const params = { ...el.dataset };
  delete params.go;
  go(el.dataset.go, params);
});

document.addEventListener('submit', async (e) => {
  const f = e.target.closest('form[data-form]');
  if (!f) return;
  e.preventDefault();
  const fn = forms[f.dataset.form];
  const btn = f.querySelector('[type="submit"]');
  if (btn) btn.disabled = true;
  try { await fn(f); } catch (err) { console.error(err); toast(`حدث خطأ غير متوقع، ${g('حاولي', 'حاول')} مرة أخرى`, 'err'); }
  finally { if (btn && btn.isConnected) btn.disabled = false; }
});

document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !document.getElementById('modal').hidden) closeModal(); });

// تحديث تلقائي إن تغيّرت البيانات من نافذة أخرى (طالبة في نافذة وسائق في أخرى)
window.addEventListener('storage', (e) => {
  if (e.key && e.key.startsWith('silah-prototype')) {
    try { const fresh = JSON.parse(e.newValue); if (fresh) { const sess = S.db.session; Object.assign(S.db, fresh, { session: sess }); rerender(); } } catch (x) { /* تجاهل */ }
  }
});

nav.route = homeFor();
render();
if (!S.save()) toast('التخزين غير متاح — ستعمل البيانات خلال هذه الجلسة فقط', 'warn');
