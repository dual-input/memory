---
title: Write How things work
about: [docs]
date: 2026-11-29
type: feature
status: later
code: [docs/how-things-work/]
---

This section of docs.dualinput.app is meant to explain how Dual Input is built, to anyone who's curious: pilots, people who write aircraft profiles and want to go deeper, and developers. For now it's one page that says we're still writing it and sends questions to our Discord.

## Settle this first

When we planned the section, what we knew about Dual Input's insides was in a record written for AI agents, which nobody else could easily read. Now this memory is public, at [memory.dualinput.app](https://memory.dualinput.app), and has a part for nearly every subject below. So start by settling what the section gives a reader that the memory doesn't. An order to read things in, and pictures, are two candidates. The section may turn out much smaller than this plan, or link here for most of it.

Two more things are open: whether we write it with the user a page at a time, as we did the profile authors' pages, and how to keep it right. These pages would say the most about the code, so they'd go stale first.

## How a page goes

From what a pilot notices in their seat, to how it works, to where it is in the code. A reader stops when they've had enough (user, 2026-11-21).

## The three parts we planned

We settled these on 2026-11-21 (user).

**1. The parts and how they talk.** The tray app, the core (the program that runs a session, which the apps call the Dual Input service), and our package inside the sim, and how they find each other. Today: [What does Dual Input run, and when?](../how-it-works/what-does-dual-input-run-and-when.md)

**2. From the cockpit in.** A page for each subject:

| Page | In the memory today |
| --- | --- |
| How two PCs connect | [Network](../../parts/architecture/network.md) |
| A session, its roles, preflight, and catching up | [Session](../../parts/session.md), [catch-up](../../parts/sync/catch-up.md) |
| How a profile says what to sync | [Profiles](../../parts/profiles.md) |
| Switches, knobs, and displays | [Sync](../../parts/sync.md), [pointer sync](../../parts/pointer-sync.md) |
| The aircraft's motion | [Flight model](../../parts/flight-model.md) |
| Figures, traffic, and ATC audio | [Figures](../../parts/figures.md), [traffic](../../parts/traffic.md), [ATC audio](../../parts/atc-audio.md) |
| Time, the sim's rate, pause, and joining the pilot flying's flight | [Pause and the rate](../how-it-works/how-do-pause-and-the-simulation-rate-stay-the-same.md), [Join](../how-it-works/how-does-join-set-up-a-joiners-flight.md) |
| Taking control | [Control](../../parts/session/control.md) |
| Recordings and replays | [Recording](../../parts/architecture/recording.md) |
| Installing and updating | [Tray app](../../parts/tray-app.md), [releases](../../parts/architecture/releases.md) |
| Where it all is in the code | [Code layout](../../parts/architecture/code-layout.md) |

**3. The architecture.** What cuts across all of those: the core's one loop; the platform, engines, and features the code is sorted into; messages and versions; talking to the sim; the network; order and catch-up; the sandbox that runs a profile's scripts; and recordings and the build. [Architecture](../../parts/architecture.md) has most of it today.

- A page for developers walks them through these in order.
- Each says what we passed over and why, on the other choice's own terms, such as "a fixed port, which another program can take".
- FS Copilot, an app by another developer that we forked, is named only where a reader knows it, by what it does (user, 2026-11-22).
- Pages of the second part link down to these, and these link up to the subjects that use them.

**Why it's cut this way:** what lies deepest belongs to no single feature, so it needs pages of its own (user, 2026-11-21). In published studies, developers first built an overall picture and then looked for details, and the intent behind a design was among what they most wanted and least found. Both are in `experiments/areas/docs/results/2026-11-21-frameworks-and-evidence.md`, as F29 and F24. The first was read only through summaries. [What does research say about writing docs?](../findings/what-does-research-say-about-writing-docs.md) has the second.

## Left for this section by the pilots' pages

These were cut from pages for pilots, who don't need them:

- **From Direct vs. Relay:** how an invite code leads to the other PC, how two PCs trade addresses and move to a direct connection, the firewall rule, how a PC picks its relay, and what it costs that a relay runs over TCP. [How do the pilots' PCs connect?](../how-it-works/how-do-the-pilots-pcs-connect.md) and [Which relay carries a relayed connection?](../findings/which-relay-carries-a-relayed-connection.md) have most of it.
- **From What runs on your PC:** what else the tray app does, how the service comes back after a crash, the Windows helper's jobs, and what Dual Input keeps on disk. [The core](../../parts/architecture/core.md), [the helper](../../parts/architecture/core/helper.md), and [where the core keeps its files](../how-it-works/where-does-the-core-keep-its-files.md) have it.

When you replace the placeholder, `docs/how-things-work/index.mdx`, give it new `sources` too. It lists only this item.
