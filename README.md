# ☭ communism-slack-bot

A tiny Cloudflare Worker Slack bot that reacts with `:communist:` to any message
containing a collective pronoun: **we, we're, we've, we'll, we'd, us, our, ours,
ourselves, let's**, or the `:communist:` / `:comrade:` emoji itself (any capitalisation). *I*, *me* and *my* are left alone.

## How it works

Slack's Events API POSTs every message to the Worker. The Worker verifies the
Slack signature, answers the one-time `url_verification` challenge, and for
normal (non-edit) messages, including ones from bots, that match, calls `reactions.add` in the
background via `ctx.waitUntil` so Slack gets its 200 within 3 seconds.

**Per-channel emoji:** if a channel's topic or description (purpose) contains
`:comrade:`, the bot reacts with the custom `:comrade:` emoji instead of
`:communist:`. It looks this up with `conversations.info` (cached in memory for
60 seconds per Worker instance), which needs the **`channels:read`** (public
channels) and **`groups:read`** (private channels) scopes. If the lookup fails —
e.g. those scopes are missing, or it's a DM — it falls back to `:communist:`.

- `src/index.js` – Worker (signature check, event handling, reaction)
- `src/match.js` – the pronoun matcher (ignores `<@mentions>`, links and `:emoji:` codes)
- `test/match.test.js` – matcher tests (`npm test`)

## Setup

1. **Deploy the Worker**
   ```sh
   npm install
   npx wrangler deploy
   ```
   Note the `https://communism-slack-bot.<subdomain>.workers.dev` URL.

2. **Create the Slack app** at <https://api.slack.com/apps> → *Create New App* →
   *From a manifest*, paste `slack-app-manifest.yaml` with the `request_url`
   set to your Worker URL. Install it to the workspace.

3. **Add the secrets** to the Worker:
   ```sh
   npx wrangler secret put SLACK_SIGNING_SECRET   # Basic Information → Signing Secret
   npx wrangler secret put SLACK_BOT_TOKEN        # OAuth & Permissions → Bot User OAuth Token
   ```
   Then in the Slack app's *Event Subscriptions*, re-verify the Request URL.

4. **Add a `:communist:` emoji.** It is not a built-in Slack emoji, so upload a
   custom one with that name (or change `REACTION_EMOJI` in `wrangler.jsonc`).
   For the per-channel variant, a custom `:comrade:` emoji must also exist.

5. **Invite the bot** to channels: `/invite @comrade`.

## Development

```sh
npm test          # matcher tests
npx wrangler dev  # local Worker (put secrets in .dev.vars)
```
