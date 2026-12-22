import { toNumber } from '../text/numberWords.js';

// Reads the group rule from a criteria title, the line that introduces a list
// of criteria, such as "At least two of the following criteria must be met:".
// "at least two" and "3 or more" set how many listed criteria must be met.
const COUNT = /\b(?:at least (\w+)|(\w+) or more)\b/gi;

export function groupRule(title) {
  const text = title.trim();

  // The count is about the patient, and the listed criteria all apply.
  if (/ and the following criteria are met:?$/i.test(text)) {
    return { kind: 'all' };
  }

  const counts = [...text.matchAll(COUNT)]
    .map((m) => toNumber(m[1] ?? m[2]))
    .filter((n) => n !== null);

  // Two counts in one title describe two groups.
  if (counts.length > 1) {
    return { kind: 'manual', note: 'Title has two counts; set the group rules by hand.' };
  }
  if (counts.length === 1) {
    return { kind: 'atLeast', min: counts[0] };
  }
  return { kind: 'all' };
}
