export const PRODUCTS = [
  { key: 'paneer', label: 'Paneer', short: 'Pan', unit: 'kg' },
  { key: 'dahi', label: 'Dahi', short: 'Dah', unit: 'kg' },
  { key: 'khoya', label: 'Khoya', short: 'Kho', unit: 'kg' },
  { key: 'sapreta', label: 'Sapreta Dahi', short: 'Sap', unit: 'kg' },
  // Optional items only appear for hostels that have a rate set for them.
  { key: 'rapido', label: 'Rapido', short: 'Rap', unit: 'trip', optional: true },
];

// Products to show for a hostel: all regular ones, plus optional ones it has a rate for
// (or that an existing entry already uses).
export const productsFor = (rates, qty) =>
  PRODUCTS.filter((p) => !p.optional || Number(rates?.[p.key]) > 0 || Number(qty?.[p.key]) > 0);

export const PEOPLE = ['Me', 'Brother'];
export const PAY_MODES = ['Cash', 'UPI'];

export const LEDGER_EMAIL = import.meta.env.VITE_LEDGER_EMAIL || 'ledger@dairy.app';
export const BUSINESS_NAME = import.meta.env.VITE_BUSINESS_NAME || 'Dairy';

// Firebase needs 6+ characters, so the PIN is prefixed before it is used as the password.
export const pinToPassword = (pin) => `dairy${pin}`;

export const SEED_CUSTOMERS = [
  { id: 'gomti-nagar-hostel', name: 'Gomti Nagar Hostel' },
  { id: 'tedhi-puliya-hostel', name: 'Tedhi Puliya Hostel' },
];

export const emptyRates = () => ({ paneer: 0, dahi: 0, khoya: 0, sapreta: 0, rapido: 0 });
