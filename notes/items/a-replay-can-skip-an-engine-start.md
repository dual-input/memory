---
title: A replay can skip an engine start
about: [sync/catch-up, sync/cockpit-stream, aircraft/c172]
date: 2026-12-17
type: bug
status: dropped
code: [src/platform/cockpit-stream/src/order.rs]
---

If the pilot flying starts the Cessna 172's engine while the link is cut, the other cockpit's engine may stay off once the link is back.

A [replay](../how-it-works/how-does-a-replay-after-a-cut-link-work.md) applies only the last of several changes in a row to a control that belongs to the pilot flying.
That's meant for levers, but the C172's magneto key belongs to the pilot flying too, and it springs from START back to BOTH by itself after about 2.7 seconds.
With nothing but other such changes in between, only BOTH is applied, and the starter never turns.

This was read in the code and the profile on 2026-12-17, and nobody has tried it.
A test in `order.rs` can show it without the sim: START, then BOTH, in one replay.

## History

- 2026-12-17: It was open as a bug. We decided not to fix it.
