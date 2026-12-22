import { documentsRepo, type Document } from './documentsRepo';
import { validateDocument } from './validate';

export async function updateDocument(id: string, patch: Partial<Document>): Promise<Document> {
  const current = await documentsRepo.get(id);
  if (!current) throw new Error('documents ' + id + ' not found');
  const next = { ...current, ...patch, updatedAt: new Date().toISOString() };
  validateDocument(next);
  await documentsRepo.save(next);
  return next;
}

export async function listDocuments(limit?: number) {
  return documentsRepo.list(limit);
}
