import { holidaysRepo, type Holiday } from './holidaysRepo';
import { validateHoliday } from './validate';

export async function updateHoliday(id: string, patch: Partial<Holiday>): Promise<Holiday> {
  const current = await holidaysRepo.get(id);
  if (!current) throw new Error('holidays ' + id + ' not found');
  const next = { ...current, ...patch, updatedAt: new Date().toISOString() };
  validateHoliday(next);
  await holidaysRepo.save(next);
  return next;
}

export async function listHolidays(limit?: number) {
  return holidaysRepo.list(limit);
}
