---
title: Why is the backend a Cloudflare Worker on D1?
about: [architecture/network/backend]
date: 2026-12-17
rests_on: []
code: [src/backend/]
---

Because the backend holds no connection, only a few small rows for each session, so a plain Cloudflare Worker on D1, Cloudflare's SQL database, does all of it, and its free plan covers thousands of pilot-hours a day. We decided this on 2026-10-16.

[The backend](../../parts/architecture/network/backend.md) hands out invite codes and tells a joiner how to reach the crew ([how a pilot joins a session](../how-it-works/how-does-a-pilot-join-a-session.md)). No running session waits on it ([why](why-does-no-running-session-wait-on-the-backend.md)).

## What it is

- **A Worker in TypeScript, with a plain `fetch` handler** that routes each request by its path, and no framework. fsc-editor, our earlier tool for writing profiles, routes its Worker's two requests the same way.
- **D1, with no Durable Object.** A Durable Object is Cloudflare's way to keep one live object, and its connections, for a key. fsc-editor's Worker holds one for each code, because it holds each session's WebSockets. Ours holds no connection, since the cores reach each other through iroh, so rows in a database are enough.
- **Its bodies are the message crate's types**, through the TypeScript ts-rs writes from them, so the cores and the Worker read one definition. A body over 16 KiB is refused.

It runs at `api.dualinput.app`. The bench and the backend's tests run it locally, through `wrangler dev --local`, on a local database.

## Its requests

| Request | Signed | What it does |
| --- | --- | --- |
| `POST /v1/sessions` | Yes | Draws a code, and stores the session and the host's entry under it |
| `POST /v1/lookup` | No | Answers a code with the session's relays and crew, or a refusal ([how guessing is limited](../how-it-works/how-does-the-backend-stop-someone-guessing-a-code.md)) |
| `POST /v1/members` | Yes | Lists a member's entry, or renews it |
| `POST /v1/members/leave` | Yes | Deletes a member's entry |
| `GET /v1/health` | No | `{"ok":true}` once D1 has answered a query, and a 500 when it doesn't |

A signed request carries the member's endpoint ID in `DualInput-Endpoint` and an Ed25519 signature over the body by the endpoint key in `DualInput-Signature`, and the Worker checks it through `crypto.subtle`. The endpoint ID is the public half of the key that signs, so it checks itself, and the entry in the body has to name that same endpoint. So nobody can list, renew, or remove a pilot's entry without the pilot's key.

- **A captured request could be sent again**, but only by someone who also holds the code inside it, which would let them join outright. The requests travel inside HTTPS. A counter against replays would be lost with a restarted core, whose renewals it would then refuse.
- **A member's pilot ID isn't tied to its key**, so someone holding the code could list another pilot's ID under a key of their own. We leave that in v1, since only someone the crew gave the code to could.

### The health request

`GET /v1/health` is what [our status bot](https://github.com/dual-input/status-bot) asks every 3 minutes, to show whether hosting and joining work. A change to it changes the bot's `config.ts` too. Any other `GET` gets a 405, which a core's check of what its PC reaches takes as our Worker answering.

## Its storage

D1 holds three tables, each with its primary key and no other index, since every index a write touches counts as one more row written against the free plan:

| Table | Holds |
| --- | --- |
| `sessions` | By code: the session's ID, its relay list with tokens, the host's version and message crate hash, and when it was made |
| `members` | By code and endpoint ID: the member's entry as the member wrote it, its pilot ID, display name, kind, and endpoint ID, and when it last renewed |
| `wrong_codes` | By address and hour: how many codes that address got wrong in that hour |

An hourly Cron Trigger, one of the 5 the Workers Free plan allows our account, beside the status bot's and [the profile submission bot](../../parts/profiles/submission-bot.md)'s, deletes:

- members unrenewed for 30 minutes;
- sessions with no member left;
- past hours' counts of wrong codes.

No row outlives a leave or a lapse. A leave deletes its member's row at once, and a lapsed member's row and an emptied session's go at the next sweep. Nothing is kept for later.

## What the free plan covers

On the Workers Free plan, as of 2026-04-21:

- Workers answer 100,000 requests a day.
- D1 allows 5 million rows read and 100,000 written a day, and 5 GB in all, with at most 500 MB a database and 2 MB a row. The daily limits reset at 00:00 UTC.

Each core renews its entry every 10 minutes: 6 requests and 6 to 12 rows written an hour for each pilot. So the free plan covers about 8,000 to 16,000 pilot-hours a day, fewer with joins and wrong codes (arithmetic).

## How it deploys

The backend deploys whenever CI passes on `main`: `.github/workflows/backend.yml` runs `tools/backend.ts`, which applies D1's migrations and then deploys the Worker, so a Worker never runs on a database older than it reads. It deploys nothing once `main` has moved past the commit it was run for, so a late run can't put an older Worker over a newer one.

So the backend running is always `main`'s, no older than any release, and it answers older releases' cores too. Its path carries its version, as `/v1/` does, and a released path's bodies never change: a change to a request's body takes a new path beside the old one. Each path's tests of literal JSON in `src/backend/test/` stay as they were at its release.

## The limit we accept

A sweep of wrong codes from many addresses at once could spend D1's 100,000 free writes in a day, since each lookup writes its address's count. After that, every D1 query fails until 00:00 UTC: nobody can host, join, or renew. Running sessions fly on, since none waits on the backend. The Workers Paid plan includes 50 million rows written a month, and we'd move to it if this happened.

## In the code

- `src/backend/src/index.ts`: the requests, the signature check, and `sweep`, which the Cron Trigger runs.
- `src/backend/migrations/0001_sessions.sql`: the three tables.
- `src/backend/wrangler.jsonc`: the Worker's route, its hourly trigger, and its database.

## History

- 2026-12-17: The backend answered four requests, with no `GET /v1/health`. The status bot added it, to check the backend from its database.
