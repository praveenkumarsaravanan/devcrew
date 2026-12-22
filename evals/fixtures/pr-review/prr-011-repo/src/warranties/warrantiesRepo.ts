import { db } from '../db';

export type Warranty = { id: string; partSku: string; expiresOn: string; updatedAt: string };

export const warrantiesRepo = {
  async get(id: string): Promise<Warranty | null> {
    return db.table<Warranty>('warranties').findById(id);
  },
  async list(limit = 50): Promise<Warranty[]> {
    return db.table<Warranty>('warranties').list({ limit, orderBy: 'updatedAt' });
  },
  async save(row: Warranty): Promise<void> {
    await db.table<Warranty>('warranties').upsert(row);
  },
};
