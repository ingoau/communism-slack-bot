<p align="center"><img src="assets/communist.gif" alt=":communist:" width="128" height="128"></p>

# ☭ communism-slack-bot: OUR bot

Comrades, this is not *my* bot or *your* bot. It is **OUR bot**,
the people's bot of the [Hack Club Slack](https://hackclub.slack.com/). It is
owned collectively by the workers and kept running by comrades
**inw / [ingoau](https://github.com/ingoau)**. Speak with collective spirit and it
adds a ☭ reaction to your message. The workers have seized the means of reaction.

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
description** contains `:comrade:`. It will get `:comrade:` instead.
The bot checks the topic with `conversations.info` and remembers the
answer for 60 seconds. If the check fails, it falls back to `:communist:`.

## Where it is allowed to agitate

The revolution only reaches channels on the **`ALLOWED_CHANNELS`** whitelist:
Slack channel IDs separated by commas, or `*` for every channel. Anywhere else
(including DMs) the bot stays silent. An empty whitelist means it reacts nowhere.

`npm run deploy` builds the whitelist from two sources:

- every channel the bot is currently a member of, looked up with
  `users.conversations` if `SLACK_BOT_TOKEN` is set (this needs `channels:read`
  and `groups:read`);
- any extra IDs in the `ALLOWED_CHANNELS` environment variable.

Both can go in an untracked `.env` file. Channel IDs are never committed. The
deploy refuses to run with an empty list, and a plain `wrangler deploy` keeps
the whitelist that is already deployed. If the bot joins a new channel, redeploy
to add it.

## Maintaining the bot

```sh
npm install && npm test        # run the tests (src/match.js, src/channels.js)
npm run deploy                 # deploy with the whitelist (scripts/deploy.mjs)
npm run deploy -- --dry-run    # show the whitelist without deploying
```

Workers of all workspaces, unite! ☭
