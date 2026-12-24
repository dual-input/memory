---
title: Why do we check our servers with a bot of our own?
about: [architecture/network]
date: 2026-12-17
rests_on: []
---

Because it's free, it can message us the moment something breaks, and it can keep one message on Dual Input's Discord up to date rather than post news there. A bot of ours on Cloudflare Workers checks each of our services every 3 minutes. It shows what works in one message on the Discord server and on a web page at `status.dualinput.app`, and sends the person who runs the project a direct message on Discord when something breaks. The price is one blind spot: the bot runs on Cloudflare, so while Cloudflare itself is down, it says nothing.

It's a program of its own, in the public repository `dual-input/status-bot`, under the MIT license. We decided this on 2026-12-17.

## What it watches for

Dual Input was about to go to its first users, the authors who write profiles, Dual Input's descriptions of how to sync each aircraft. Until then, nobody outside could see whether a service of ours was down, and we heard of a failure only by running into it. The only check of any of them was the core's own, for its own pilot ([what the network shows the pilot](../how-it-works/what-does-the-network-show-the-pilot.md)).

What a pilot or an author loses while each one is down:

| Service | Runs on | What stops |
| --- | --- | --- |
| The backend | Cloudflare | Nobody can host or join. Sessions under way go on ([why](why-does-no-running-session-wait-on-the-backend.md)) |
| The relay | DigitalOcean | Nobody can join, since a joining core dials its crew through the relays, and crews connected through it are cut off |
| The profiles' site | GitHub Pages | No new or changed profile reaches anyone, and each core uses the profiles it has |
| Dual Input's releases | GitHub | Nobody can install or update Dual Input |
| The docs | Cloudflare | Nobody can read them |
| [The submission bot](../../parts/profiles/submission-bot.md) | Cloudflare | Nobody can submit a profile or approve one |

We set three limits: it has to be free, since Dual Input is a hobby project; it has to reach us when something breaks; and on Discord it shows the status and never posts news of it.

## What it was chosen over

- **A hosted status service on its free plan,** such as Better Stack, Instatus, HetrixTools, or UptimeRobot. It would notice Cloudflare being down, which our bot can't, and comes with a web page. But a bot of ours would still have to copy its findings into a Discord message of our own.
- **A checker on a server of ours,** such as Gatus. It costs about what the relay's server does, $4 a month, and it's one more server to keep running.
- **GitHub Actions on a schedule.** It's free, but it starts too rarely: the hourly job in `dual-input/profiles` started 20 times in its first 11 days, of about 255 runs due (read from GitHub's list of its runs, 2026-12-17).

## Why saying nothing while Cloudflare is down is fine

Cloudflare is rarely down, and while it is, there's nothing we could do about it anyway.

## The choices inside it

- **It's apart from the submission bot,** since it checks that bot, and one broken deploy of a shared program would stop both with nobody told.
- **It has a Discord account of its own,** so it can send a direct message, where a channel's webhook could only post in a channel.
- **On Discord it shows check marks alone,** since a graph makes sense to developers and not to most pilots. Its web page adds each service's last 90 days and its uptime, for someone who came to look.
- **The bot serves the page itself,** since what it last found is all the page needs. So the page goes down with Cloudflare, as the bot does.
- **Its words state what isn't possible,** as in "Joining is currently not possible", never "you can't join", since most people who read them weren't about to.
- **It's in its own repository,** built for what we need and published as it is, with no support, as `coherent-checks` is.

## What it commits us to

- The bot's README holds its setup and what it can't notice, and its `config.ts` holds what it checks and the words Discord shows.
- The backend answers `GET /v1/health` from its database: `{"ok":true}` once D1 has answered a query, and a 500 when it doesn't (`src/backend/src/index.ts`). A change to that request, or to the submission bot's `GET /v1/waiting`, changes the bot's `config.ts` too.
- A new service of ours, or one that moves, gets a line in `config.ts`.
- The bot takes one of the 5 Cron Triggers the Workers Free plan allows our Cloudflare account, beside the backend's hourly sweep and the submission bot's.
- The apps don't point to the page, though an app screen that says our servers are out of reach could.
- It takes GitHub's "too many requests" as no news. GitHub answers a Worker so, since Workers' addresses are shared, while downloads still work (measured, 2026-12-17). So an outage of GitHub's that answers that way would go unseen.
