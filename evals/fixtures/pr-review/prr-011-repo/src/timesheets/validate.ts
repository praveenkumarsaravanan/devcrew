import type { Timesheet } from './timesheetsRepo';

export function validateTimesheet(row: Timesheet) {
  if (!row.hours) throw new Error('hours is required');
  if (!row.weekOf) throw new Error('weekOf is required');
}
