import { PRODUCTS } from './constants';
import { round2 } from './format';

export const calcAmount = (qty = {}, rates = {}) =>
  round2(PRODUCTS.reduce((sum, p) => sum + (Number(qty[p.key]) || 0) * (Number(rates[p.key]) || 0), 0));

const forCustomer = (entries, customerId) => entries.filter((e) => e.customerId === customerId);
const sum = (list) => round2(list.reduce((s, e) => s + (Number(e.amount) || 0), 0));

// Whole-history balance owed by a customer.
export function balanceOf(entries, customerId) {
  const mine = forCustomer(entries, customerId);
  return round2(sum(mine.filter((e) => e.type === 'delivery')) - sum(mine.filter((e) => e.type === 'payment')));
}

// Figures for one customer in one month (YYYY-MM).
export function monthStats(entries, customerId, month) {
  const mine = forCustomer(entries, customerId);
  const before = mine.filter((e) => e.date.slice(0, 7) < month);
  const inMonth = mine.filter((e) => e.date.slice(0, 7) === month);
  const deliveries = inMonth.filter((e) => e.type === 'delivery');
  const payments = inMonth.filter((e) => e.type === 'payment');
  const opening = round2(sum(before.filter((e) => e.type === 'delivery')) - sum(before.filter((e) => e.type === 'payment')));
  const billed = sum(deliveries);
  const paid = sum(payments);
  const totals = {};
  PRODUCTS.forEach((p) => {
    totals[p.key] = {
      qty: round2(deliveries.reduce((s, e) => s + (Number(e.qty?.[p.key]) || 0), 0)),
      amount: round2(deliveries.reduce((s, e) => s + (Number(e.qty?.[p.key]) || 0) * (Number(e.rates?.[p.key]) || 0), 0)),
    };
  });
  return { opening, billed, paid, closing: round2(opening + billed - paid), deliveries, payments, totals };
}

export const sortEntries = (list) =>
  [...list].sort((a, b) => b.date.localeCompare(a.date) || (b.createdMs || 0) - (a.createdMs || 0));
