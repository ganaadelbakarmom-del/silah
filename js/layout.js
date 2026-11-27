// الإطار المشترك لحسابي الطالبة والسائق: شريط علوي، قائمة جانبية للحاسوب، وشريط سفلي للهاتف.
import { icon, esc, avatar } from './ui.js';
import { me, db, requestsOfDriver } from './store.js';

const NAV = {
  student: [
    ['student/home', 'home', 'الرئيسية'],
    ['student/search', 'search', 'البحث'],
    ['student/requests', 'list', 'طلباتي'],
    ['student/subscription', 'bus', 'اشتراكي'],
    ['student/profile', 'user', 'الملف'],
  ],
  driver: [
    ['driver/home', 'home', 'اللوحة'],
    ['driver/buses', 'bus', 'باصاتي'],
    ['driver/requests', 'list', 'الطلبات'],
    ['driver/demand', 'chart', 'مؤشر الطلب'],
    ['driver/profile', 'user', 'الملف'],
  ],
};

export function shell(role, active, content) {
  const u = me();
  const badge = role === 'driver' ? requestsOfDriver(u.id).filter((r) => r.status === 'pending').length : 0;
  const items = NAV[role].map(([r, ic, label]) => {
    const b = r === 'driver/requests' && badge ? `<span class="badge">${badge}</span>` : '';
    return `<button class="nav-item${r === active ? ' on' : ''}" data-go="${r}" ${r === active ? 'aria-current="page"' : ''}>${icon(ic)}<span>${label}</span>${b}</button>`;
  }).join('');
  return `<div class="app ${role}">
<header class="topbar">
  <div class="brand"><img src="logo.png" alt="شعار صِلَّة"><div><strong>صِلَّة</strong><small>${role === 'student' ? 'حساب طالبة' : 'حساب سائق'}</small></div></div>
  <div class="who">${avatar(u, 36)}<span class="who-name">${esc(u.name)}</span>
  <button class="icon-btn" data-act="logout" aria-label="تسجيل الخروج" title="تسجيل الخروج">${icon('out')}</button></div>
</header>
<nav class="sidenav" aria-label="القائمة">${items}</nav>
<main class="content">${content}</main>
<nav class="bottomnav" aria-label="القائمة">${items}</nav>
</div>`;
}

export const pageHead = (title, sub = '', action = '') =>
  `<div class="page-head"><div><h1>${title}</h1>${sub ? `<p>${sub}</p>` : ''}</div>${action}</div>`;

export const backBtn = (route, label = 'رجوع', params = '') =>
  `<button class="back" data-go="${route}"${params}>${icon('back')}<span>${label}</span></button>`;

export const demoNote = () => `<p class="demo-note">نموذج أولي ببيانات تجريبية · ${db.students.length} طالبة و${db.drivers.length} سائقين و${db.buses.length} باصات افتراضية</p>`;
