import { schedulesRepo, type Slot } from './schedulesRepo';
import { validateSlot } from './validate';

export async function updateSlot(id: string, patch: Partial<Slot>): Promise<Slot> {
  const current = await schedulesRepo.get(id);
  if (!current) throw new Error('schedules ' + id + ' not found');
  const next = { ...current, ...patch, updatedAt: new Date().toISOString() };
  validateSlot(next);
  await schedulesRepo.save(next);
  return next;
}

export async function listSlots(limit?: number) {
  return schedulesRepo.list(limit);
}
