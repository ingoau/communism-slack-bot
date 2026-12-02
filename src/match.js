// Words that betray a collective spirit, comrade.
const COLLECTIVE =
  /(?<![\p{L}\p{N}_'’])(?:we|we['’](?:re|ve|ll|d)|weve|us|our|ours|ourselves|ourself|let['’]?s)(?![\p{L}\p{N}_'’])/iu;

/** Returns true if the text contains a collective pronoun (we/our/us/etc.). */
export function isCollective(text) {
  if (typeof text !== "string" || text.length === 0) return false;
  // Strip Slack mentions/links/emoji codes so <@U123US> or :us: don't count.
  const cleaned = text.replace(/<[^>]*>/g, " ").replace(/:[a-z0-9_+-]+:/gi, " ");
  return COLLECTIVE.test(cleaned);
}
