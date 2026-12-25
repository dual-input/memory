---
title: What keeps strangers out of a session?
about: [architecture/network]
date: 2026-10-23
code: [src/platform/network/src/backend.rs, src/backend/src/index.ts]
---

The invite code does. Anyone who holds it can join with no approval, so the other guards don't check who a pilot is. They keep the code from being guessed or read in transit, keep other programs off our servers, and stop anyone acting in another pilot's name. None of them stops someone the crew gave the code to.

## The code is the credential

A host gets the code from [the backend](../../parts/architecture/network/backend.md) and passes it on to the crew however they like. A pilot who types it in looks it up, gets the crew's endpoint IDs, and dials them. Nobody approves the join: it's a game among friends, and having the host confirm each of them would only get in the way.

The code crosses the internet only inside encryption: in the backend's HTTPS, and inside QUIC's TLS 1.3 on the connection between two PCs ([how the PCs connect](how-do-the-pilots-pcs-connect.md)).

## The guards, and what each leaves open

**The backend limits wrong codes.** An address that gets too many codes wrong in an hour is refused until the next hour ([how the backend stops someone guessing a code](how-does-the-backend-stop-someone-guessing-a-code.md)). That makes guessing a live code slow. It does nothing against a code that was shared.

**The first message checks the code.** A connection whose first message names another session's code is closed ([what a first message checks](what-does-a-connections-first-message-check.md)). That keeps one session's PCs from linking with another's. A pilot with the right code passes it.

**The relays take only Dual Input.** Each of [our relays](../../parts/architecture/network/relay.md) admits only a client that presents one of its tokens, and each release of Dual Input carries each relay's newest. That keeps other programs built on iroh off our relays. It doesn't stop someone who reads a token out of Dual Input's program.

**iroh's handshake checks each side's key.** The dialing core gets the endpoint it asked for, and each side knows the other's endpoint ID. A stranger can't stand in for a crew member's endpoint without that endpoint's key.

## The endpoint key

Each core draws a fresh endpoint key for each session. Its public half is the endpoint ID other cores dial.

- **A fresh key keeps sessions apart.** An ID that outlived a session would let the backend and the relays link every session one pilot joins.
- **A restarted core keeps it.** The key is kept in the session file, in plain text, so a core that restarts mid-session comes back under the same endpoint ID.
- **A recording rebuilds it.** The core draws the key from its own random number generator, and a recording's first input holds that generator's seed, so replaying a recording draws the same key ([why the key comes from the loop](../decisions/why-does-the-network-decide-on-the-loop.md)).

So anyone holding a pilot's recording could act as that pilot's endpoint until the session ends. That adds nothing to what the session file already gives away, since it holds the key in plain text.

## Signed requests to the backend

Every request a core makes about its own member entry carries its endpoint ID in the `DualInput-Endpoint` header, and an Ed25519 signature over the body, by the endpoint key, in `DualInput-Signature`. That covers hosting, being listed or renewed, and leaving. The backend checks the signature through the Workers runtime's `crypto.subtle`. It also checks that the entry names the endpoint that signed, and it keys each member by endpoint ID. So nobody can register, renew, or leave in another pilot's name. The backend's tests check that a signature by another key is refused, and so is a request with none.

A lookup isn't signed: it asks about the code, not about a member, and the limit on wrong codes guards it.

**A replayed request needs no counter.** Someone who captured a signed request could send it again. But the request carries the code, which would admit them to the session outright, and it travels inside HTTPS. A counter would also be lost when a core restarts, and the backend would then refuse that core's renewals.

## The gap v1 accepts

A member entry's pilot ID isn't tied to its key. Someone holding the code could list another pilot's ID under a key of their own. v1 leaves that, since only someone the crew gave the code to could do it (decided 2026-10-23).

## Nothing published to n0

The endpoint is built from iroh's `presets::Minimal`. iroh's `presets::N0` would publish each pilot's endpoint ID and home relay to the DNS of n0, the company that makes iroh, for the whole session. With `Minimal`, besides the crew, only the backend and the session's relays learn a pilot's endpoint ID.

## In the code

- `post` in `src/platform/network/src/backend.rs` signs each request, and `host` and `join` draw the key.
- `signer` in `src/backend/src/index.ts` checks the signature, and `sessions`, `members`, and `leave` check that the entry, or the leave, names the signer.
- `build` in `src/engines/transport/src/lib.rs` builds the endpoint from `presets::Minimal` with the relays' tokens.
