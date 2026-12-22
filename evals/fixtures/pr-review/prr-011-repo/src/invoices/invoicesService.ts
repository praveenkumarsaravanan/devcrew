import { invoicesRepo, type Invoice } from './invoicesRepo';
import { validateInvoice } from './validate';

export async function updateInvoice(id: string, patch: Partial<Invoice>): Promise<Invoice> {
  const current = await invoicesRepo.get(id);
  if (!current) throw new Error('invoices ' + id + ' not found');
  const next = { ...current, ...patch, updatedAt: new Date().toISOString() };
  validateInvoice(next);
  await invoicesRepo.save(next);
  return next;
}

export async function listInvoices(limit?: number) {
  return invoicesRepo.list(limit);
}
