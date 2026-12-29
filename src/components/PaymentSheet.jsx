import { useState } from 'react';
import { useData, useWho } from '../data';
import { PEOPLE, PAY_MODES } from '../lib/constants';
import { balanceOf } from '../lib/calc';
import { fmtINR, parseNum, todayStr, fmtDateLong, round2 } from '../lib/format';
import { Button, Field, Segmented, Sheet, inputCls } from './ui';

export default function PaymentSheet({ customer, entry, onClose }) {
  const { saveEntry, deleteEntry, entries } = useData();
  const [who, setWho] = useWho();
  const editing = Boolean(entry);

  const [date, setDate] = useState(entry?.date || todayStr());
  const [amount, setAmount] = useState(entry ? String(entry.amount) : '');
  const [mode, setMode] = useState(entry?.mode || 'Cash');
  const [by, setBy] = useState(entry?.addedBy || who);

  const due = balanceOf(entries, customer.id);
  const amt = round2(parseNum(amount));
  const after = round2(due - (editing ? 0 : amt));

  function save() {
    saveEntry(
      { type: 'payment', customerId: customer.id, date, amount: amt, mode, addedBy: by },
      entry?.id
    );
    setWho(by);
    onClose();
  }

  function remove() {
    if (window.confirm(`Delete this payment of ${fmtINR(entry.amount)} on ${fmtDateLong(entry.date)}?`)) {
      deleteEntry(entry.id);
      onClose();
    }
  }

  return (
    <Sheet title={`${editing ? 'Edit' : 'Record'} payment · ${customer.name}`} onClose={onClose}>
      <div className="space-y-4">
        <div className="rounded-2xl bg-slate-100 p-4 flex items-center justify-between">
          <span className="font-medium text-slate-700">Current due</span>
          <span className="text-2xl font-bold">{fmtINR(due)}</span>
        </div>
        <Field label="Date">
          <input type="date" className={inputCls} value={date} max={todayStr()} onChange={(e) => e.target.value && setDate(e.target.value)} />
        </Field>
        <Field label="Amount received (₹)">
          <input
            className={`${inputCls} text-2xl text-right`}
            inputMode="decimal"
            placeholder="0"
            autoFocus={!editing}
            value={amount}
            onChange={(e) => setAmount(e.target.value.replace(/[^0-9.,]/g, ''))}
          />
        </Field>
        {!editing && due > 0 && (
          <div className="flex gap-2">
            <Button variant="ghost" className="flex-1" onClick={() => setAmount(String(due))}>Full {fmtINR(due)}</Button>
          </div>
        )}
        <Field label="Mode"><Segmented options={PAY_MODES} value={mode} onChange={setMode} /></Field>
        <Field label="Collected by"><Segmented options={PEOPLE} value={by} onChange={setBy} /></Field>
        {!editing && amt > 0 && (
          <p className="text-sm text-slate-600">
            Balance after this payment: <b>{fmtINR(after)}</b>{after < 0 && ' (advance)'}
          </p>
        )}
        <Button className="w-full" disabled={amt <= 0} onClick={save}>
          {editing ? 'Save changes' : 'Save payment'}
        </Button>
        {editing && <Button variant="danger" className="w-full" onClick={remove}>Delete payment</Button>}
      </div>
    </Sheet>
  );
}
