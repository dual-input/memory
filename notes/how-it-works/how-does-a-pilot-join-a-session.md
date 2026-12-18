---
title: How does a pilot join a session?
about: [architecture/network/backend]
date: 2026-11-24
code: [src/platform/network/src/backend.rs, src/backend/src/index.ts]
---

The host's core asks [our backend](../../parts/architecture/network/backend.md) for an invite code. A pilot who types that code in gets the session's relays and the crew's endpoint IDs from the backend, and their core dials each member. They count as crew once their first message has passed with one, and only then does their core list itself with the backend. From then on, nothing in the session waits on the backend ([why](../decisions/why-does-no-running-session-wait-on-the-backend.md)).

The core is the Dual Input program on each pilot's PC. Its endpoint is its iroh instance, and the endpoint ID is the public half of the endpoint's key, which other cores dial ([how the pilots' PCs connect](how-do-the-pilots-pcs-connect.md)). The session crate decides what a session is; the network crate does everything between machines, the backend's requests among it. This note follows the network's side.

## Hosting

The session crate asks the network for `Host { session, me }`. The network:

1. Draws the session's endpoint key: 32 bytes from `cx.random_bytes()`, the kernel's ChaCha20 generator, seeded from the operating system. A key is drawn fresh for each session, so the backend and the relays can't link one pilot's sessions.
2. Sends `POST /v1/sessions` with:
   - the session's ID;
   - its relay list, each relay's URL, token, and cap, from the relay setting, whose default each release compiles in;
   - the host's member entry: pilot ID, display name, kind (crew in v1, with room for passengers later), and endpoint ID;
   - Dual Input's version and the message crate's hash.

   The request is signed with the endpoint key, like every request a core makes about itself.

The backend [draws a code](how-does-the-backend-stop-someone-guessing-a-code.md) no other session holds. It stores the session under the code with the host's entry beside it, and answers with the code. So the host is listed from the start.

## Looking the code up

The session crate trims the code and upper-cases it, since a pilot may type it either way, and asks for `Join { code, me }`. The network draws the joiner's own endpoint key and sends `POST /v1/lookup` with the code, its version, and its hash. A lookup isn't signed: it asks about the code, not about a member, and the limit on wrong codes guards it.

The backend answers with one of these:

| Answer | Carries | When |
| --- | --- | --- |
| `found` | The session's ID, its relay list with tokens, and each member's entry | The code holds a session with at least one member renewed in the last 30 minutes, on this version and hash |
| `no-such-code` | Nothing | No session holds the code, or none of its members has renewed in 30 minutes |
| `other-version` | `older`, `mine` or `theirs`, and `theirs`, the host's version | The joiner runs another version of Dual Input than the session's host |
| `other-hash` | Nothing | Same version, another build of it, which only happens in development |
| `too-many-wrong-codes` | `until`, when the next hour starts in UTC | This address has had 20 codes wrong this hour |

So a version difference is caught before anyone dials, and the start card can say whose Dual Input needs updating. The start card says what's wrong for a missing code, another version, and too many wrong codes. Another build of one version, or any refusal the backend words itself, such as a signature it couldn't match, reads as our servers not working, with the cause in the log.

## The joiner's endpoint

The session crate writes its session file, then asks the network to `Open` with the session's code, the key, the relay list, and the crew minus the joiner itself. The network binds the endpoint with exactly the relay list the lookup returned, not the joiner's own setting.

One list per session matters because iroh presents a relay's token only to relays in its own list, and our relay refuses a client without a token. Two pilots whose lists differed couldn't reach each other's home relays, the relay each stays connected to. Building the joiner's endpoint from the host's list makes one list per session true by construction ([the relay](../../parts/architecture/network/relay.md)).

## Dialing

The joiner dials each member by endpoint ID, through every relay in the list. The backend holds no addresses, so this is all it has, and all it needs:

- An endpoint's address can hold several relays at once, and until a connection has chosen a path, iroh sends its first packets to every address it knows. So the dial reaches the member through whichever relay that member homes at.
- iroh learns the direct addresses over the connection itself, and moves to a direct path when one works.

Each member's link starts lost, so a first join dials as a redial does: a new dial every 2s, each replacing the last, until a first message passes ([when a link counts as lost](when-does-a-link-count-as-lost-and-how-does-it-come-back.md)).

## Counting as crew

Each side's first message on a connection carries the session's code, the version, and the hash, and [the other side checks them](what-does-a-connections-first-message-check.md). The joiner shows in the crew only once its first message has passed, with `LinkUp`. FS Copilot, another program for flying one aircraft together, counted a handshake that later failed as a peer, and the pilot's panels locked for 5 minutes, until our fork of it added a check.

At its first `LinkUp`, the joiner's network posts its own entry to `POST /v1/members`, and the backend lists it. A joiner who cancels before then was never listed, so nobody else hears of it.

## Staying listed

- **Every core posts its entry every 10 minutes**, which renews it. The backend lists an entry it doesn't hold, and renews one it does.
- **The backend drops an entry unrenewed for 30 minutes.** A lookup skips it at once, and the hourly sweep deletes it ([why the backend is a Worker on D1](../decisions/why-is-the-backend-a-cloudflare-worker-on-d1.md)).
- **Leave tells the backend at once**, with `POST /v1/members/leave`, if it lists this core. Once no member is left, the code finds no session.

A renewal or a leave that fails is only logged, since nothing in the session waits on it.

## Two who join at once

Each member writes its own entry as a session key, which every first message carries. A core dials any member it finds in another's entry and holds no link to. So two pilots who look the code up at the same moment, each listed by the backend without the other, still find each other through the host.

## How long a join takes

The budget is 3s from the code entered to the first message passing, on a direct path. On the bench, on 2026-10-22, with two cores on one PC and the backend on a local database:

- through the bench's relay, 1,061ms to 1,184ms;
- on a direct path, 1,166ms.

The direct join first took 4,118ms: each core waited 3.0s after binding before it took a home relay, because iroh asks a relay for the PC's public address over QUIC, and a relay reached over plain HTTP, as the bench's is, answers no such probe. Since then the transport doesn't ask a plain-HTTP relay. Rerun on 2026-10-23 on the exactly pinned iroh crates, a join through the relay took 1,088ms. The runs are in `experiments/areas/network/results/2026-10-22-stage-7-bench.txt` and `experiments/areas/network/results/2026-10-23-network-scenarios-on-pinned-crates.txt`.

## Back from a restart

A core that restarts mid-session finds its session file and opens from it, with the key, the relay list, and the crew the file holds, and a higher restart count. It dials the crew with no backend at all, and rejoins as a late joiner when one answers ([why](../decisions/why-does-a-crashed-core-come-back-as-a-late-joiner.md)).

If no member's first message has passed within 10s, the network looks the code up, as `Asked::Check`. A first join does the same when its dials haven't landed in 10s. A link coming up first cancels the check, and a lookup still running when one does is dropped. The answer tells the session crate whether a member other than this core still holds the session, and the core goes on dialing meanwhile.

A core whose file holds no crew has nobody to dial. It was listed before it restarted: a host is listed with its code, and a joiner's crew empties only once members it linked with have left, so it had listed itself at that link. So it posts its own entry as it opens, which lists it again and renews it every 10 minutes after, and looks the code up 10s later. With no other member, its code still holds the session for as long as the backend finds it at all, its own entry included.

## What `BackendAnswered` carries

The network raises `BackendAnswered { asked, answer }` once the backend answers, or after 10s with no answer:

- `asked`: `Host`, `Join`, or `Check`, the network's own lookup after a restart.
- `answer`, one of:
  - `Created { code }`;
  - `Found { session, relays, crew }`, with each member renewed in the last 30 minutes;
  - `Refused`, with `NoSuchCode`, `OtherVersion` with whose is older and the host's version, `OtherHash`, `TooManyWrongCodes` with when the next hour starts, or `Other` with the backend's words, such as a refused signature or an answer that didn't read;
  - `NoAnswer`, with why, when 10s passed or the fetch got nothing back.

A `NoAnswer` to Host or Join waits for the network's check of what this PC reaches, so the start card can tell an offline PC from our servers out of reach. A new Host or Join replaces a request still waiting, and canceling drops it, so its answer never comes.

## In the code

- `src/platform/network/src/backend.rs`: `host`, `join`, and `look_up` make the requests; `renew` posts the entry; `start_check` and `link_came_up` run the lookup after a restart; `answer` reads the backend's answer.
- `open_session` in `src/platform/network/src/lib.rs` binds and dials, and posts the entry of a core back alone.
- `src/backend/src/index.ts`: `sessions`, `lookup`, `members`, and `leave` answer the four requests.
- `learn` in `src/platform/session/src/members.rs` dials a member another's entry names.

## History

- 2026-11-24: A core back from a restart whose session file held no crew didn't post its entry as it opened. A core renews only once it's listed, so its entry lapsed 30 minutes after its last renewal before the restart, and its code stopped finding the session.
- 2026-11-01: `other-version` didn't carry the host's version, and `too-many-wrong-codes` didn't carry when the next hour starts.
