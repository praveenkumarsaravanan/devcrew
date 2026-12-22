import { db } from '../db';

export type Permit = { id: string; number: string; validUntil: string; updatedAt: string };

export const permitsRepo = {
  async get(id: string): Promise<Permit | null> {
    return db.table<Permit>('permits').findById(id);
  },
  async list(limit = 50): Promise<Permit[]> {
    return db.table<Permit>('permits').list({ limit, orderBy: 'updatedAt' });
  },
  async save(row: Permit): Promise<void> {
    await db.table<Permit>('permits').upsert(row);
  },
};
