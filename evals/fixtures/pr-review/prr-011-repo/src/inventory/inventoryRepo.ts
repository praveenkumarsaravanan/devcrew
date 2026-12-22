import { db } from '../db';

export type Part = { id: string; sku: string; quantity: string; updatedAt: string };

export const inventoryRepo = {
  async get(id: string): Promise<Part | null> {
    return db.table<Part>('inventory').findById(id);
  },
  async list(limit = 50): Promise<Part[]> {
    return db.table<Part>('inventory').list({ limit, orderBy: 'updatedAt' });
  },
  async save(row: Part): Promise<void> {
    await db.table<Part>('inventory').upsert(row);
  },
};
