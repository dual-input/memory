---
title: A cut link brings back everything by replay, and a sim, core, or PC that went down brings back only what the profile reads
kind: how it works
about: [sync/catch-up]
date: 2026-11-24
code: [src/platform/cockpit-stream/src/lib.rs]
---

| What went down | What comes back | What doesn't |
| --- | --- | --- |
| A link, for under 30 minutes | Every change, event, and press, by [replay](how-does-a-replay-after-a-cut-link-work.md) | Nothing is lost |
| The core, with the sim running | A [catch-up](how-does-a-catch-up-run.md) of every entry | Presses made meanwhile. Shadow values come back as the flying machine's. |
| The sim, crashed or closed | A catch-up, once the pilot is in a flight again | Display pages, the FMS, and the avionics' own state, since no entry reads them |
| The PC | The same as the sim | The same |

A link cut for 30 minutes ends the session for that pilot.

**Who flies meanwhile.**
A pilot whose sim closed has left the flight, and control passes to one still in it.
A pilot flying whose core crashed passes control on as they come back, and their aircraft then jumps to the new pilot's.
A core that comes back alone, or at the same time as the crew's only other one, takes control itself, since nobody else holds it.

The returning pilot is told that pages and FMS entries may differ.

[Why a crashed core isn't repaired in place](why-does-a-crashed-core-come-back-as-a-late-joiner.md), and [why nothing replays the whole session](why-not-replay-the-session-for-a-late-joiner.md).
