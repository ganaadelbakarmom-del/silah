// صيغة المخاطبة حسب الحساب: مؤنث للطالبة، ومذكر للسائق.
// app.js يضع نوع الحساب الحالي في body.dataset.role عند كل عرض.
export const g = (female, male) => (globalThis.document && document.body && document.body.dataset.role === 'driver' ? male : female);
