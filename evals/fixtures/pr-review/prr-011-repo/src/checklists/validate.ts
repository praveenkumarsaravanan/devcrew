import type { Checklist } from './checklistsRepo';

export function validateChecklist(row: Checklist) {
  if (!row.title) throw new Error('title is required');
  if (!row.items) throw new Error('items is required');
}
