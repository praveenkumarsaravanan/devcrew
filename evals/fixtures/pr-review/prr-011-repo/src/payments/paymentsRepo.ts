import { db } from '../db';

export type Payment = { id: string; amount: string; method: string; updatedAt: string };

export const paymentsRepo = {
  async get(id: string): Promise<Payment | null> {
    return db.table<Payment>('payments').findById(id);
  },
  async list(limit = 50): Promise<Payment[]> {
    return db.table<Payment>('payments').list({ limit, orderBy: 'updatedAt' });
  },
  async save(row: Payment): Promise<void> {
    await db.table<Payment>('payments').upsert(row);
  },
};
