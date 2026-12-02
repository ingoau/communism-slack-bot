// Words that betray a collective spirit, comrade.
const COLLECTIVE =
  /(?<![\p{L}\p{N}_'’])(?:we|we['’](?:re|ve|ll|d)|weve|us|our|ours|ourselves|ourself|let['’]?s)(?![\p{L}\p{N}_'’])/iu;

// The :communist: or :comrade: emoji itself (exact shortcode, so :heart-communist: doesn't count).
const COMMUNIST_EMOJI = /:(?:communist|comrade):/i;

/** Returns true if the text contains a collective pronoun (we/our/us/etc.) or the :communist:/:comrade: emoji. */
export function isCollective(text) {
  if (typeof text !== "string" || text.length === 0) return false;
  // Strip Slack mentions/links so <@U123US> doesn't count.
  const noLinks = text.replace(/<[^>]*>/g, " ");
  if (COMMUNIST_EMOJI.test(noLinks)) return true;
  // Strip emoji codes so :us: doesn't count as "us".
  return COLLECTIVE.test(noLinks.replace(/:[a-z0-9_+-]+:/gi, " "));
}
