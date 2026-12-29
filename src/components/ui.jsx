import { useEffect } from 'react';

export function Button({ children, variant = 'primary', className = '', ...rest }) {
  const styles = {
    primary: 'bg-emerald-700 text-white active:bg-emerald-800 disabled:bg-slate-300',
    secondary: 'bg-white text-emerald-800 border border-emerald-700 active:bg-emerald-50',
    danger: 'bg-white text-red-700 border border-red-300 active:bg-red-50',
    ghost: 'bg-slate-100 text-slate-800 active:bg-slate-200',
  }[variant];
  return (
    <button
      className={`min-h-12 px-4 rounded-xl font-semibold text-base transition-colors ${styles} ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
}

export function Field({ label, children, hint }) {
  return (
    <label className="block">
      <span className="block text-sm font-medium text-slate-600 mb-1">{label}</span>
      {children}
      {hint && <span className="block text-xs text-slate-500 mt-1">{hint}</span>}
    </label>
  );
}

export const inputCls =
  'w-full min-h-12 px-3 rounded-xl border border-slate-300 bg-white text-base focus:outline-none focus:ring-2 focus:ring-emerald-600 focus:border-emerald-600';

export function Segmented({ options, value, onChange }) {
  return (
    <div className="flex gap-2">
      {options.map((o) => (
        <button
          key={o}
          type="button"
          onClick={() => onChange(o)}
          className={`flex-1 min-h-12 rounded-xl font-semibold border ${
            value === o ? 'bg-emerald-700 text-white border-emerald-700' : 'bg-white text-slate-700 border-slate-300'
          }`}
        >
          {o}
        </button>
      ))}
    </div>
  );
}

export function Sheet({ title, onClose, children }) {
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = prev; };
  }, []);
  return (
    <div className="fixed inset-0 z-40 flex items-end sm:items-center justify-center bg-black/40" onClick={onClose}>
      <div
        className="w-full max-w-lg max-h-[92dvh] overflow-y-auto bg-slate-50 rounded-t-3xl sm:rounded-3xl p-4 pb-8"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold">{title}</h2>
          <button onClick={onClose} aria-label="Close" className="w-12 h-12 -mr-2 text-2xl text-slate-500">✕</button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function Toast({ message, onDismiss }) {
  useEffect(() => {
    if (!message) return;
    const t = setTimeout(onDismiss, 4000);
    return () => clearTimeout(t);
  }, [message, onDismiss]);
  if (!message) return null;
  return (
    <div className="fixed left-3 right-3 bottom-24 z-50 mx-auto max-w-md rounded-xl bg-slate-900 text-white px-4 py-3 text-sm shadow-lg">
      {message}
    </div>
  );
}
