import type { QuoteRequest } from './quotesRepo';

export function validateQuoteRequest(row: QuoteRequest) {
  if (!row.siteId) throw new Error('siteId is required');
  if (!row.notes) throw new Error('notes is required');
}
