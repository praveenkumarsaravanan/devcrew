import { checklistsRepo, type Checklist } from './checklistsRepo';
import { validateChecklist } from './validate';

export async function updateChecklist(id: string, patch: Partial<Checklist>): Promise<Checklist> {
  const current = await checklistsRepo.get(id);
  if (!current) throw new Error('checklists ' + id + ' not found');
  const next = { ...current, ...patch, updatedAt: new Date().toISOString() };
  validateChecklist(next);
  await checklistsRepo.save(next);
  return next;
}

export async function listChecklists(limit?: number) {
  return checklistsRepo.list(limit);
}
