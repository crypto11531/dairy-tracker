import { useState } from 'react';
import { signOut, updatePassword } from 'firebase/auth';
import { auth } from '../firebase';
import { useData, useWho } from '../data';
import { PEOPLE, pinToPassword } from '../lib/constants';
import { buildCsv, downloadCsv } from '../lib/csv';
import { thisMonth } from '../lib/format';
import { Button, Field, Segmented, inputCls } from './ui';

export default function Settings() {
  const { customers, entries } = useData();
  const [who, setWho] = useWho();
  const [month, setMonth] = useState(thisMonth());
  const [pin, setPin] = useState('');
  const [msg, setMsg] = useState('');

  const monthEntries = entries.filter((e) => e.date.slice(0, 7) === month);

  async function changePin() {
    setMsg('');
    try {
      await updatePassword(auth.currentUser, pinToPassword(pin));
      setPin('');
      setMsg('PIN changed. Your brother must sign in again with the new PIN.');
    } catch (e) {
      setMsg(
        e.code === 'auth/requires-recent-login'
          ? 'For safety, lock the app, sign in again, then change the PIN.'
          : `Could not change PIN (${e.code}).`
      );
    }
  }

  return (
    <div className="space-y-6">
      <section className="rounded-2xl bg-white border border-slate-200 p-4 space-y-3">
        <h2 className="font-bold">This phone belongs to</h2>
        <Segmented options={PEOPLE} value={who} onChange={setWho} />
        <p className="text-xs text-slate-500">Pre-selects "Added by" in new entries on this phone.</p>
      </section>

      <section className="rounded-2xl bg-white border border-slate-200 p-4 space-y-3">
        <h2 className="font-bold">Download backup (CSV)</h2>
        <Field label="Month">
          <input type="month" className={inputCls} value={month} onChange={(e) => e.target.value && setMonth(e.target.value)} />
        </Field>
        <Button className="w-full" disabled={monthEntries.length === 0}
          onClick={() => downloadCsv(`dairy-ledger-${month}.csv`, buildCsv(monthEntries, customers))}>
          Download {month} ({monthEntries.length} entries)
        </Button>
        <Button variant="secondary" className="w-full" disabled={entries.length === 0}
          onClick={() => downloadCsv('dairy-ledger-all.csv', buildCsv(entries, customers))}>
          Download everything ({entries.length} entries)
        </Button>
      </section>

      <section className="rounded-2xl bg-white border border-slate-200 p-4 space-y-3">
        <h2 className="font-bold">Change PIN</h2>
        <input
          className={inputCls}
          type="password"
          inputMode="numeric"
          maxLength={8}
          placeholder="New PIN (4 to 8 digits)"
          value={pin}
          onChange={(e) => setPin(e.target.value.replace(/\D/g, ''))}
        />
        <Button variant="secondary" className="w-full" disabled={pin.length < 4} onClick={changePin}>Change PIN</Button>
        {msg && <p className="text-sm text-slate-700">{msg}</p>}
      </section>

      <Button variant="danger" className="w-full" onClick={() => signOut(auth)}>Lock app</Button>
    </div>
  );
}
