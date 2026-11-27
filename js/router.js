// التنقل بين الشاشات داخل الصفحة.
export const nav = { route: 'welcome', params: {}, flags: {} };
let renderFn = () => {};
export function setRenderer(f) { renderFn = f; }
export function go(route, params = {}) {
  nav.route = route;
  nav.params = params;
  renderFn();
  window.scrollTo({ top: 0 });
  const h = document.querySelector('main h1, main h2');
  if (h) { h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); }
}
export function rerender() { renderFn(); }
