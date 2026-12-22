import { quotesRepo, type QuoteRequest } from './quotesRepo';
import { validateQuoteRequest } from './validate';

export async function updateQuoteRequest(id: string, patch: Partial<QuoteRequest>): Promise<QuoteRequest> {
  const current = await quotesRepo.get(id);
  if (!current) throw new Error('quotes ' + id + ' not found');
  const next = { ...current, ...patch, updatedAt: new Date().toISOString() };
  validateQuoteRequest(next);
  await quotesRepo.save(next);
  return next;
}

export async function listQuoteRequests(limit?: number) {
  return quotesRepo.list(limit);
}
