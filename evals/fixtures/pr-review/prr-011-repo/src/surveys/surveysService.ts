import { surveysRepo, type Survey } from './surveysRepo';
import { validateSurvey } from './validate';

export async function updateSurvey(id: string, patch: Partial<Survey>): Promise<Survey> {
  const current = await surveysRepo.get(id);
  if (!current) throw new Error('surveys ' + id + ' not found');
  const next = { ...current, ...patch, updatedAt: new Date().toISOString() };
  validateSurvey(next);
  await surveysRepo.save(next);
  return next;
}

export async function listSurveys(limit?: number) {
  return surveysRepo.list(limit);
}
