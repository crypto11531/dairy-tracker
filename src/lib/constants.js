export const PRODUCTS = [
  { key: 'paneer', label: 'Paneer', short: 'Pan', unit: 'kg' },
  { key: 'dahi', label: 'Dahi', short: 'Dah', unit: 'kg' },
  { key: 'khoya', label: 'Khoya', short: 'Kho', unit: 'kg' },
  { key: 'sapreta', label: 'Sapreta Dahi', short: 'Sap', unit: 'kg' },
];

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

export const emptyRates = () => ({ paneer: 0, dahi: 0, khoya: 0, sapreta: 0 });
