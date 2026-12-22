import { db } from '../db';

export type Region = { id: string; code: string; timezone: string; updatedAt: string };

export const regionsRepo = {
  async get(id: string): Promise<Region | null> {
    return db.table<Region>('regions').findById(id);
  },
  async list(limit = 50): Promise<Region[]> {
    return db.table<Region>('regions').list({ limit, orderBy: 'updatedAt' });
  },
  async save(row: Region): Promise<void> {
    await db.table<Region>('regions').upsert(row);
  },
};
