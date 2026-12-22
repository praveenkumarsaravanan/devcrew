import type { Part } from './inventoryRepo';

export function validatePart(row: Part) {
  if (!row.sku) throw new Error('sku is required');
  if (!row.quantity) throw new Error('quantity is required');
}
