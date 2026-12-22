import { db } from '../db';

export type Incident = { id: string; severity: string; summary: string; updatedAt: string };

export const incidentsRepo = {
  async get(id: string): Promise<Incident | null> {
    return db.table<Incident>('incidents').findById(id);
  },
  async list(limit = 50): Promise<Incident[]> {
    return db.table<Incident>('incidents').list({ limit, orderBy: 'updatedAt' });
  },
  async save(row: Incident): Promise<void> {
    await db.table<Incident>('incidents').upsert(row);
  },
};
