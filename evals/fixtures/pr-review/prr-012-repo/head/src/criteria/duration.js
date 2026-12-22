import { toNumber } from '../text/numberWords.js';

// "for three months" -> { months: 3 }, "for 6 months" -> { months: 6 }.
export function parseDuration(text) {
  const m = text.match(/\bfor (\w+) months?\b/i);
  if (!m) return null;
  const months = toNumber(m[1]);
  return months === null ? null : { months };
}
