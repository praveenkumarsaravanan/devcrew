import type { Incident } from './incidentsRepo';

export function validateIncident(row: Incident) {
  if (!row.severity) throw new Error('severity is required');
  if (!row.summary) throw new Error('summary is required');
}
