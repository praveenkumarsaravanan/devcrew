import { db } from '../db';

export type Holiday = { id: string; date: string; label: string; updatedAt: string };

export const holidaysRepo = {
  async get(id: string): Promise<Holiday | null> {
    return db.table<Holiday>('holidays').findById(id);
  },
  async list(limit = 50): Promise<Holiday[]> {
    return db.table<Holiday>('holidays').list({ limit, orderBy: 'updatedAt' });
  },
  async save(row: Holiday): Promise<void> {
    await db.table<Holiday>('holidays').upsert(row);
  },
};
