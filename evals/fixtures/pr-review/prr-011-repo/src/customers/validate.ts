import type { Customer } from './customersRepo';

export function validateCustomer(row: Customer) {
  if (!row.name) throw new Error('name is required');
  if (!row.email) throw new Error('email is required');
}
