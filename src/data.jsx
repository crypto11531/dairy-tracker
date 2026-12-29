import { createContext, useContext, useEffect, useMemo, useState, useCallback } from 'react';
import { collection, doc, onSnapshot, setDoc, deleteDoc, updateDoc } from 'firebase/firestore';
import { db } from './firebase';
import { SEED_CUSTOMERS, emptyRates } from './lib/constants';

const DataCtx = createContext(null);
export const useData = () => useContext(DataCtx);

export function DataProvider({ children, onError }) {
  const [customers, setCustomers] = useState(null);
  const [entries, setEntries] = useState(null);
  const [pending, setPending] = useState(false);

  useEffect(() => {
    const unsubC = onSnapshot(
      collection(db, 'customers'),
      (snap) => {
        if (snap.empty && !snap.metadata.fromCache) {
          // First run: create the two starting hostels (fixed IDs, so two phones can't duplicate them).
          SEED_CUSTOMERS.forEach((c) =>
            setDoc(doc(db, 'customers', c.id), {
              name: c.name, phone: '', rates: emptyRates(), archived: false, createdMs: Date.now(),
            })
          );
        }
        setCustomers(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
      },
      (err) => onError?.(`Could not load hostels: ${err.message}`)
    );
    const unsubE = onSnapshot(
      collection(db, 'entries'),
      { includeMetadataChanges: true },
      (snap) => {
        setPending(snap.metadata.hasPendingWrites);
        setEntries(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
      },
      (err) => onError?.(`Could not load entries: ${err.message}`)
    );
    return () => { unsubC(); unsubE(); };
  }, [onError]);

  // Writes are not awaited: Firestore applies them locally at once and syncs when online.
  const guard = useCallback((p) => { p.catch((e) => onError?.(`Save failed: ${e.message}`)); }, [onError]);

  const api = useMemo(() => ({
    saveEntry(data, id) {
      if (id) guard(updateDoc(doc(db, 'entries', id), { ...data, updatedMs: Date.now() }));
      else {
        const ref = doc(collection(db, 'entries'));
        guard(setDoc(ref, { ...data, createdMs: Date.now() }));
      }
    },
    deleteEntry(id) { guard(deleteDoc(doc(db, 'entries', id))); },
    saveCustomer(data, id) {
      if (id) guard(updateDoc(doc(db, 'customers', id), data));
      else guard(setDoc(doc(collection(db, 'customers')), { ...data, archived: false, createdMs: Date.now() }));
    },
  }), [guard]);

  const value = { customers, entries, pending, ...api };
  return <DataCtx.Provider value={value}>{children}</DataCtx.Provider>;
}

// Which phone user is holding this device (remembered locally).
export function useWho() {
  const [who, setWho] = useState(() => localStorage.getItem('who') || 'Me');
  const set = (w) => { localStorage.setItem('who', w); setWho(w); };
  return [who, set];
}
