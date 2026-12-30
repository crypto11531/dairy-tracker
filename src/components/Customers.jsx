import { useState } from 'react';
import { useData } from '../data';
import { PRODUCTS } from '../lib/constants';
import { fmtINR, parseNum } from '../lib/format';
import { Button, Field, Sheet, inputCls } from './ui';

export default function Customers() {
  const { customers } = useData();
  const [edit, setEdit] = useState(null); // customer object, or {} for new
  const list = [...customers].sort((a, b) => Number(!!a.archived) - Number(!!b.archived) || a.name.localeCompare(b.name));

  return (
    <div className="space-y-3">
      <Button className="w-full" onClick={() => setEdit({})}>+ Add hostel</Button>
      {list.map((c) => (
        <button
          key={c.id}
          onClick={() => setEdit(c)}
          className={`w-full text-left rounded-2xl bg-white border border-slate-200 p-4 active:bg-slate-50 ${c.archived ? 'opacity-60' : ''}`}
        >
          <div className="font-bold">{c.name}{c.archived && ' (archived)'}</div>
          <div className="text-sm text-slate-600 mt-1">
            {PRODUCTS.filter((p) => !p.optional || c.rates?.[p.key] > 0).map((p) => `${p.label} ${fmtINR(c.rates?.[p.key])}`).join(' · ')}
          </div>
        </button>
      ))}
      {edit && <CustomerSheet customer={edit} onClose={() => setEdit(null)} />}
    </div>
  );
}

function CustomerSheet({ customer, onClose }) {
  const { saveCustomer } = useData();
  const isNew = !customer.id;
  const [name, setName] = useState(customer.name || '');
  const [phone, setPhone] = useState(customer.phone || '');
  const [rates, setRates] = useState(() =>
    Object.fromEntries(PRODUCTS.map((p) => [p.key, customer.rates?.[p.key] ? String(customer.rates[p.key]) : '']))
  );

  function save() {
    saveCustomer(
      {
        name: name.trim(),
        phone: phone.trim(),
        rates: Object.fromEntries(PRODUCTS.map((p) => [p.key, parseNum(rates[p.key])])),
      },
      customer.id
    );
    onClose();
  }

  function toggleArchive() {
    const msg = customer.archived
      ? `Show ${customer.name} on the home screen again?`
      : `Hide ${customer.name} from the home screen? Past entries and balance are kept.`;
    if (window.confirm(msg)) {
      saveCustomer({ archived: !customer.archived }, customer.id);
      onClose();
    }
  }

  return (
    <Sheet title={isNew ? 'Add hostel' : 'Edit hostel'} onClose={onClose}>
      <div className="space-y-4">
        <Field label="Hostel name"><input className={inputCls} value={name} onChange={(e) => setName(e.target.value)} /></Field>
        <Field label="WhatsApp number (optional)" hint="10-digit number. Used to open the chat directly.">
          <input className={inputCls} inputMode="tel" value={phone} onChange={(e) => setPhone(e.target.value.replace(/[^\d+ ]/g, ''))} />
        </Field>
        <div>
          <div className="text-sm font-medium text-slate-600 mb-2">Rates (₹ per unit)</div>
          <div className="space-y-3">
            {PRODUCTS.map((p) => (
              <div key={p.key} className="flex items-center gap-3">
                <span className="flex-1">
                  <span className="block font-semibold">{p.label} <span className="font-normal text-slate-500">/ {p.unit}</span></span>
                  {p.optional && <span className="block text-xs text-slate-500">Leave 0 to hide for this hostel</span>}
                </span>
                <input
                  className={`${inputCls} w-32 text-right`}
                  inputMode="decimal"
                  placeholder="0"
                  value={rates[p.key]}
                  onChange={(e) => setRates({ ...rates, [p.key]: e.target.value.replace(/[^0-9.,]/g, '') })}
                  aria-label={`${p.label} rate`}
                />
              </div>
            ))}
          </div>
          <p className="text-xs text-slate-500 mt-2">A rate change applies to new deliveries only. Old entries keep the rate they were saved with.</p>
        </div>
        <Button className="w-full" disabled={!name.trim()} onClick={save}>Save</Button>
        {!isNew && (
          <Button variant="danger" className="w-full" onClick={toggleArchive}>
            {customer.archived ? 'Unarchive hostel' : 'Archive hostel'}
          </Button>
        )}
      </div>
    </Sheet>
  );
}
