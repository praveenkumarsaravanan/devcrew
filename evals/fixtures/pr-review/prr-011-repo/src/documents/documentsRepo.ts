import { db } from '../db';

export type Document = { id: string; title: string; mimeType: string; updatedAt: string };

export const documentsRepo = {
  async get(id: string): Promise<Document | null> {
    return db.table<Document>('documents').findById(id);
  },
  async list(limit = 50): Promise<Document[]> {
    return db.table<Document>('documents').list({ limit, orderBy: 'updatedAt' });
  },
  async save(row: Document): Promise<void> {
    await db.table<Document>('documents').upsert(row);
  },
};
