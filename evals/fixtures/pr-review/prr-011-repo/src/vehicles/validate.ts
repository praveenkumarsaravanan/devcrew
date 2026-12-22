import type { Vehicle } from './vehiclesRepo';

export function validateVehicle(row: Vehicle) {
  if (!row.plate) throw new Error('plate is required');
  if (!row.capacity) throw new Error('capacity is required');
}
