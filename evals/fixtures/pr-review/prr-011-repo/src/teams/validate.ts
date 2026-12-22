import type { Team } from './teamsRepo';

export function validateTeam(row: Team) {
  if (!row.label) throw new Error('label is required');
  if (!row.leadId) throw new Error('leadId is required');
}
