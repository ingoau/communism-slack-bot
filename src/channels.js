/**
 * Parse the ALLOWED_CHANNELS whitelist: Slack channel IDs separated by commas,
 * spaces or newlines. "*" allows every channel. Empty/unset allows none.
 */
export function parseAllowedChannels(value) {
  const ids = String(value ?? "")
    .split(/[\s,]+/)
    .map((s) => s.trim())
    .filter(Boolean);
  return { all: ids.includes("*"), ids: new Set(ids.map((s) => s.toUpperCase())) };
}

export function isChannelAllowed(allowed, channel) {
  return allowed.all || (typeof channel === "string" && allowed.ids.has(channel.toUpperCase()));
}
