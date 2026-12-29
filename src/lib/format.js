const make = (digits) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', minimumFractionDigits: digits, maximumFractionDigits: digits });
const inrWhole = make(0);
const inrPaise = make(2);
// Whole rupees show without decimals (₹1,200); anything with paise shows two digits (₹1,200.50).
export const fmtINR = (n) => {
  const v = Math.round((Number(n) || 0) * 100) / 100;
  return Number.isInteger(v) ? inrWhole.format(v) : inrPaise.format(v);
};

export const round2 = (n) => Math.round((Number(n) || 0) * 100) / 100;

// Parse a user-typed number ("1,5" or "1.5"); empty/invalid -> 0.
export const parseNum = (s) => {
  const v = parseFloat(String(s ?? '').replace(',', '.'));
  return Number.isFinite(v) && v > 0 ? v : 0;
};

export const fmtQty = (n) => (n ? String(Math.round(n * 1000) / 1000) : '');

const pad = (n) => String(n).padStart(2, '0');
export const todayStr = () => {
  const d = new Date();
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};
export const monthOf = (dateStr) => dateStr.slice(0, 7);
export const thisMonth = () => monthOf(todayStr());

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
export const fmtDate = (s) => {
  const [y, m, d] = s.split('-');
  return `${d} ${MONTHS[Number(m) - 1]}`;
};
export const fmtDateLong = (s) => {
  const [y, m, d] = s.split('-');
  return `${d} ${MONTHS[Number(m) - 1]} ${y}`;
};
export const fmtMonth = (ym) => {
  const [y, m] = ym.split('-');
  return `${MONTHS[Number(m) - 1]} ${y}`;
};
