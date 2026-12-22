import { db } from '../db';

export type Slot = { id: string; startsAt: string; endsAt: string; updatedAt: string };

export const schedulesRepo = {
  async get(id: string): Promise<Slot | null> {
    return db.table<Slot>('schedules').findById(id);
  },
  async list(limit = 50): Promise<Slot[]> {
    return db.table<Slot>('schedules').list({ limit, orderBy: 'updatedAt' });
  },
  async save(row: Slot): Promise<void> {
    await db.table<Slot>('schedules').upsert(row);
  },
};
