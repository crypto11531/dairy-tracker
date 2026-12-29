import { useState } from 'react';
import { useData } from '../data';
import { balanceOf, monthStats } from '../lib/calc';
import { fmtINR, todayStr, thisMonth, fmtMonth } from '../lib/format';
import { Button } from './ui';
import DeliverySheet from './DeliverySheet';
import PaymentSheet from './PaymentSheet';

export default function Dashboard() {
  const { customers, entries } = useData();
  const [sheet, setSheet] = useState(null); // { kind: 'delivery' | 'payment', customer }
  const today = todayStr();
  const month = thisMonth();
  const active = customers.filter((c) => !c.archived).sort((a, b) => a.name.localeCompare(b.name));

  const status = (c) => {
    const todays = entries.filter((e) => e.customerId === c.id && e.type === 'delivery' && e.date === today);
    return { logged: todays.length > 0, skipped: todays.length > 0 && todays.every((e) => e.skipped), amount: todays.reduce((s, e) => s + e.amount, 0) };
  };
  const missing = active.filter((c) => !status(c).logged);

  return (
    <div className="space-y-4">
      {missing.length > 0 ? (
        <div role="alert" className="rounded-2xl bg-red-50 border border-red-300 text-red-900 p-4">
          <div className="font-bold">⚠ Today's delivery not logged</div>
          <div className="text-sm mt-1">{missing.map((c) => c.name).join(', ')}</div>
        </div>
      ) : active.length > 0 ? (
        <div className="rounded-2xl bg-emerald-50 border border-emerald-300 text-emerald-900 p-4 font-semibold">
          ✓ All deliveries logged for today
        </div>
      ) : null}

      {active.length === 0 && <p className="text-slate-500 text-center py-8">No hostels yet. Add one in the Hostels tab.</p>}

      {active.map((c) => {
        const st = status(c);
        const ms = monthStats(entries, c.id, month);
        const due = balanceOf(entries, c.id);
        return (
          <div key={c.id} className="rounded-2xl bg-white border border-slate-200 shadow-sm p-4">
            <div className="flex items-start justify-between gap-2">
              <h2 className="text-lg font-bold">{c.name}</h2>
              <span
                className={`shrink-0 rounded-full px-3 py-1 text-sm font-semibold ${
                  st.logged ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                }`}
              >
                {st.logged ? (st.skipped ? 'No delivery' : `Logged ${fmtINR(st.amount)}`) : 'Pending'}
              </span>
            </div>
            <div className="grid grid-cols-2 gap-3 mt-3">
              <div className="rounded-xl bg-slate-50 p-3">
                <div className="text-xs text-slate-500">{fmtMonth(month)} total</div>
                <div className="text-xl font-bold">{fmtINR(ms.billed)}</div>
              </div>
              <div className={`rounded-xl p-3 ${due > 0 ? 'bg-red-50' : 'bg-slate-50'}`}>
                <div className="text-xs text-slate-500">Due (udhar)</div>
                <div className={`text-xl font-bold ${due > 0 ? 'text-red-700' : ''}`}>{fmtINR(due)}</div>
              </div>
            </div>
            <div className="flex gap-2 mt-3">
              <Button className="flex-1" onClick={() => setSheet({ kind: 'delivery', customer: c })}>+ Delivery</Button>
              <Button variant="secondary" className="flex-1" onClick={() => setSheet({ kind: 'payment', customer: c })}>₹ Payment</Button>
            </div>
          </div>
        );
      })}

      {sheet?.kind === 'delivery' && <DeliverySheet customer={sheet.customer} onClose={() => setSheet(null)} />}
      {sheet?.kind === 'payment' && <PaymentSheet customer={sheet.customer} onClose={() => setSheet(null)} />}
    </div>
  );
}
