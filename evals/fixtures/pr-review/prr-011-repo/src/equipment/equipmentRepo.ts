import { db } from '../db';

export type Tool = { id: string; serial: string; condition: string; updatedAt: string };

export const equipmentRepo = {
  async get(id: string): Promise<Tool | null> {
    return db.table<Tool>('equipment').findById(id);
  },
  async list(limit = 50): Promise<Tool[]> {
    return db.table<Tool>('equipment').list({ limit, orderBy: 'updatedAt' });
  },
  async save(row: Tool): Promise<void> {
    await db.table<Tool>('equipment').upsert(row);
  },
};
