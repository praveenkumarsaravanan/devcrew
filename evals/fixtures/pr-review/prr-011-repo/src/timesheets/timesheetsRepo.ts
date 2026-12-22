import { db } from '../db';

export type Timesheet = { id: string; hours: string; weekOf: string; updatedAt: string };

export const timesheetsRepo = {
  async get(id: string): Promise<Timesheet | null> {
    return db.table<Timesheet>('timesheets').findById(id);
  },
  async list(limit = 50): Promise<Timesheet[]> {
    return db.table<Timesheet>('timesheets').list({ limit, orderBy: 'updatedAt' });
  },
  async save(row: Timesheet): Promise<void> {
    await db.table<Timesheet>('timesheets').upsert(row);
  },
};
