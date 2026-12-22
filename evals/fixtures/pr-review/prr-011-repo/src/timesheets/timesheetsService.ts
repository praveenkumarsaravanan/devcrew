import { timesheetsRepo, type Timesheet } from './timesheetsRepo';
import { validateTimesheet } from './validate';

export async function updateTimesheet(id: string, patch: Partial<Timesheet>): Promise<Timesheet> {
  const current = await timesheetsRepo.get(id);
  if (!current) throw new Error('timesheets ' + id + ' not found');
  const next = { ...current, ...patch, updatedAt: new Date().toISOString() };
  validateTimesheet(next);
  await timesheetsRepo.save(next);
  return next;
}

export async function listTimesheets(limit?: number) {
  return timesheetsRepo.list(limit);
}
