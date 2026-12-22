// Number words in criteria text, shared by the criteria parsers.
const WORDS = {
  two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10,
};

// "three" -> 3, "12" -> 12, anything else -> null.
export function toNumber(word) {
  if (/^\d+$/.test(word)) return Number(word);
  return WORDS[word.toLowerCase()] ?? null;
}
