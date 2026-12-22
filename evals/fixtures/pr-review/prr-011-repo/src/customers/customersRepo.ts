import { db } from '../db';

export type Customer = { id: string; name: string; email: string; updatedAt: string };

export const customersRepo = {
  async get(id: string): Promise<Customer | null> {
    return db.table<Customer>('customers').findById(id);
  },
  async list(limit = 50): Promise<Customer[]> {
    return db.table<Customer>('customers').list({ limit, orderBy: 'updatedAt' });
  },
  async save(row: Customer): Promise<void> {
    await db.table<Customer>('customers').upsert(row);
  },
};
