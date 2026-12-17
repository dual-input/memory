---
title: A catch-up writes in the order values were first taken, not last changed, so a battery cycled later still goes before what needs it
kind: decision
about: [sync/catch-up]
date: 2026-10-16
rests_on: []
code: [src/engines/sync-engine/src/state.rs]
---

Take an aircraft whose APU switch tries to start the APU once, when it's set, and only with the battery on.
The pilot flying turned the battery on, started the APU, and cycled the battery.

- In the order entries **last changed**, the APU goes first, its start fails, the switch reads on, and nothing is flagged.
- In the order they **first took** their value, the battery goes first and the APU starts.

Where order doesn't matter, this costs nothing, so no measurement could change the choice.
[Whether a real aircraft works this way](does-an-aircraft-fail-quietly-when-caught-up-out-of-order.md) is unverified.

Each PC keeps the order in memory.

## History

- 2026-10-16: The order came from the flying machine's recording. A recording holds what the core took in, not when the cockpit took each value, so every catch-up would have had to run the engine over the whole flight.
