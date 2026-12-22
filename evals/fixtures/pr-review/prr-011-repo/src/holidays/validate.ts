import type { Holiday } from './holidaysRepo';

export function validateHoliday(row: Holiday) {
  if (!row.date) throw new Error('date is required');
  if (!row.label) throw new Error('label is required');
}
