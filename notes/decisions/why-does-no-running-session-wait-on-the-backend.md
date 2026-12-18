---
title: Why does no running session wait on the backend?
about: [architecture/network/backend]
date: 2026-10-11
rests_on: []
---

So that the backend going down can't end a flight. [The backend](../../parts/architecture/network/backend.md) only matches invite codes to the crew's endpoint IDs, the IDs each pilot's core is dialed by. Once the cores are connected, they reach each other through iroh and the relays alone, and come back after a cut or a restart the same way.

We decided this on 2026-10-11. [How a pilot joins a session](../how-it-works/how-does-a-pilot-join-a-session.md) describes what came of it.

## What the backend does, and doesn't

It keeps each session under its code: the session's ID, the host's version and message crate hash, its relay list with each relay's token, and each member's entry, with the endpoint ID in it. It answers a joiner's lookup, and lists a member who has linked. It never relays a packet or introduces two cores.

While the backend is down, nobody can host or join. Everyone already in a session flies on:

- **A lost link comes back with no backend.** Both cores redial each other by endpoint ID through the session's relays ([when a link counts as lost](../how-it-works/when-does-a-link-count-as-lost-and-how-does-it-come-back.md)).
- **A core back from a restart dials the crew from its session file**, which keeps the crew's endpoint IDs and the session's relay list and tokens. It asks the backend by code only if nobody answers within 10s, and a lookup that gets no answer ends nothing.
- **A renewal or a leave that fails is only logged.**

## What it was chosen over

| Option | Why not |
| --- | --- |
| The relay holds the codes and introduces the cores, as the first design had it | Code of ours would run on the relays. A stock relay lets n0's releases, or n0's managed relays, drop in unchanged. n0 is the company that makes iroh |
| A backend that a running session waits on | A backend that went down could end a session |
| Listing a joiner as soon as it looks the code up | A joiner whose connection never comes up would show as crew. FS Copilot, another program for flying one aircraft together, counted a handshake that later failed as a peer and locked the pilot's panels for 5 minutes, until our fork of it added a check. So a joiner lists itself only once its first message has passed |
| Counting every request from an address against it | Carrier-grade NAT, where an internet provider shares one public address among many homes, puts many pilots behind one address. So only wrong codes count ([how the backend stops someone guessing a code](../how-it-works/how-does-the-backend-stop-someone-guessing-a-code.md)) |

## Endpoint IDs, no addresses

The backend and the session file keep endpoint IDs and no network addresses. An address would go stale whenever a router or a network changes, and iroh doesn't need one:

- an endpoint's address can hold several relays at once, and until a connection has chosen a path, iroh sends its first packets to every address it knows, so a dial through every relay in the list reaches the member wherever it homes;
- iroh learns the direct addresses over the connection itself.

iroh's handshake also checks the accepting core's key against the endpoint ID that was dialed, and has the dialing core sign with its own key, so each side knows it reached who it meant to.

## One backend for every release

One backend serves every Dual Input release in pilots' hands, so it keeps answering each version of its requests still in use. A request's path carries the backend's version, as `/v1/lookup` does, and a change to a request's body takes a new path beside the old one ([why the backend is a Worker on D1](why-is-the-backend-a-cloudflare-worker-on-d1.md)).

## What it commits us to

- A joiner registers itself with the backend only after its first message has passed with a member.
- Each core renews its entry every 10 minutes, the backend drops one unrenewed for 30, and Leave tells it at once.
- Each request a core makes about itself is signed with its endpoint key, so nobody else can register, renew, or leave in a pilot's name.
- The requests and answers are JSON, with the message crate's types.
- A core accepts a connection only when its first message carries the session's code, version, and hash ([what the first message checks](../how-it-works/what-does-a-connections-first-message-check.md)), since the backend's check at the lookup doesn't cover a return from a session file.
- The relays speak only iroh's protocol.
