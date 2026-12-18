---
title: Why are iroh's versions pinned exactly?
about: [architecture/network]
date: 2026-10-23
rests_on: []
code: [src/engines/transport/Cargo.toml]
---

Because Dual Input's network leans on things iroh does that it keeps private, and a minor release may change them without notice. So iroh and the crates it's built from stay at exactly 1.3.0, the versions our experiments measured, and moving them is a change of its own, with its own tests.

iroh is the Rust library that connects the pilots' PCs ([how the PCs connect](../how-it-works/how-do-the-pilots-pcs-connect.md)). noq is the QUIC library under it, and iroh-relay is the relay server [our relay](../../parts/architecture/network/relay.md) runs. All three come from n0, the company that makes iroh.

## What the design leans on

Each of these was read in iroh 1.3.0's source, and none is part of its public promise:

- iroh tries hole punching again every 60s while no direct path is fast, which is how a relayed connection comes back to direct.
- A path keep-alive has a 5s ceiling, and a path idle timeout a 15s one. Dual Input sets 0.67s and 2s.
- A pilot's home relay moves only to one whose latency is under two-thirds of the current one's.
- Until a connection has chosen a path, iroh sends a dial's first packets to every address it knows. That's how a dial reaches a member through whichever relay they home at.
- The home relay connection reconnects with a backoff of up to 16s, plus a 10s connect timeout. That bounds how long a relayed pilot waits after an outage.

## What's pinned

The transport's `Cargo.toml` pins at `=1.3.0`:

- **iroh and noq**, which the transport uses;
- **iroh-relay**, for the relay the transport's tests run in their own process. `src/relays/deploy.ts` installs n0's own 1.3.0 build on our relay, checked against its SHA-256;
- **noq-proto, noq-udp, iroh-base, and iroh-dns**, the crates iroh and noq are built from. These are pinned without their default features, so a pin turns on nothing iroh doesn't already.

We pinned 1.3.0 on 2026-10-22, over iroh 1.4.0 and 1.4.1, released 2026-10-20 and 2026-10-21.

**Why the crates underneath are pinned too.** iroh 1.3.0 and iroh-relay 1.3.0 ask for each of those four as `"1.3.0"`, which Cargo reads as any 1.x from 1.3.0. On 2026-10-23, building the program for our servers showed `Cargo.lock` holding noq-proto and noq-udp 1.4.0, and iroh-base and iroh-dns 1.4.1. noq-proto holds QUIC's own logic, the one-off packets' queue among it. So the network stage's bench run the day before had run QUIC code no experiment measured. Every network experiment of ours that ran iroh had 1.3.0 of all four.

On the pinned crates, the transport's 12 tests passed, and so did the 10 cases of the bench's four network scenarios. A join through the relay took 1,088ms, and the streams' p99 through a lossy relay came within 8.0ms of the one-off packets'. The cuts of 30s and longer, and the relay's 40s down, came back 13.5s to 28.8s after they ended, against 14.8s to 31.9s in the earlier run (`experiments/areas/network/results/2026-10-23-network-scenarios-on-pinned-crates.txt`).

**What stays unpinned.** n0-watcher, a small crate of iroh's on its own version line, sits at 1.0.1 against the experiments' 1.0.0. Everything else follows `Cargo.lock` as usual.

## How an upgrade goes

1. Read the release notes, and the diff of each behavior above.
2. Change the pins, the four underneath included.
3. Run the network's tests, and time a move to the relay and back by cutting the direct path. Run v1's full mix on a direct path under loss on our servers by hand too, as at every change of iroh's or noq's version.
4. Upgrade our relays first, before the release that carries the new iroh. iroh keeps its wire protocol stable within a major version, so a new relay still serves the older release. Do it at a quiet hour, since a restart drops every relayed connection.

An iroh 2.0 is a project of its own.

## The bind timeout and the CPU target

On Windows, iroh 0.96.1's `bind` hung on about half of one game's players' PCs. The maintainers put it down to CPU-specific build flags in ring, the cryptography library, and closed the issue as not planned (iroh's issue #3968, as research report 02 summarizes it, in `experiments/areas/network/results/2026-10-10-transport-research-reports/02-iroh.txt`). Nobody has checked whether iroh 1.3 does the same.

So:

- **A release targets the baseline x86-64 CPU.** Nothing in the build sets a target CPU, so it builds for Rust's default.
- **The transport binds under a 5s timeout** (`BIND_WITHIN` in `src/engines/transport/src/lib.rs`). The bind runs as a task of its own, so a bind that blocks still lets the timeout fire. A bind that fails or runs out of time goes up as an error rather than hanging, and the network raises `BindFailed` ([what the network does then](../how-it-works/what-does-a-connections-first-message-check.md)).
