// Reads the group rule from a criteria title, the line that introduces a list
// of criteria, such as "All of the following criteria must be met:".
// Every listed criterion must be met. A title with a count is not read yet:
// it becomes a manual rule, and an editor sets the rule by hand.
const HAS_COUNT = /\b(at least \w+|\w+ or more)\b/i;

export function groupRule(title) {
  if (HAS_COUNT.test(title)) {
    return { kind: 'manual', note: 'Title has a count; set the group rule by hand.' };
  }
  return { kind: 'all' };
}
