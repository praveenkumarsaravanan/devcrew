import type { Contract } from './contractsRepo';

export function validateContract(row: Contract) {
  if (!row.startsOn) throw new Error('startsOn is required');
  if (!row.renewsOn) throw new Error('renewsOn is required');
}
