import type { Invoice } from './invoicesRepo';

export function validateInvoice(row: Invoice) {
  if (!row.total) throw new Error('total is required');
  if (!row.dueDate) throw new Error('dueDate is required');
}
