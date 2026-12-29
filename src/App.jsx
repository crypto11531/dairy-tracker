import { useCallback, useEffect, useState } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { auth, isConfigured } from './firebase';
import { DataProvider, useData } from './data';
import Login from './components/Login';
import Dashboard from './components/Dashboard';
import Ledger from './components/Ledger';
import Customers from './components/Customers';
import Settings from './components/Settings';
import { Toast } from './components/ui';

const TABS = [
  { id: 'home', label: 'Home', icon: '🏠' },
  { id: 'ledger', label: 'Ledger', icon: '📒' },
  { id: 'hostels', label: 'Hostels', icon: '🏫' },
  { id: 'settings', label: 'Settings', icon: '⚙️' },
];

function SetupNeeded() {
  return (
    <div className="p-6 max-w-md mx-auto">
      <h1 className="text-xl font-bold mb-2">Firebase is not configured</h1>
      <p className="text-slate-700">
        Add your Firebase keys to a <code>.env</code> file (or your host's environment variables) and rebuild.
        See README.md, step 3.
      </p>
    </div>
  );
}

function Shell() {
  const { customers, entries, pending } = useData();
  const [tab, setTab] = useState('home');
  const [online, setOnline] = useState(navigator.onLine);

  useEffect(() => {
    const up = () => setOnline(true);
    const down = () => setOnline(false);
    window.addEventListener('online', up);
    window.addEventListener('offline', down);
    return () => { window.removeEventListener('online', up); window.removeEventListener('offline', down); };
  }, []);

  const ready = customers && entries;
  const sync = !online ? { t: 'Offline · changes will sync', c: 'bg-amber-100 text-amber-900' }
    : pending ? { t: 'Syncing…', c: 'bg-sky-100 text-sky-900' }
    : { t: 'Live', c: 'bg-emerald-100 text-emerald-900' };

  return (
    <div className="min-h-full flex flex-col max-w-lg mx-auto">
      <header className="sticky top-0 z-30 bg-emerald-700 text-white px-4 pt-[max(0.75rem,env(safe-area-inset-top))] pb-3 flex items-center justify-between">
        <h1 className="text-lg font-bold">🥛 Dairy Ledger</h1>
        <span className={`text-xs font-semibold rounded-full px-3 py-1 ${sync.c}`}>{sync.t}</span>
      </header>
      <main className="flex-1 p-4 pb-28">
        {!ready ? (
          <p className="text-center text-slate-500 py-16">Loading…</p>
        ) : tab === 'home' ? <Dashboard />
          : tab === 'ledger' ? <Ledger />
          : tab === 'hostels' ? <Customers />
          : <Settings />}
      </main>
      <nav className="fixed bottom-0 inset-x-0 z-30 bg-white border-t border-slate-200 pb-[env(safe-area-inset-bottom)]">
        <div className="max-w-lg mx-auto grid grid-cols-4">
          {TABS.map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`min-h-16 flex flex-col items-center justify-center text-xs font-semibold ${
                tab === t.id ? 'text-emerald-700' : 'text-slate-500'
              }`}
            >
              <span className="text-xl leading-none">{t.icon}</span>
              {t.label}
            </button>
          ))}
        </div>
      </nav>
    </div>
  );
}

export default function App() {
  const [user, setUser] = useState(undefined); // undefined = still checking
  const [toast, setToast] = useState('');
  const dismiss = useCallback(() => setToast(''), []);

  useEffect(() => (isConfigured ? onAuthStateChanged(auth, setUser) : undefined), []);

  if (!isConfigured) return <SetupNeeded />;
  if (user === undefined) return <p className="text-center text-slate-500 py-24">Loading…</p>;

  return (
    <>
      {user ? (
        <DataProvider onError={setToast}><Shell /></DataProvider>
      ) : (
        <Login />
      )}
      <Toast message={toast} onDismiss={dismiss} />
    </>
  );
}
