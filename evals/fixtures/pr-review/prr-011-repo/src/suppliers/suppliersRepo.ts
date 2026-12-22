import { db } from '../db';

export type Supplier = { id: string; name: string; leadDays: string; updatedAt: string };

export const suppliersRepo = {
  async get(id: string): Promise<Supplier | null> {
    return db.table<Supplier>('suppliers').findById(id);
  },
  async list(limit = 50): Promise<Supplier[]> {
    return db.table<Supplier>('suppliers').list({ limit, orderBy: 'updatedAt' });
  },
  async save(row: Supplier): Promise<void> {
    await db.table<Supplier>('suppliers').upsert(row);
  },
};
