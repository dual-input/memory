---
title: How is the submission bot built?
about: [profiles/submission-bot]
date: 2026-12-16
code: [src/bot/src/index.ts, src/bot/src/discord.ts, src/bot/src/interactions.ts, src/bot/src/rest.ts, src/bot/src/pages.ts, src/bot/wrangler.jsonc, src/bot/migrations, src/bot/pages, tools/bot.ts, tools/lib/bot-pages.ts]
---

As one small program on Cloudflare, which runs only when something calls it: VS Code, a browser, Discord, GitHub, or a daily timer. The [submission bot](../../parts/profiles/submission-bot.md) takes each change someone sends to an aircraft profile, the file that tells Dual Input what to sync in one aircraft, through Discord and GitHub to every pilot.

It's a Cloudflare Worker, in `src/bot`, at `bot.dualinput.app`. It has its own database, on Cloudflare's D1, and its own queue for longer work. [Its README](https://github.com/dual-input/dualinput/blob/main/src/bot/README.md) says how to set up everything it depends on outside the repository.

## What calls it

`src/bot/src/index.ts` routes each request by its method and path.

| Who calls | For what | How |
| --- | --- | --- |
| The [profile extension](../../parts/profile-extension.md), in VS Code | The end of linking Discord, and the author's name | `POST /v1/token`, `GET /v1/me` |
| | Which submissions are waiting | `GET /v1/waiting` |
| | Whose changes to a file went live since a version of it | `GET /v1/changes` |
| | Submitting, opening a submission in VS Code, and withdrawing one | `POST /v1/submissions`, `GET /v1/submissions/<id>`, `POST /v1/submissions/<id>/withdraw` |
| A browser | [Linking Discord](how-does-linking-discord-work.md) | `GET /v1/link`, and the requests under it |
| | The page behind a card's "Open in VS Code" | `GET /open/<id>` |
| | [Making a signature](how-does-someone-get-the-signature-they-sign-with.md) | `GET /sign/<key>`, `POST /v1/signature` |
| Discord | A pressed button, a filled-in form, or a command | `POST /discord/interactions` |
| GitHub | [What happens in the profiles' repository](how-does-the-bot-follow-the-profiles-repository.md) | `POST /github/webhooks` |
| The docs site, as it builds | Who submitted each profile, until the published [index](what-does-the-profiles-index-list.md) names who wrote it | `GET /v1/contributors` |
| Cloudflare | The daily check, at 06:00 UTC | A Cron Trigger |
| The bot's own queue | [One step of longer work](how-does-the-bot-work-within-50-calls-a-run.md) | The queue's consumer |

[Our status bot](../decisions/why-do-we-check-our-servers-with-a-bot-of-our-own.md) asks `GET /v1/waiting` too, to see whether the bot is up.

## What it keeps

| Table | Holds |
| --- | --- |
| `accounts` | Each person: an ID of ours, their Discord account, their name and whether they changed it, the signature they made, and whether they're blocked |
| `tokens` | The key each author's VS Code holds, and whose it is |
| `linkings` | Each linking of Discord under way |
| `signings` | Each link to the signature page, and whose signature it changes |
| `posts` | Each profile's or module's post on Discord, its followers' role and who holds it, whether the post ended, and the modules a live profile imports |
| `submissions` | Each submission: its file, submitter, words, state, branch, pull request, and card, and the version it started from |
| `contributions` | Each submission that went live, and whose it was, which decides [who can approve a change](../decisions/who-can-approve-a-change-to-a-profile.md) |

A module is a file several profiles share. For the keys, codes, and links it hands out, the bot keeps only a hash, so the database alone lets nobody in. The database itself refuses a second open submission of a file, so two that arrive at once can't both get in.

## Why it's a Worker of its own

**So the server every pilot's PC talks to holds none of the bot's keys.** The bot can write to our Discord server and to the profiles' repository. The [backend](../../parts/architecture/network/backend.md), which hands out invite codes, needs neither, so each has its own database, keys, and deploy.

**It's the same kind of server as the backend,** for the same reason: it holds no connection open ([why is the backend a Cloudflare Worker on D1?](../decisions/why-is-the-backend-a-cloudflare-worker-on-d1.md)). Discord can deliver every button press and command to a web address, and signs each one. The bot answers 401 to anything whose Ed25519 signature doesn't check out. Discord tests that before it accepts an address, and it accepted ours on 2026-12-06, once the Worker answered its signed ping and refused a bad signature.

**The price is what Discord sends only over an open connection.** The bot never hears of a new message or a reaction as it happens. It gets by without, reading who reacted only when it's about to [ping a profile's followers](how-does-someone-follow-a-profile.md). A feature that had to watch every message would have to run somewhere else, since as far as we know a Worker can't keep such a connection. We haven't tested that.

There's one bot for the whole project. If it ever does more than submissions, the new feature gets its own folder in `src/bot` and its own command group, as submissions have `/profiles`. On the server it stays one member with one set of permissions.

## Why it takes only the builders from discord.js

discord.js is the most used library for Discord bots, and a large team keeps it up. The bot takes its `@discordjs/builders`, which put a message together, and Discord's types from `discord-api-types`. It can't use the main part, the client, which needs a connection to Discord that stays open.

There are frameworks for bots that only answer requests, but they're small projects. So the rest is our own code, and there isn't much of it:

- `discord.ts` checks the signature on what Discord sends.
- `interactions.ts` takes each button, form, and command to its handler. Discord waits 3 seconds for an answer, so anything that calls GitHub or redraws a card runs after it.
- `rest.ts` calls Discord, and waits when Discord says a call came too soon.
- `commands.ts` lists the commands, which `node tools/bot.ts commands` registers.

We picked this without a closer comparison, since the bot is small enough to move to another base later.

## Its pages, and why they're React

The bot serves three pages: linking Discord, opening a submission in VS Code, and making a signature. "Open in VS Code" needs one because [Discord won't link to VS Code](../findings/what-does-discord-let-a-bots-message-do.md) from a bot's message, so the card's button opens our page, which does.

The Worker answers with a few lines of HTML that carry the page's data, such as the Discord username to suggest, and React draws the page in the browser. `tools/lib/bot-pages.ts` bundles all three into one script and one stylesheet, which Cloudflare serves as plain files.

They're React because they're drawn with our [kit](../../parts/efb-app/kit.md), the components [all our screens use](../decisions/why-do-our-screens-draw-with-react-and-a-kit-of-our-own.md). We looked at three other ways:

- **Next.js** draws pages on the server, which pays off on a site with many pages that search engines read. Here the data is already there when the Worker answers. It would add an adapter for Cloudflare and a second build, and pull the bot's requests into its routing.
- **Preact** is smaller, but the kit runs only on React 19, so it would have meant a second renderer under it.
- **Plain HTML** would have meant copying the kit's markup by hand.

What a smaller script would save is under a tenth of a second, on pages an author rarely sees. On 2026-12-07, before the signature page, the script was 208 KB, or 65 KB gzipped, and React was 187 KB of it.

`node tools/dev.ts bot` shows every state of each page, dark and light. We settled them there by eye. One thing we learned: a page that hands over to VS Code shows no icon, since one drew the eye away from the button to press.

## Working on it

- **Its tests never touch the real services.** They run the Worker on your PC with a local database, against stand-ins for Discord and GitHub (`src/bot/test/harness.ts`).
- **There's no second bot to try a change on.** We tried it out in our own Discord server and on the real profiles' repository, since neither had users yet (user, 2026-12-06). Once people use them, trying a change on Discord itself needs a second Discord app and a server of its own, which nobody has set up.
- **It deploys whenever CI passes on `main`** (`.github/workflows/bot.yml`): first the pages, then the database's migrations, then the Worker, so the Worker never meets tables it doesn't know. A run that `main` has moved past deploys nothing.
- **Its paths carry a version,** the `/v1/`, as [the backend's do](../decisions/why-is-the-backend-a-cloudflare-worker-on-d1.md#how-it-deploys). The bot is always `main`'s, while an author's extension can be older, so a request whose body changes needs a new path beside the old one.
- **Its address is written in four places:** `routes` and `BOT_ADDRESS` in `src/bot/wrangler.jsonc`, and `BOT` in both `src/docs-site/lib/paths.ts` and the extension's `src/profiles-folder/bot.ts`. Change them together, then run `node tools/bot.ts chips`, which deploys the bot and writes the address of each picture in its messages into `src/bot/src/chips.ts`.

## History

- 2026-12-16: The bot had two pages and no `signings` table. The third page came with signatures.
