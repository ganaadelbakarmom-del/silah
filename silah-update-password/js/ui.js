// أدوات الواجهة المشتركة: الأيقونات، الرسائل، النوافذ، الصور، والنماذج.
import { g } from './i18n.js';
export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const fmt = (n) => Number(n).toLocaleString('en-US');
export const money = (n) => `${fmt(n)} ريال`;
export const dateAr = (iso) => { try { return new Date(iso).toLocaleDateString('ar', { day: 'numeric', month: 'long' }); } catch (e) { return ''; } };

const P = {
  home: 'M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z',
  search: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM20 20l-4-4',
  list: 'M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01',
  bus: 'M5 17V6a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v11M5 17h14M5 11h14M8 20v-3M16 20v-3',
  user: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0',
  chart: 'M5 20V11M11 20V5M17 20v-6M3 20h18',
  out: 'M14 4h5a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1h-5M10 16l-4-4 4-4M6 12h9',
  plus: 'M12 5v14M5 12h14',
  check: 'M5 12l5 5 9-10',
  x: 'M6 6l12 12M18 6L6 18',
  shield: 'M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6zM9 12l2 2 4-4',
  pin: 'M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11zM12 12a2 2 0 1 0 0-4 2 2 0 0 0 0 4z',
  clock: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2',
  star: 'M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z',
  edit: 'M4 20h4L19 9l-4-4L4 16zM14 6l4 4',
  back: 'M9 5l7 7-7 7',
  seat: 'M7 4v9a2 2 0 0 0 2 2h7M7 19h10M17 15v4M7 13H5',
  cap: 'M2 9l10-5 10 5-10 5zM6 11v5c3 2 9 2 12 0v-5',
  inbox: 'M3 13l3-8h12l3 8v6a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1zM3 13h5l1 2h6l1-2h5',
  refresh: 'M20 11a8 8 0 1 0-2.3 5.7M20 4v7h-7',
  eye: 'M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z',
  eyeOff: 'M3 3l18 18M10.6 5.1A10.4 10.4 0 0 1 12 5c6.4 0 10 7 10 7a17 17 0 0 1-3.2 4.1M6.6 6.6C3.8 8.4 2 12 2 12s3.6 7 10 7c1.7 0 3.2-.5 4.5-1.2M9.9 9.9a3 3 0 0 0 4.2 4.2',
};
export const icon = (n, cls = '') => `<svg class="ic ${cls}" viewBox="0 0 24 24" aria-hidden="true"><path d="${P[n] || ''}"/></svg>`;

// ——— رسائل قصيرة ———
export function toast(msg, type = 'ok') {
  const box = document.getElementById('toasts');
  const el = document.createElement('div');
  el.className = `toast ${type}`;
  el.setAttribute('role', type === 'err' ? 'alert' : 'status');
  el.innerHTML = `${icon(type === 'err' ? 'x' : type === 'warn' ? 'clock' : 'check')}<span></span>`;
  el.querySelector('span').textContent = msg;
  box.appendChild(el);
  while (box.children.length > 3) box.firstElementChild.remove();
  setTimeout(() => { el.classList.add('out'); setTimeout(() => el.remove(), 300); }, 2800);
}

// ——— نافذة منبثقة ———
export function openModal(html) {
  const m = document.getElementById('modal');
  m.querySelector('.sheet').innerHTML = `<button class="icon-btn close" data-act="closeModal" aria-label="إغلاق">${icon('x')}</button>${html}`;
  m.hidden = false;
  document.body.classList.add('locked');
  const f = m.querySelector('button:not(.close), a, input');
  if (f) f.focus();
}
export function closeModal() {
  const m = document.getElementById('modal');
  m.hidden = true;
  m.querySelector('.sheet').innerHTML = '';
  document.body.classList.remove('locked');
}

// ——— صور ورسوم ———
export function busArt(b) {
  const body = b.color || '#F4F1EC';
  return `<svg viewBox="0 0 320 170" class="art" dir="ltr" role="img" aria-label="رسم توضيحي للباص ${esc(b.id)}">
<defs><linearGradient id="g${esc(b.id)}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F7F1EA"/><stop offset="1" stop-color="#EADFD3"/></linearGradient></defs>
<rect width="320" height="170" fill="url(#g${esc(b.id)})"/>
<path d="M0 140h320v30H0z" fill="#D8CDC1"/><path d="M20 152h40M100 152h40M180 152h40M260 152h40" stroke="#F7F1EA" stroke-width="4"/>
<ellipse cx="165" cy="140" rx="138" ry="9" fill="#000" opacity=".12"/>
<path d="M30 128V62q0-22 22-22h196q24 0 34 20l16 34q4 8 4 16v18z" fill="${esc(body)}" stroke="#B9AEA3" stroke-width="2"/>
<path d="M48 52h40v30H48zM98 52h40v30H98zM148 52h40v30h-40zM198 52h38v30h-38z" fill="#4A3B42" opacity=".85"/>
<path d="M246 52h16q10 0 16 13l10 20h-42z" fill="#4A3B42" opacity=".85"/>
<path d="M30 98h272v7H30z" fill="#7A0B33"/>
<rect x="122" y="107" width="80" height="17" rx="4" fill="#fff" stroke="#7A0B33" stroke-width="1.5"/>
<text x="162" y="119.5" font-size="11" font-family="Cairo,Tahoma,sans-serif" font-weight="800" fill="#7A0B33" text-anchor="middle" style="direction:ltr;unicode-bidi:isolate">${esc(b.id)}</text>
<rect x="290" y="108" width="10" height="7" rx="2" fill="#F6D38A"/>
<circle cx="84" cy="130" r="17" fill="#2E2A2B"/><circle cx="84" cy="130" r="7" fill="#BDB5AD"/>
<circle cx="246" cy="130" r="17" fill="#2E2A2B"/><circle cx="246" cy="130" r="7" fill="#BDB5AD"/></svg>`;
}
export const busImage = (b, cls = '') => b.photo
  ? `<img class="busimg ${cls}" src="${esc(b.photo)}" alt="صورة الباص ${esc(b.id)}">`
  : `<div class="busimg ${cls}">${busArt(b)}</div>`;

