import { teamsRepo, type Team } from './teamsRepo';
import { validateTeam } from './validate';

export async function updateTeam(id: string, patch: Partial<Team>): Promise<Team> {
  const current = await teamsRepo.get(id);
  if (!current) throw new Error('teams ' + id + ' not found');
  const next = { ...current, ...patch, updatedAt: new Date().toISOString() };
  validateTeam(next);
  await teamsRepo.save(next);
  return next;
}

export async function listTeams(limit?: number) {
  return teamsRepo.list(limit);
}
