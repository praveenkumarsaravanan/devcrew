import { db } from '../db';

export type QuoteRequest = { id: string; siteId: string; notes: string; updatedAt: string };

export const quotesRepo = {
  async get(id: string): Promise<QuoteRequest | null> {
    return db.table<QuoteRequest>('quotes').findById(id);
  },
  async list(limit = 50): Promise<QuoteRequest[]> {
    return db.table<QuoteRequest>('quotes').list({ limit, orderBy: 'updatedAt' });
  },
  async save(row: QuoteRequest): Promise<void> {
    await db.table<QuoteRequest>('quotes').upsert(row);
  },
};
