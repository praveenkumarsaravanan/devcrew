import { db } from '../db';

export type Vehicle = { id: string; plate: string; capacity: string; updatedAt: string };

export const vehiclesRepo = {
  async get(id: string): Promise<Vehicle | null> {
    return db.table<Vehicle>('vehicles').findById(id);
  },
  async list(limit = 50): Promise<Vehicle[]> {
    return db.table<Vehicle>('vehicles').list({ limit, orderBy: 'updatedAt' });
  },
  async save(row: Vehicle): Promise<void> {
    await db.table<Vehicle>('vehicles').upsert(row);
  },
};
