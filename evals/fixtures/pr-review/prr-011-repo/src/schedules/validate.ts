import type { Slot } from './schedulesRepo';

export function validateSlot(row: Slot) {
  if (!row.startsAt) throw new Error('startsAt is required');
  if (!row.endsAt) throw new Error('endsAt is required');
}
