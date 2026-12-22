import type { Document } from './documentsRepo';

export function validateDocument(row: Document) {
  if (!row.title) throw new Error('title is required');
  if (!row.mimeType) throw new Error('mimeType is required');
}
