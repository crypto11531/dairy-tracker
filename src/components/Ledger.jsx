import { useState } from 'react';
import { useData } from '../data';
import { PRODUCTS } from '../lib/constants';
import { monthStats, sortEntries } from '../lib/calc';
import { fmtINR, fmtDate, thisMonth, fmtQty } from '../lib/format';
import { buildSummary } from '../lib/whatsapp';
import { Button, inputCls } from './ui';
import DeliverySheet from './DeliverySheet';
import PaymentSheet from './PaymentSheet';
import WhatsAppSheet from './WhatsAppSheet';

export default function Ledger() {
  const { customers, entries } = useData();
  const [month, setMonth] = useState(thisMonth());
  const [cid, setCid] = useState('all');
  const [edit, setEdit] = useState(null);
  const [wa, setWa] = useState(false);

  const list = [...customers].sort((a, b) => a.name.localeCompare(b.name));
  const names = Object.fromEntries(customers.map((c) => [c.id, c.name]));
  const selected = cid === 'all' ? list.filter((c) => !c.archived) : list.filter((c) => c.id === cid);

  const rows = sortEntries(
    entries.filter((e) => e.date.slice(0, 7) === month && (cid === 'all' || e.customerId === cid))
  );
  const cols = PRODUCTS.filter((p) => !p.optional || rows.some((e) => Number(e.qty?.[p.key]) > 0));
  const totals = selected.reduce(
    (t, c) => {
      const s = monthStats(entries, c.id, month);
      return { opening: t.opening + s.opening, billed: t.billed + s.billed, paid: t.paid + s.paid, closing: t.closing + s.closing };
    },
    { opening: 0, billed: 0, paid: 0, closing: 0 }
  );

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        <input type="month" className={inputCls} value={month} onChange={(e) => e.target.value && setMonth(e.target.value)} aria-label="Month" />
        <select className={inputCls} value={cid} onChange={(e) => setCid(e.target.value)} aria-label="Hostel">
          <option value="all">All hostels</option>
          {list.map((c) => <option key={c.id} value={c.id}>{c.name}{c.archived ? ' (archived)' : ''}</option>)}
        </select>
      </div>

      <div className="grid grid-cols-3 gap-2 text-center">
        <Stat label="Billed" value={fmtINR(totals.billed)} />
        <Stat label="Paid" value={fmtINR(totals.paid)} />
        <Stat label="Due at month end" value={fmtINR(totals.closing)} bad={totals.closing > 0} />
      </div>
      {totals.opening !== 0 && (
        <p className="text-xs text-slate-500 text-center">Balance brought forward: {fmtINR(totals.opening)}</p>
      )}

      <Button variant="secondary" className="w-full" disabled={selected.length === 0} onClick={() => setWa(true)}>
        Send WhatsApp summary
      </Button>

      {rows.length === 0 ? (
        <p className="text-center text-slate-500 py-8">No entries for this month.</p>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
          <table className="w-full text-sm">
            <thead className="bg-slate-100 text-slate-600">
              <tr>
                <th className="text-left p-2">Date</th>
                {cols.map((p) => <th key={p.key} className="p-2 text-right" title={p.label}>{p.short}</th>)}
                <th className="p-2 text-right">₹</th>
                <th className="p-2 text-left">By</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((e) => {
                const pay = e.type === 'payment';
                return (
                  <tr
                    key={e.id}
                    onClick={() => setEdit(e)}
                    className={`border-t border-slate-100 active:bg-slate-100 ${pay ? 'bg-sky-50' : ''}`}
                  >
                    <td className="p-3 whitespace-nowrap align-top">
                      <div className="font-semibold">{fmtDate(e.date)}</div>
                      {cid === 'all' && <div className="text-xs text-slate-500 max-w-24 truncate">{names[e.customerId]}</div>}
                    </td>
                    {pay ? (
                      <td colSpan={cols.length} className="p-2 text-center text-sky-800 font-medium">
                        Payment · {e.mode}
                      </td>
                    ) : e.skipped ? (
                      <td colSpan={cols.length} className="p-2 text-center text-slate-400">No delivery</td>
                    ) : (
                      cols.map((p) => (
                        <td key={p.key} className="p-2 text-right tabular-nums">{fmtQty(e.qty?.[p.key]) || '–'}</td>
                      ))
                    )}
                    <td className={`p-2 text-right font-semibold whitespace-nowrap ${pay ? 'text-sky-800' : ''}`}>
                      {pay ? '−' : ''}{fmtINR(e.amount)}
                    </td>
                    <td className="p-2 whitespace-nowrap">{e.addedBy}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
      <p className="text-xs text-slate-500">{cols.map((p) => `${p.short} = ${p.label} (${p.unit})`).join(', ')}. Tap a row to edit or delete.</p>

      {edit && edit.type === 'delivery' && (
        <DeliverySheet customer={customers.find((c) => c.id === edit.customerId) || { id: edit.customerId, name: 'Hostel', rates: edit.rates }} entry={edit} onClose={() => setEdit(null)} />
      )}
      {edit && edit.type === 'payment' && (
        <PaymentSheet customer={customers.find((c) => c.id === edit.customerId) || { id: edit.customerId, name: 'Hostel' }} entry={edit} onClose={() => setEdit(null)} />
      )}
      {wa && (
        <WhatsAppSheet
          month={month}
          text={buildSummary(selected, entries, month)}
          phone={selected.length === 1 ? selected[0].phone : ''}
          onClose={() => setWa(false)}
        />
      )}
    </div>
  );
}

function Stat({ label, value, bad }) {
  return (
    <div className={`rounded-xl p-2 ${bad ? 'bg-red-50' : 'bg-white border border-slate-200'}`}>
      <div className="text-[11px] text-slate-500 leading-tight">{label}</div>
      <div className={`font-bold ${bad ? 'text-red-700' : ''}`}>{value}</div>
    </div>
  );
}
