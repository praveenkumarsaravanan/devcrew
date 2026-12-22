import { equipmentRepo, type Tool } from './equipmentRepo';
import { validateTool } from './validate';

export async function updateTool(id: string, patch: Partial<Tool>): Promise<Tool> {
  const current = await equipmentRepo.get(id);
  if (!current) throw new Error('equipment ' + id + ' not found');
  const next = { ...current, ...patch, updatedAt: new Date().toISOString() };
  validateTool(next);
  await equipmentRepo.save(next);
  return next;
}

export async function listTools(limit?: number) {
  return equipmentRepo.list(limit);
}
