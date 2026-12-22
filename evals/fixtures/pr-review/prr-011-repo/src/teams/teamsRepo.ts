import { db } from '../db';

export type Team = { id: string; label: string; leadId: string; updatedAt: string };

export const teamsRepo = {
  async get(id: string): Promise<Team | null> {
    return db.table<Team>('teams').findById(id);
  },
  async list(limit = 50): Promise<Team[]> {
    return db.table<Team>('teams').list({ limit, orderBy: 'updatedAt' });
  },
  async save(row: Team): Promise<void> {
    await db.table<Team>('teams').upsert(row);
  },
};
