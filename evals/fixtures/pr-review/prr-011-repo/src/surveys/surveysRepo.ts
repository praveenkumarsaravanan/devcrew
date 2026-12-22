import { db } from '../db';

export type Survey = { id: string; score: string; comment: string; updatedAt: string };

export const surveysRepo = {
  async get(id: string): Promise<Survey | null> {
    return db.table<Survey>('surveys').findById(id);
  },
  async list(limit = 50): Promise<Survey[]> {
    return db.table<Survey>('surveys').list({ limit, orderBy: 'updatedAt' });
  },
  async save(row: Survey): Promise<void> {
    await db.table<Survey>('surveys').upsert(row);
  },
};
