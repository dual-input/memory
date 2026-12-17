---
title: A write function that hits its time or memory limit stops its entry on that PC, since failing each write alone would cost the crew the link
kind: decision
about: [sync/engine/writes]
date: 2026-10-23
rests_on: [how-fast-is-the-sync-engine]
code: [src/engines/sync-engine/src/state.rs]
---

The core runs on one loop, so a function stuck for 100ms holds up everything else.
On a knob that sends 20 values a second, the loop would never catch up: within 1s our WASM module would stop hearing from the core and let the aircraft go, and within 5s the link would count as lost (arithmetic from the limits).

It stops only on the PC where it ran.
The sender's PC never runs the function, so nothing is wrong there.

The time limit counts QuickJS-ng's interrupt checks rather than reading a clock.
A busy PC then can't stop a healthy function, and a replay stops at the same place as the flight did.
The count comes to about 100ms on our development machine.

## History

- 2026-10-23: The limit was 100ms by the clock.
- 2026-10-18: The entry stopped on every PC, though only the ones that receive a change run the function.
- 2026-10-14: Only the one write failed, which was thought cheap because a stuck call is a bug.
