import { incidentsRepo, type Incident } from './incidentsRepo';
import { validateIncident } from './validate';

export async function updateIncident(id: string, patch: Partial<Incident>): Promise<Incident> {
  const current = await incidentsRepo.get(id);
  if (!current) throw new Error('incidents ' + id + ' not found');
  const next = { ...current, ...patch, updatedAt: new Date().toISOString() };
  validateIncident(next);
  await incidentsRepo.save(next);
  return next;
}

export async function listIncidents(limit?: number) {
  return incidentsRepo.list(limit);
}
