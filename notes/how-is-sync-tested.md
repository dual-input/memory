---
title: The engine's rules are tested with no core, the stream's with three pretend PCs, and the whole on the bench and in scripted sim sessions
kind: how it works
about: [sync]
date: 2026-12-17
code: [src/engines/sync-engine/tests/engine.rs, tools/bench/scenarios/state-sync.ts, tools/bench/scenarios/cockpit.ts, tools/sim/state-sync.ts]
---

| Where | What it holds | Needs |
| --- | --- | --- |
| `src/engines/sync-engine/tests/engine.rs` | Each rule of the engine, one test a rule, named as a sentence | Nothing |
| `src/platform/cockpit-stream/src/order.rs` | Order, gaps, collapse, and drops, between three PCs that are only clocks | Nothing |
| `tools/bench/scenarios/cockpit.ts` | The stream between real cores, with a test unit in state sync's place | The bench |
| `tools/bench/scenarios/state-sync.ts` | State sync between real cores on stand-in sims | The bench |
| `tools/bench/scenarios/sync-log.ts` | What the Sync log shows | The bench |
| `tools/sim/state-sync.ts`, `handover.ts` | Real aircraft, with a bench core as the second pilot | The sim, and a person |

To find what a rule protects, search `engine.rs` for it: `a_toggle_over_a_lamp_that_lights_late_flips_once_and_is_flagged` says as much as a comment would.

A recording of a real flight replays through the same code.
With a log line added, it shows each reading and write, which is how [the 58P's drift](what-made-the-58p-drift-after-a-handover.md) was explained four days after the flight.

A stand-in sim takes only the writes its scenario teaches it.
One that takes none makes every write look like a failure, so check that first when a catch-up crawls on the bench.
