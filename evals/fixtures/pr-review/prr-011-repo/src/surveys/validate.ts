import type { Survey } from './surveysRepo';

export function validateSurvey(row: Survey) {
  if (!row.score) throw new Error('score is required');
  if (!row.comment) throw new Error('comment is required');
}
