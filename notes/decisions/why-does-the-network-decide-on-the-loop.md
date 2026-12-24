---
title: Why does the network decide on the loop?
about: [architecture/network]
date: 2026-10-16
rests_on: []
code: [src/platform/network/, src/engines/transport/, src/engines/messages/src/net.rs, src/apps/core/src/edges/network.rs]
---

So that replaying a recording repeats every decision the network made. The network crate decides everything on the core's loop: each link's state and timers, every dial and close, which of two connections stays, whether a first message passes, each sender's clock offset, and what goes out to whom. The transport, which runs iroh, keeps only what turns on real time and bytes, which a replay can't repeat anyway.

The core is the Dual Input program on each pilot's PC. Its loop takes every input from one queue, each stamped with its time, and the code that handles an input does no I/O and reads no clock. Replaying a recorded queue through the same build then repeats the run, so a bug report's recording can reproduce a bug on our PC ([the loop's rules](why-does-the-core-run-everything-on-one-loop.md)). A replay repeats only what the loop decides.

## What runs where

| Work | Runs in | Because |
| --- | --- | --- |
| Each link's state and timers: lost after 5s of silence, a redial every 2s, out after 30 minutes | The network crate | A replay then shows when each link was lost and when it came back |
| Which of two connections stays, and whether a first message passes | The network crate | Both turn on what this core holds, which is the loop's state |
| Clock offsets | The network crate | Each is arithmetic on stamped inputs |
| What goes out, on which channel, to whom | The network crate | The channels' handlers put it out |
| The newest one-off packet of each channel and key, handed to QUIC only when its queue has room | The transport | QUIC's room for one-off packets changes with every packet it carries, which the loop never sees |
| Pacing through a relay, keeping what goes through it below its cap | The transport | It counts bytes against real time |
| The heartbeat's send stamp | The transport | A stamp taken as the packet goes to QUIC leaves the loop's own delay out of the time on the path |
| Binding the endpoint under a 5s timeout | The transport | iroh's `bind` once hung on Windows ([why the timeout](why-are-irohs-versions-pinned-exactly.md)) |

The transport is an engine at the core's edge, the part of the core that talks to the world and pushes what it hears into the queue. It runs iroh on tokio.

## Why the transport's commands live in the message crate

The network crate can't depend on the transport. [The map check](../how-it-works/what-may-each-part-of-our-code-use.md#code-on-the-cores-loop) lists the transport among the crates that do I/O, with iroh and tokio, and no crate that keeps the loop's rules may reach one (`EDGE_ENGINES` and `IO_CRATES` in `tools/map-check.ts`). So the network's commands and the transport's events are types in the message crate's `net` module, which both depend on, as the sim's calls live in the sim client rather than the sim edge.

The core's edge connects the two (`src/apps/core/src/edges/network.rs`). The network's commands go out as the loop's outputs, and each transport event comes back in as an input. Connection numbers come from a counter in the transport, inside each event, so a replay sees the same numbers. A higher number is the newer connection, which the rule for [which connection stays](../how-it-works/which-connection-stays-when-both-pcs-dial-at-once.md) needs.

## What the network owns, and what the session crate does

The network crate owns everything between machines: the endpoint and its key, each link, the first message's header, the version check at join, and every request to the backend. The session crate, which holds the session's state and who flies, sits [above it](../how-it-works/what-may-each-part-of-our-code-use.md#the-lines). It:

- fills each connection's first message through the one opener it registers ([what a first message checks](../how-it-works/what-does-a-connections-first-message-check.md));
- asks the network to host, join, open the session's links, dial a member another's entry names, and leave;
- hears back through moments the network raises: `LinkUp`, `LinkLost`, `MemberLeft`, `MemberOut`, `BackendAnswered`, `EndpointBound`, `BindFailed`, and `ConnectionRefused`.

The split falls there for three reasons:

- **The network can't read the session's keys.** The session crate sits above it, and a key's stamp compares control values first, which are the session's.
- **The backend's requests need the network's key and links.** Each is signed with the endpoint key, and a joiner lists itself at its first `LinkUp`.
- **A link can move to a second connection.** Two dials that land at once can move a link onto another connection after its first `LinkUp`, and what went out on the closed one may be lost. So `LinkUp` comes each time a link takes a connection, and only the network knows when that is.

## The endpoint key comes from the loop too

At Host or Join, the network draws the 32-byte endpoint key through `cx.random_bytes()`. That is the kernel's ChaCha20 generator, which the edge seeds from the operating system and the recording's first input holds. So a recording rebuilds the key, and a replay draws the same one. No crate on the loop draws randomness from the operating system: `getrandom` is on the map check's list of crates that do I/O.

The network signs the backend's requests on the loop with ed25519-dalek, the crate iroh's keys are built on. Ed25519 signing reads neither a clock nor randomness, so a replay signs the same bytes again. The crate goes in without its default features, and the map check would fail if it reached `getrandom`.

## What it costs

- **A replay doesn't repeat the transport.** It doesn't show which one-off packet the transport's slots replaced, or when pacing held a stream back. It shows only what came up as events. Every event is an input, though, so the recording holds each connection's path, and its loss and round trip once a second.

## The slots on a direct path

The decision left one question open: whether the newest-only slots, which keep only the newest one-off packet of each kind waiting for QUIC, change anything on a direct path. Through a relay they had changed nothing. A run between our two servers on 2026-10-23 settled it. 85ms apart at 3% loss, the slots kept one-off packets within 39ms at p99, where without them packets ran 122ms to 321ms late ([what the run measured](../findings/do-the-newest-only-slots-change-when-packets-arrive.md)). So the slots stay in the transport.
