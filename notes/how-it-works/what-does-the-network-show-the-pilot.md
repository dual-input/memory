---
title: What does the network show the pilot?
about: [architecture/network]
date: 2026-11-25
code: [src/platform/network/src/reach.rs, src/platform/network/src/lib.rs, src/engines/messages/src/net.rs]
---

Each crew member, with whether this PC's link to them is up, the path it runs on, and its round trip; and whether this PC reaches our servers and the internet. That's the network's slice of the state the core shares with the apps, under the name `network` (`NetSlice` in `src/engines/messages/src/net.rs`). The core is the Dual Input program on each pilot's PC, and the apps, such as the EFB app in the sim's cockpit, show what it tells them. How they show it belongs to [the EFB app](../../parts/efb-app.md)'s notes.

## Each crew member

One row for each member the network holds a link to, by the member's pilot ID as 32 hex digits (`MemberLink`):

| Field | What it says |
| --- | --- |
| `up` | Whether the link has a connection. A lost link stays in the list, with `up` false, until the member leaves or the network counts them out after 30 minutes ([when a link counts as lost](when-does-a-link-count-as-lost-and-how-does-it-come-back.md)) |
| `path` | `Direct`, straight between the two PCs, or `Relay` with the relay's URL, while the connection has a path it knows |
| `round_trip_ms` | The round trip on that path, in whole ms, from the transport's last `Stats`, which comes once a second for each connection |

The transport, the part of the core that runs iroh, reports each change of path as it happens, and its round trip comes as 0 while the connection has no chosen path, which the slice shows as none (`src/platform/network/src/links.rs`). The round trip is rounded to whole ms so that the slice changes when a pilot would see a change, not at every µs. Names come from the session's own slice, not this one.

## What this PC reaches

Two fields come from one check (`src/platform/network/src/reach.rs`):

- **`servers`:** `reachable` when the backend and at least one relay answered within 2s, which hosting and joining need, and `unreachable` otherwise.
- **`internet`:** whether anything of ours answered at all.

Both are empty before the first check ends.

`internet` can come from our own servers alone because they run on two providers: the backend on Cloudflare, and the relays on DigitalOcean. A PC that reaches neither is far more likely offline than both providers down at once, so the check needs no third party's server to tell the two apart.

### What it asks

Each check asks every server at once, with a plain GET:

- **The backend, at its root.** The backend answers every GET but `/v1/health` with a 405, before it touches its database, and the check counts only that 405 as an answer. Nothing else gives it: a captive portal, such as a hotel's login page, fails HTTPS, and Cloudflare's own page for a Worker that's down has another status. The backend's `src/backend/src/index.ts` and `BACKEND_ANSWERS` in `reach.rs` have to change together.
- **Each relay, at `/ping`,** which counts on a 200. `iroh-relay` answers `/ping` for anyone, with no token (read in iroh-relay 1.3.0, `src/server.rs`, `probe_handler`, on 2026-10-16). In a session, these are the session's relays. Outside one, they're the relays a session this core hosts would run through, from the relay setting below.

A server that hasn't answered within 2s counts as not answering, and the check ends once every server has answered or the 2s are up.

### When it runs

- **At the core's start,** whether or not a session is held.
- **60s after the last check,** when it found `servers` reachable: the backend and at least one relay answered.
- **5s after the last check,** when the backend or every relay didn't answer, so the apps see them come back within a few seconds.
- **At each dial while a link is lost,** unless a check ended under 5s ago. So a pilot whose own PC went offline reads that within seconds, where the check once a minute could take up to 60s to notice. A lost link redials every 2s for up to 30 minutes, and a check at every dial would ask each server 900 times. A session's endpoint that binds while a link is lost checks too.

At one check a minute, a pilot flying for 3 hours asks the backend about 180 times.

### A Host or a Join the backend didn't answer

When the backend doesn't answer a pilot's Host or Join within 10s, the network holds that lack of an answer and starts a check, if none is running. It passes the answer on to the session crate only once the check has ended, so the session crate can tell a PC that's offline from our servers being out of reach by what the check has just found (`hold_for_reach`). A pilot who cancels meanwhile drops the held answer. A check of the backend that the network makes itself, such as a restarted core's lookup of its code, isn't held.

## Settings

The network registers three settings, all for development, so no page of the apps shows them:

| Setting | What it does |
| --- | --- |
| `network.relays` | The relays a session this core hosts runs through. Its default is the release's list, compiled in from `src/relays/relays.toml` and the private tokens ([how a relay is deployed](how-is-a-relay-deployed.md)). The bench points it at its own relays |
| `network.relays-only` | Clears the endpoint's IP transports, so every packet goes through a relay. Two cores on one PC need it to cross a relay at all ([how the network is tested](how-is-the-network-tested.md)) |
| `network.backend` | The backend's URL, `https://api.dualinput.app` when empty. The bench points it at a local backend |

## History

- 2026-11-25: First-time setup checked what the PC reached as well. It no longer checks anything, so the check serves the apps' header and a refused Host or Join.
- 2026-11-01: The check asked only each relay's `/ping`, and only at each dial while a link was lost, and the slice held `internet` alone. It now runs from the core's start, asks the backend too, and adds `servers`.
- 2026-10-26: Each member's row held its link's state and path. It gained the round trip, for the EFB app's crew rows.
