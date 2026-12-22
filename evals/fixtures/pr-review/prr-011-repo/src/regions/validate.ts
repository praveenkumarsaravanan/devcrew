import type { Region } from './regionsRepo';

export function validateRegion(row: Region) {
  if (!row.code) throw new Error('code is required');
  if (!row.timezone) throw new Error('timezone is required');
}
