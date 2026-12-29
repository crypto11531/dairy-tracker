import { PRODUCTS, BUSINESS_NAME } from './constants';
import { fmtINR, fmtDate, fmtMonth, fmtQty } from './format';
import { monthStats } from './calc';

function sectionFor(customer, entries, month) {
  const s = monthStats(entries, customer.id, month);
  const lines = [`*${customer.name}*`];

  const days = [...s.deliveries].sort((a, b) => a.date.localeCompare(b.date));
  if (days.length === 0) lines.push('No deliveries this month.');
  days.forEach((e) => {
    if (e.skipped) return lines.push(`${fmtDate(e.date)}: no delivery`);
    const items = PRODUCTS.filter((p) => e.qty?.[p.key] > 0)
      .map((p) => `${p.label} ${fmtQty(e.qty[p.key])} ${p.unit}`)
      .join(', ');
    lines.push(`${fmtDate(e.date)}: ${items} = ${fmtINR(e.amount)}`);
  });

  const totalLines = PRODUCTS.filter((p) => s.totals[p.key].qty > 0).map(
    (p) => `${p.label}: ${fmtQty(s.totals[p.key].qty)} ${p.unit} = ${fmtINR(s.totals[p.key].amount)}`
  );
  if (totalLines.length) lines.push('', '_Month totals_', ...totalLines);

  lines.push('');
  if (s.opening) lines.push(`Previous balance: ${fmtINR(s.opening)}`);
  lines.push(`Total bill: ${fmtINR(s.billed)}`);
  lines.push(`Payments received: ${fmtINR(s.paid)}`);
  lines.push(`*Pending balance: ${fmtINR(s.closing)}*`);
  return lines.join('\n');
}

export function buildSummary(customers, entries, month) {
  const head = `*${BUSINESS_NAME} - Statement for ${fmtMonth(month)}*`;
  const body = customers.map((c) => sectionFor(c, entries, month)).join('\n\n----------\n\n');
  return `${head}\n\n${body}\n\nThank you.`;
}

export function whatsappUrl(text, phone) {
  let digits = String(phone || '').replace(/\D/g, '');
  if (digits.length === 10) digits = `91${digits}`;
  return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;
}
