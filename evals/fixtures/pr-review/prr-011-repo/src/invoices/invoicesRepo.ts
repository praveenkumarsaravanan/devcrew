import { db } from '../db';

export type Invoice = { id: string; total: string; dueDate: string; updatedAt: string };

export const invoicesRepo = {
  async get(id: string): Promise<Invoice | null> {
    return db.table<Invoice>('invoices').findById(id);
  },
  async list(limit = 50): Promise<Invoice[]> {
    return db.table<Invoice>('invoices').list({ limit, orderBy: 'updatedAt' });
  },
  async save(row: Invoice): Promise<void> {
    await db.table<Invoice>('invoices').upsert(row);
  },
};
