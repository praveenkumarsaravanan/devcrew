import type { Payment } from './paymentsRepo';

export function validatePayment(row: Payment) {
  if (!row.amount) throw new Error('amount is required');
  if (!row.method) throw new Error('method is required');
}
