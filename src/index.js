import { isCollective } from "./match.js";
import { isChannelAllowed, parseAllowedChannels } from "./channels.js";

const encoder = new TextEncoder();

async function verifySlackSignature(request, body, secret) {
  const timestamp = request.headers.get("x-slack-request-timestamp");
  const signature = request.headers.get("x-slack-signature");
  if (!timestamp || !signature || !secret) return false;
  // Reject requests older than 5 minutes (replay protection).
  if (Math.abs(Date.now() / 1000 - Number(timestamp)) > 60 * 5) return false;

  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const mac = await crypto.subtle.sign("HMAC", key, encoder.encode(`v0:${timestamp}:${body}`));
  const expected = "v0=" + [...new Uint8Array(mac)].map((b) => b.toString(16).padStart(2, "0")).join("");

  // Constant-time comparison.
  const a = encoder.encode(expected);
  const b = encoder.encode(signature);
  if (a.length !== b.length) return false;
  return crypto.subtle.timingSafeEqual(a, b);
}

// Channels whose topic or purpose contains :comrade: get the :comrade: reaction instead.
const COMRADE_MARKER = /:comrade:/i;
const CHANNEL_CACHE_TTL_MS = 60 * 1000;
const channelCache = new Map(); // channel id -> { comrade: boolean, expires: number } (per isolate)

async function isComradeChannel(env, channel) {
  const cached = channelCache.get(channel);
  if (cached && cached.expires > Date.now()) return cached.comrade;

  let comrade = false;
  try {
    const res = await fetch(`https://slack.com/api/conversations.info?channel=${encodeURIComponent(channel)}`, {
      headers: { authorization: `Bearer ${env.SLACK_BOT_TOKEN}` },
    });
    const data = await res.json();
    if (data.ok) {
      const { topic, purpose } = data.channel || {};
      comrade = COMRADE_MARKER.test(`${topic?.value || ""}\n${purpose?.value || ""}`);
    } else {
      // e.g. missing_scope (needs channels:read / groups:read); fall back to the default emoji.
      console.error("conversations.info failed", data.error);
    }
  } catch (err) {
    console.error("conversations.info error", err);
  }

  channelCache.set(channel, { comrade, expires: Date.now() + CHANNEL_CACHE_TTL_MS });
  return comrade;
}

async function addReaction(env, channel, timestamp) {
  const name = (await isComradeChannel(env, channel)) ? "comrade" : env.REACTION_EMOJI || "communist";
  const res = await fetch("https://slack.com/api/reactions.add", {
    method: "POST",
    headers: {
      authorization: `Bearer ${env.SLACK_BOT_TOKEN}`,
      "content-type": "application/json; charset=utf-8",
    },
    body: JSON.stringify({ channel, timestamp, name }),
  });
  const data = await res.json().catch(() => ({}));
  if (!data.ok && data.error !== "already_reacted") {
    console.error("reactions.add failed", data.error);
  }
}

export default {
  async fetch(request, env, ctx) {
    if (request.method === "GET") {
      return new Response("☭ Communism Slack bot is running. Our worker, comrade.\n");
    }
    if (request.method !== "POST") {
      return new Response("Method not allowed", { status: 405 });
    }

    const body = await request.text();
    if (!(await verifySlackSignature(request, body, env.SLACK_SIGNING_SECRET))) {
      return new Response("Invalid signature", { status: 401 });
    }

    let payload;
    try {
      payload = JSON.parse(body);
    } catch {
      return new Response("Bad request", { status: 400 });
    }

    if (payload.type === "url_verification") {
      return new Response(payload.challenge, { headers: { "content-type": "text/plain" } });
    }

    if (payload.type === "event_callback") {
      const event = payload.event || {};
      const isPlainMessage =
        event.type === "message" &&
        (!event.subtype || ["thread_broadcast", "file_share", "bot_message"].includes(event.subtype));

      if (
        isPlainMessage &&
        event.channel &&
        event.ts &&
        isChannelAllowed(parseAllowedChannels(env.ALLOWED_CHANNELS), event.channel) &&
        isCollective(event.text)
      ) {
        // Ack Slack immediately (it wants a response within 3s); react in the background.
        ctx.waitUntil(addReaction(env, event.channel, event.ts));
      }
    }

    return new Response("", { status: 200 });
  },
};
