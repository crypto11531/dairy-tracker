import { useState } from 'react';
import { useData, useWho } from '../data';
import { PRODUCTS, PEOPLE, productsFor } from '../lib/constants';
import { calcAmount } from '../lib/calc';
import { fmtINR, parseNum, todayStr, fmtQty, fmtDateLong } from '../lib/format';
import { Button, Field, Segmented, Sheet, inputCls } from './ui';

// Add a delivery (entry omitted) or edit/delete an existing one.
export default function DeliverySheet({ customer, entry, onClose }) {
  const { saveEntry, deleteEntry, entries } = useData();
  const [who, setWho] = useWho();
  const editing = Boolean(entry);
  const rates = editing ? entry.rates : customer.rates;

  const [date, setDate] = useState(entry?.date || todayStr());
  const [qty, setQty] = useState(() =>
    Object.fromEntries(PRODUCTS.map((p) => [p.key, entry ? fmtQty(entry.qty?.[p.key]) : '']))
  );
  const [by, setBy] = useState(entry?.addedBy || who);

  const shown = productsFor(rates, entry?.qty);
  const parsed = Object.fromEntries(PRODUCTS.map((p) => [p.key, parseNum(qty[p.key])]));
  const total = calcAmount(parsed, rates);
  const hasQty = PRODUCTS.some((p) => parsed[p.key] > 0);
  const noRates = !PRODUCTS.some((p) => Number(rates?.[p.key]) > 0);
  const dup = !editing && entries.some((e) => e.customerId === customer.id && e.type === 'delivery' && e.date === date);

  function save(skipped = false) {
    const q = skipped ? {} : Object.fromEntries(PRODUCTS.map((p) => [p.key, parsed[p.key]]));
    saveEntry(
      {
        type: 'delivery', customerId: customer.id, date, qty: q, rates,
        amount: skipped ? 0 : total, addedBy: by, skipped,
      },
      entry?.id
    );
    setWho(by);
    onClose();
  }

  function remove() {
    if (window.confirm(`Delete this delivery of ${fmtDateLong(entry.date)}?`)) {
      deleteEntry(entry.id);
      onClose();
    }
  }

  return (
    <Sheet title={`${editing ? 'Edit' : 'Add'} delivery · ${customer.name}`} onClose={onClose}>
      <div className="space-y-4">
        <Field label="Date">
          <input type="date" className={inputCls} value={date} max={todayStr()} onChange={(e) => e.target.value && setDate(e.target.value)} />
        </Field>

        {noRates && !editing && (
          <p className="rounded-xl bg-amber-50 border border-amber-300 text-amber-900 text-sm p-3">
            No rates are set for this hostel. Set them under the Hostels tab so the bill is calculated.
          </p>
        )}
        {dup && (
          <p className="rounded-xl bg-amber-50 border border-amber-300 text-amber-900 text-sm p-3">
            A delivery is already logged for this date. Saving adds a second one. To change the first, open it from the Ledger.
          </p>
        )}

        <div className="space-y-3">
          {shown.map((p) => (
            <div key={p.key} className="flex items-center gap-3">
              <div className="flex-1">
                <div className="font-semibold">{p.label}</div>
                <div className="text-xs text-slate-500">{fmtINR(rates?.[p.key])}/{p.unit}</div>
              </div>
              <input
                className={`${inputCls} w-28 text-right text-lg`}
                inputMode="decimal"
                placeholder="0"
                value={qty[p.key]}
                onChange={(e) => setQty({ ...qty, [p.key]: e.target.value.replace(/[^0-9.,]/g, '') })}
                aria-label={`${p.label} quantity in ${p.unit}`}
              />
              <span className="text-sm text-slate-500 w-8">{p.unit}</span>
            </div>
          ))}
        </div>

        <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-4 flex items-center justify-between">
          <span className="font-medium text-emerald-900">Total bill</span>
          <span className="text-3xl font-bold text-emerald-800">{fmtINR(total)}</span>
        </div>

        <Field label="Added by">
          <Segmented options={PEOPLE} value={by} onChange={setBy} />
        </Field>

        <Button className="w-full" disabled={!hasQty} onClick={() => save(false)}>
          {editing ? 'Save changes' : 'Save delivery'}
        </Button>
        {!editing && (
          <Button variant="ghost" className="w-full" onClick={() => save(true)}>
            No delivery on this date
          </Button>
        )}
        {editing && <Button variant="danger" className="w-full" onClick={remove}>Delete entry</Button>}
      </div>
    </Sheet>
  );
}
