#!/usr/bin/env node
// Deploy the Worker with an ALLOWED_CHANNELS whitelist made of:
//   1. every channel the bot is currently a member of (from Slack, if SLACK_BOT_TOKEN is set), plus
//   2. any extra channel IDs in the ALLOWED_CHANNELS environment variable ("*" = all channels).
// Usage: npm run deploy [-- --dry-run] [-- <extra wrangler deploy args>]
// Reads .env if present (SLACK_BOT_TOKEN, ALLOWED_CHANNELS, CLOUDFLARE_ACCOUNT_ID, …).
import { spawnSync } from "node:child_process";
import { parseAllowedChannels } from "../src/channels.js";

const args = process.argv.slice(2);
const dryRun = args.includes("--dry-run");
const wranglerArgs = args.filter((a) => a !== "--dry-run");

async function botChannels(token) {
  const channels = [];
  let cursor = "";
  do {
    const url = new URL("https://slack.com/api/users.conversations");
    url.searchParams.set("types", "public_channel,private_channel");
    url.searchParams.set("exclude_archived", "true");
    url.searchParams.set("limit", "200");
    if (cursor) url.searchParams.set("cursor", cursor);
    const res = await fetch(url, { headers: { authorization: `Bearer ${token}` } });
    if (res.status === 429) {
      await new Promise((r) => setTimeout(r, 1000 * Number(res.headers.get("retry-after") || 1)));
      continue;
    }
    const data = await res.json();
    if (!data.ok) {
      const hint = data.error === "missing_scope" ? ` (needs ${data.needed}; add it in the Slack app and reinstall)` : "";
      throw new Error(`users.conversations failed: ${data.error}${hint}`);
    }
    channels.push(...data.channels);
    cursor = data.response_metadata?.next_cursor || "";
  } while (cursor);
  return channels;
}

const extra = parseAllowedChannels(process.env.ALLOWED_CHANNELS);
const ids = new Set(extra.ids);
ids.delete("*");

if (process.env.SLACK_BOT_TOKEN) {
  const channels = await botChannels(process.env.SLACK_BOT_TOKEN);
  console.log(`Bot is a member of ${channels.length} channel(s):`);
  for (const c of channels) {
    console.log(`  ${c.id}  #${c.name}${c.is_private ? " (private)" : ""}`);
    ids.add(c.id);
  }
} else {
  console.warn("SLACK_BOT_TOKEN not set: skipping the Slack lookup, using only ALLOWED_CHANNELS.");
}

const value = extra.all ? "*" : [...ids].sort().join(",");
if (!value) {
  console.error(
    "Refusing to deploy an empty whitelist (the bot would react nowhere).\n" +
      "Set SLACK_BOT_TOKEN to use the bot's current channels, and/or ALLOWED_CHANNELS=C123,C456 (or \"*\").",
  );
  process.exit(1);
}
console.log(`ALLOWED_CHANNELS = ${extra.all ? "* (all channels)" : `${ids.size} channel(s)`}`);

if (dryRun) {
  console.log(`Dry run: would set ALLOWED_CHANNELS=${value}`);
  process.exit(0);
}

const result = spawnSync("npx", ["wrangler", "deploy", "--var", `ALLOWED_CHANNELS:${value}`, ...wranglerArgs], {
  stdio: "inherit",
});
process.exit(result.status ?? 1);
