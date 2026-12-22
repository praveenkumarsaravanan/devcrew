import { db } from '../db';

// Hours per performer for yesterday, from the assignments table.
export async function dailySummary(day: string) {
  const rows = await db.assignments.closedOn(day);
  const byPerformer = new Map<string, number>();
  for (const row of rows) {
    byPerformer.set(row.performerId, (byPerformer.get(row.performerId) ?? 0) + row.hours);
  }
  return [...byPerformer].map(([performerId, hours]) => ({ performerId, hours }));
}
