import type { Permit } from './permitsRepo';

export function validatePermit(row: Permit) {
  if (!row.number) throw new Error('number is required');
  if (!row.validUntil) throw new Error('validUntil is required');
}