export function avatar(u, size = 44) {
  if (u && u.photo) return `<img class="avatar" style="width:${size}px;height:${size}px" src="${esc(u.photo)}" alt="صورة ${esc(u.name)}">`;
  const init = (u && u.name ? u.name.trim().split(/\s+/).slice(0, 2).map((w) => w[0]).join(' ') : '؟');
  return `<span class="avatar" style="width:${size}px;height:${size}px;font-size:${Math.round(size / 2.6)}px" aria-hidden="true">${esc(init)}</span>`;
}

export const sticker = (b) => `<div class="sticker" aria-label="ملصق صِلَّة للباص ${esc(b.id)}">
<img src="logo.png" alt="" class="sticker-logo"><div><span class="sticker-name">صِلَّة</span><strong dir="ltr">${esc(b.id)}</strong>
<small>طابقي الرقم مع التطبيق قبل الصعود</small></div></div>`;

const ST = { pending: ['قيد الانتظار', 'pending'], accepted: ['مقبول', 'accepted'], rejected: ['مرفوض', 'rejected'] };
export const statusChip = (s) => `<span class="status ${ST[s][1]}">${ST[s][0]}</span>`;
export const stars = (r) => r ? `<span class="rating" title="تقييم تجريبي">${icon('star')}${r.toFixed(1)} <small>تجريبي</small></span>` : '<span class="rating none">باص جديد</span>';

// ——— النماذج ———
export const errSlot = (name) => `<small class="err" data-err="${name}"></small>`;
export function field(label, name, input, hint = '') {
  return `<div class="field" data-f="${name}"><label for="f-${name}">${label}</label>${input}${hint ? `<small class="hint">${hint}</small>` : ''}${errSlot(name)}</div>`;
}
// حقل كلمة مرور مع زر العين لإظهارها أو إخفائها
export const pwd = (name, autocomplete) => `<div class="pwd-wrap"><input id="f-${name}" name="${name}" type="password" autocomplete="${autocomplete}" dir="ltr"><button type="button" class="pwd-eye" data-act="togglePwd" data-id="f-${name}" aria-label="إظهار كلمة المرور" aria-pressed="false">${icon('eye')}</button></div>`;
export const inp = (name, value = '', type = 'text', extra = '') => `<input id="f-${name}" name="${name}" type="${type}" value="${esc(value)}" ${extra}>`;
export const sel = (name, options, value = '', placeholder = g('اختاري', 'اختر')) =>
  `<select id="f-${name}" name="${name}"><option value="">${placeholder}</option>${options.map((o) => `<option${o === value ? ' selected' : ''}>${esc(o)}</option>`).join('')}</select>`;
export const checks = (name, options, values = [], labels = null) =>
  `<div class="checks" id="f-${name}" role="group">${options.map((o, i) => `<label class="check"><input type="checkbox" name="${name}" value="${esc(o)}"${values.includes(o) ? ' checked' : ''}><span>${esc(labels ? labels[i] : o)}</span></label>`).join('')}</div>`;

export function readForm(form, multi = []) {
  const fd = new FormData(form);
  const o = {};
  for (const [k, v] of fd.entries()) if (!multi.includes(k) && typeof v === 'string') o[k] = v.trim();
  multi.forEach((k) => { o[k] = fd.getAll(k); });
  return o;
}
export function showErrors(form, errors) {
  form.querySelectorAll('.err').forEach((e) => { e.textContent = ''; });
  form.querySelectorAll('.field.bad').forEach((f) => f.classList.remove('bad'));
  const keys = Object.keys(errors || {});
  keys.forEach((k) => {
    const slot = form.querySelector(`[data-err="${k}"]`);
    if (slot) { slot.textContent = errors[k]; slot.closest('.field')?.classList.add('bad'); }
  });
  if (keys.length) {
    const first = form.querySelector(`[name="${keys[0]}"]`);
    if (first) first.focus();
    toast(g('راجعي الحقول المعلَّمة بالأحمر', 'راجع الحقول المعلَّمة بالأحمر'), 'err');
  }
  return keys.length === 0;
}

// تصغير الصورة قبل حفظها حتى لا تمتلئ مساحة التخزين
export function readImage(file, max = 520) {
  return new Promise((resolve, reject) => {
    if (!file || !file.size) return resolve(null);
    if (!/^image\//.test(file.type)) return reject(new Error('الملف ليس صورة'));
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const k = Math.min(1, max / Math.max(img.width, img.height));
      const c = document.createElement('canvas');
      c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url);
      resolve(c.toDataURL('image/jpeg', 0.8));
    };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('تعذّرت قراءة الصورة')); };
    img.src = url;
  });
}

export const empty = (ic, title, text, action = '') => `<div class="empty">${icon(ic)}<h3>${title}</h3><p>${text}</p>${action}</div>`;
