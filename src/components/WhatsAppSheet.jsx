import { useState } from 'react';
import { whatsappUrl } from '../lib/whatsapp';
import { fmtMonth } from '../lib/format';
import { Button, Sheet } from './ui';

export default function WhatsAppSheet({ text: initial, month, phone, onClose }) {
  const [text, setText] = useState(initial);
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch { /* clipboard blocked; user can select the text manually */ }
  }

  return (
    <Sheet title={`WhatsApp · ${fmtMonth(month)}`} onClose={onClose}>
      <div className="space-y-3">
        <textarea
          className="w-full h-72 rounded-xl border border-slate-300 bg-white p-3 text-sm font-mono"
          value={text}
          onChange={(e) => setText(e.target.value)}
          aria-label="Message preview"
        />
        {!phone && <p className="text-xs text-slate-500">No WhatsApp number saved, so you will pick the contact in WhatsApp.</p>}
        <a
          href={whatsappUrl(text, phone)}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-center min-h-12 rounded-xl bg-green-600 text-white font-semibold active:bg-green-700"
        >
          Open WhatsApp
        </a>
        <Button variant="ghost" className="w-full" onClick={copy}>{copied ? 'Copied ✓' : 'Copy text'}</Button>
      </div>
    </Sheet>
  );
}
