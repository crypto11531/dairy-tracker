import { PRODUCTS } from './constants';

const esc = (v) => {
  let s = v === undefined || v === null ? '' : String(v);
  // Stop spreadsheet formula injection from typed text.
  if (/^[=+\-@]/.test(s) && Number.isNaN(Number(s))) s = `'${s}`;
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};

export function buildCsv(entries, customers) {
  const names = Object.fromEntries(customers.map((c) => [c.id, c.name]));
  const head = [
    'Date', 'Hostel', 'Type',
    ...PRODUCTS.map((p) => `${p.label} (${p.unit})`),
    'Amount (INR)', 'Payment Mode', 'Added By',
  ];
  const rows = [...entries]
    .sort((a, b) => a.date.localeCompare(b.date) || (a.createdMs || 0) - (b.createdMs || 0))
    .map((e) => [
      e.date,
      names[e.customerId] || e.customerId,
      e.type === 'payment' ? 'Payment' : e.skipped ? 'No delivery' : 'Delivery',
      ...PRODUCTS.map((p) => (e.type === 'delivery' ? e.qty?.[p.key] || 0 : '')),
      e.amount,
      e.mode || '',
      e.addedBy || '',
    ]);
  return '\uFEFF' + [head, ...rows].map((r) => r.map(esc).join(',')).join('\r\n');
}

export function downloadCsv(filename, text) {
  const url = URL.createObjectURL(new Blob([text], { type: 'text/csv;charset=utf-8' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
