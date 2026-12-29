import { useState } from 'react';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { auth } from '../firebase';
import { LEDGER_EMAIL, pinToPassword } from '../lib/constants';
import { Button, inputCls } from './ui';

export default function Login() {
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      await signInWithEmailAndPassword(auth, LEDGER_EMAIL, pinToPassword(pin));
    } catch (err) {
      setError(
        err.code === 'auth/too-many-requests'
          ? 'Too many wrong tries. Wait a few minutes and try again.'
          : err.code === 'auth/network-request-failed'
          ? 'No internet connection.'
          : err.code === 'auth/invalid-credential' || err.code === 'auth/wrong-password' || err.code === 'auth/invalid-login-credentials'
          ? 'Wrong PIN.'
          : `Could not sign in (${err.code}). Check the setup steps in the README.`
      );
      setPin('');
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="min-h-full flex flex-col justify-center px-6 max-w-sm mx-auto gap-4">
      <div className="text-center">
        <div className="text-5xl mb-2">🥛</div>
        <h1 className="text-2xl font-bold">Dairy Ledger</h1>
        <p className="text-slate-500">Enter the shared PIN</p>
      </div>
      <input
        className={`${inputCls} text-center text-3xl tracking-[0.5em]`}
        type="password"
        inputMode="numeric"
        autoComplete="current-password"
        pattern="[0-9]*"
        maxLength={8}
        autoFocus
        value={pin}
        onChange={(e) => setPin(e.target.value.replace(/\D/g, ''))}
        aria-label="PIN"
      />
      {error && <p className="text-red-700 text-center text-sm">{error}</p>}
      <Button type="submit" disabled={busy || pin.length < 4}>{busy ? 'Checking…' : 'Unlock'}</Button>
    </form>
  );
}
