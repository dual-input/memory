---
title: Control goes to a pilot who's caught up
about: [sync/catch-up]
for: [pilots]
date: 2026-12-19
commits: [def1c258]
code: [src/platform/session/src/control.rs, src/platform/cockpit-stream/src/lib.rs]
---

When the pilot flying leaves a crew of three or more, control goes to a pilot whose cockpit is up to date. Before, it went to whoever had joined first, even while their cockpit was still [catching up](../../parts/sync/catch-up.md), and everyone else then followed that cockpit.

Each PC now tells the others whether its cockpit is up to date, which it is once a catch-up has ended, or once its pilot has flown. The PC handing over picks, among the pilots in the flight, one it can reach and whose cockpit is up to date, and of those, the first who joined. If nobody's is, it's the first who joined, as before.

**Watch for:** a feature that sets a cockpit behind in some new way. It has to run through the [catch-up](../how-it-works/how-does-a-catch-up-run.md) or the replay, or the PC will go on saying it's up to date.
