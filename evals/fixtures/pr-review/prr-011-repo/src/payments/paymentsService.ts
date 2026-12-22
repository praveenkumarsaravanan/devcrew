import { paymentsRepo, type Payment } from './paymentsRepo';
import { validatePayment } from './validate';

export async function updatePayment(id: string, patch: Partial<Payment>): Promise<Payment> {
  const current = await paymentsRepo.get(id);
  if (!current) throw new Error('payments ' + id + ' not found');
  const next = { ...current, ...patch, updatedAt: new Date().toISOString() };
  validatePayment(next);
  await paymentsRepo.save(next);
  return next;
}

export async function listPayments(limit?: number) {
  return paymentsRepo.list(limit);
}
