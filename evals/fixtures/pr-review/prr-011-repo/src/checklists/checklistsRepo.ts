import { db } from '../db';

export type Checklist = { id: string; title: string; items: string; updatedAt: string };

export const checklistsRepo = {
  async get(id: string): Promise<Checklist | null> {
    return db.table<Checklist>('checklists').findById(id);
  },
  async list(limit = 50): Promise<Checklist[]> {
    return db.table<Checklist>('checklists').list({ limit, orderBy: 'updatedAt' });
  },
  async save(row: Checklist): Promise<void> {
    await db.table<Checklist>('checklists').upsert(row);
  },
};
