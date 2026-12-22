import type { Tool } from './equipmentRepo';

export function validateTool(row: Tool) {
  if (!row.serial) throw new Error('serial is required');
  if (!row.condition) throw new Error('condition is required');
}
