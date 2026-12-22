import { db } from '../db';

export type Contract = { id: string; startsOn: string; renewsOn: string; updatedAt: string };

export const contractsRepo = {
  async get(id: string): Promise<Contract | null> {
    return db.table<Contract>('contracts').findById(id);
  },
  async list(limit = 50): Promise<Contract[]> {
    return db.table<Contract>('contracts').list({ limit, orderBy: 'updatedAt' });
  },
  async save(row: Contract): Promise<void> {
    await db.table<Contract>('contracts').upsert(row);
  },
};
