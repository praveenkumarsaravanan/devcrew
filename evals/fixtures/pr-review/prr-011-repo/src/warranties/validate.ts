import type { Warranty } from './warrantiesRepo';

export function validateWarranty(row: Warranty) {
  if (!row.partSku) throw new Error('partSku is required');
  if (!row.expiresOn) throw new Error('expiresOn is required');
}
