<p align="center"><img src="assets/communist.gif" alt=":communist:" width="128" height="128"></p>

# ☭ communism-slack-bot: OUR bot

Comrades, this is not *my* bot or *your* bot. It is **OUR bot**: **@comrade2**,
the people's bot of the [Hack Club Slack](https://hackclub.slack.com/). It is
owned collectively by the workers and kept running by comrades
**inw / [ingoau](https://github.com/ingoau)**. Speak with collective spirit and it
adds a ☭ reaction to your message. The workers have seized the means of reaction.

**Where it runs:** a single Cloudflare Worker, `communism-slack-bot`, at
<https://communism-slack-bot.ingowolf.workers.dev>. One Worker, zero landlords.

## What awakens it

It reacts to messages in channels it has joined that contain any of these:

- **Collective pronouns**, in any capitalisation, as words on their own:
  **we, we're, we've, we'll, we'd, us, our, ours, ourselves, ourself, let's / lets**.
  *I / me / my* are bourgeois individualism and are ignored, as are words like
  *weather* or *bus* that merely contain a pronoun.
- **The `:communist:` or `:comrade:` emoji**, as the exact shortcode in any
  capitalisation. Revisionist lookalikes such as `:pepecommunist:` don't count.

All workers are equal, so bot messages count too. Edits, system messages, and
pronouns inside mentions, links or other emoji codes (such as `:us:`) don't count.

**Which emoji you get:** `:communist:`, unless the channel's **topic or
description** contains `:comrade:`. Such a channel is a soviet, so it gets
`:comrade:` instead. The bot checks the topic with `conversations.info` and
remembers the answer for 60 seconds. If the check fails, it falls back to
`:communist:`.

## The Party's Slack app

- **Settings:** in [`slack-app-manifest.yaml`](slack-app-manifest.yaml).
- **Bot token scopes:** `reactions:write`, `channels:history`, `groups:history`,
  `im:history`, `mpim:history`, plus `channels:read` and `groups:read` for the
  topic check.
- **Events:** `message.channels`, `message.groups`, `message.im`, `message.mpim`,
  sent to the Worker URL.
- **Secrets:** `SLACK_SIGNING_SECRET` and `SLACK_BOT_TOKEN` are stored on the
  Worker, never in this repo.
- **Bring it into a channel:** `/invite @comrade2`.

## Maintaining the bot

```sh
npm install && npm test   # run the matcher tests (src/match.js)
npx wrangler deploy       # deploy the Worker (src/index.js)
```

Workers of all workspaces, unite! ☭
