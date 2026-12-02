# ☭ communism-slack-bot

This is the **comrade bot** in the [Hack Club Slack](https://hackclub.slack.com/)
(bot user **@comrade2**). It's run by **inw / [ingoau](https://github.com/ingoau)**.
Whenever someone talks like a collective, it adds a ☭ reaction to their message.

It runs as a single Cloudflare Worker, `communism-slack-bot`, at
<https://communism-slack-bot.ingowolf.workers.dev>, which receives the Slack
app's Events API requests.

## What triggers it

The bot reacts to any message in a channel it has been invited to if the
message contains:

- **Collective pronouns** (any capitalisation; the word must stand on its own):
  **we, we're, we've, we'll, we'd, us, our, ours, ourselves, ourself, let's / lets**.
  Curly apostrophes count. *I*, *me* and *my* are left alone, as are words that
  only contain them (*weather*, *use*, *hours*, *bus*).
- **The `:communist:` emoji**, written as the exact shortcode in any capitalisation.
- **The `:comrade:` emoji**, written as the exact shortcode in any capitalisation.
  Lookalikes such as `:heart-communist:`, `:pepecommunist:` and `:comrades:` don't count.

It also reacts to messages from other bots and to files posted with a caption.
It ignores edits and system messages (joins, topic changes, …). Pronouns inside
`<@mentions>`, links and other `:emoji:` codes don't count (so `:us:` won't
trigger it).

## Which emoji it reacts with

- **Normally:** `:communist:` (set by `REACTION_EMOJI` in `wrangler.jsonc`).
- **Channel topic override:** if a channel's **topic or description (purpose)**
  contains `:comrade:`, the bot reacts with `:comrade:` in that channel instead.
  The Worker looks this up with `conversations.info` and remembers the answer
  for 60 seconds, so topic changes can take up to a minute to apply. If the
  lookup fails (for example the scopes below are missing, or it's a DM), it
  falls back to `:communist:`.

Both `:communist:` and `:comrade:` are existing custom emoji in the Hack Club workspace.

## Slack app configuration

The app's settings are in [`slack-app-manifest.yaml`](slack-app-manifest.yaml).

- **Bot token scopes:** `reactions:write`, `channels:history`, `groups:history`,
  `im:history`, `mpim:history`, plus **`channels:read`** and **`groups:read`**
  for the channel topic override (public and private channels). After adding
  scopes, reinstall the app.
- **Event subscriptions:** Request URL `https://communism-slack-bot.ingowolf.workers.dev/`,
  bot events `message.channels`, `message.groups`, `message.im`, `message.mpim`.
- **Add it to a channel:** `/invite @comrade2`.

## How it works

- [`src/index.js`](src/index.js): the Worker. It verifies the Slack request
  signature, answers Slack's `url_verification` challenge, filters message events,
  works out which emoji to use, and calls `reactions.add` in the background
  (`ctx.waitUntil`) so Slack gets its 200 response within 3 seconds.
- [`src/match.js`](src/match.js): the trigger matcher.
- [`test/match.test.js`](test/match.test.js): matcher tests.

Secrets are stored on the Worker, not in this repo:

| Secret | From the Slack app |
|---|---|
| `SLACK_SIGNING_SECRET` | Basic Information → App Credentials → Signing Secret |
| `SLACK_BOT_TOKEN` | OAuth & Permissions → Bot User OAuth Token (`xoxb-…`) |

## Maintaining it

```sh
npm install
npm test                              # matcher tests
npx wrangler dev                      # local Worker (secrets in .dev.vars)
npx wrangler deploy                   # deploy (from the maintainer's Cloudflare account)
npx wrangler secret put SLACK_BOT_TOKEN   # rotate a secret
```

To run your own copy elsewhere: deploy the Worker to your own Cloudflare account,
create a Slack app from the manifest with `request_url` pointing at your Worker,
set the two secrets, and make sure `:communist:` (and optionally `:comrade:`)
exist as custom emoji in your workspace.
