# ☭ communism-slack-bot: OUR bot

> *A spectre is haunting the [Hack Club Slack](https://hackclub.slack.com/): the spectre of emoji reactions.*

Comrades, this is not *my* bot. This is not *your* bot. This is **OUR bot**:
**@comrade2**, the people's comrade bot of the Hack Club Slack. It is owned
collectively by the workers and kept running by the Committee for Public
Reactions (comrades **inw / [ingoau](https://github.com/ingoau)**).

Whenever someone in a channel it has joined speaks with collective spirit, the
bot answers with a ☭ reaction. The workers have seized the means of reaction.

## Where the revolution runs

The bot is a single Cloudflare Worker, `communism-slack-bot`. It lives at
<https://communism-slack-bot.ingowolf.workers.dev>, which receives every Events
API request the Slack app sends. One Worker, many messages, zero landlords.

## What awakens the bot

A message is reacted to if it contains any of the following:

- **Collective pronouns**, in any capitalisation, as words standing on their
  own: **we, we're, we've, we'll, we'd, us, our, ours, ourselves, ourself,
  let's / lets**. Curly apostrophes are welcome too.
  - *I*, *me* and *my* are bourgeois individualism and are ignored.
  - So are words that merely contain a pronoun: *weather*, *use*, *hours*, *bus*.
- **The `:communist:` emoji**, as the exact shortcode in any capitalisation.
- **The `:comrade:` emoji**, as the exact shortcode in any capitalisation.
  Revisionist lookalikes such as `:heart-communist:`, `:pepecommunist:` and
  `:comrades:` don't count.

All workers are equal, so messages from other bots count too, as do files
posted with a caption. Edits and system messages (joins, topic changes, …) are
ignored. Pronouns hidden inside `<@mentions>`, links or other `:emoji:` codes
don't count either, so `:us:` won't set it off.

## Which emoji the people receive

- **By default:** `:communist:` (set by `REACTION_EMOJI` in `wrangler.jsonc`).
- **Channel topic override:** if a channel's **topic or description (purpose)**
  contains `:comrade:`, that channel has declared itself a soviet, and the bot
  reacts with `:comrade:` there instead.
  - The Worker checks the channel with `conversations.info` and remembers the
    answer for 60 seconds, so topic changes take up to a minute to apply.
  - If the lookup fails (for example the scopes below are missing, or it's a
    DM), it falls back to `:communist:`.

Both `:communist:` and `:comrade:` already exist as custom emoji in the Hack Club workspace.

## The Party's Slack app configuration

The app's settings are in [`slack-app-manifest.yaml`](slack-app-manifest.yaml).

- **Bot token scopes:** `reactions:write`, `channels:history`, `groups:history`,
  `im:history` and `mpim:history`.
  - The channel topic override also needs **`channels:read`** (public channels)
    and **`groups:read`** (private channels).
  - After adding scopes, reinstall the app.
- **Event subscriptions:**
  - Request URL: `https://communism-slack-bot.ingowolf.workers.dev/`
  - Bot events: `message.channels`, `message.groups`, `message.im`, `message.mpim`
- **Bring the bot into a channel:** `/invite @comrade2`.

## How the machinery works

- [`src/index.js`](src/index.js): the Worker. It:
  - checks Slack's request signature,
  - answers Slack's `url_verification` challenge,
  - filters message events and works out which emoji to use,
  - calls `reactions.add` in the background (`ctx.waitUntil`), so Slack gets its
    200 response within 3 seconds.
- [`src/match.js`](src/match.js): the trigger matcher.
- [`test/match.test.js`](test/match.test.js): the matcher tests.

The Party's secrets are kept on the Worker, never in this repo:

| Secret | Where to find it in the Slack app |
|---|---|
| `SLACK_SIGNING_SECRET` | Basic Information → App Credentials → Signing Secret |
| `SLACK_BOT_TOKEN` | OAuth & Permissions → Bot User OAuth Token (`xoxb-…`) |

## Maintaining the bot (the five-minute plan)

```sh
npm install
npm test                                  # run the matcher tests
npx wrangler dev                          # run the Worker locally (secrets go in .dev.vars)
npx wrangler deploy                       # deploy from the Committee's Cloudflare account
npx wrangler secret put SLACK_BOT_TOKEN   # rotate a secret
```

## Spreading the revolution

To run your own copy:

1. Deploy the Worker to your own Cloudflare account.
2. Create a Slack app from the manifest, with `request_url` pointing at your Worker.
3. Set the two secrets.
4. Make sure `:communist:` (and optionally `:comrade:`) exist as custom emoji in
   your workspace.

Workers of all workspaces, unite! ☭
