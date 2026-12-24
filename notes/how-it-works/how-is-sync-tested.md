---
title: How is sync tested?
about: [sync]
date: 2026-12-17
code: [src/engines/sync-engine/tests/engine.rs, tools/bench/scenarios/state-sync.ts, tools/bench/scenarios/cockpit.ts, tools/sim/state-sync.ts]
---

Sync is tested at four levels: its rules alone, whole copies of Dual Input on a simulated sim, the real sim, and flights between friends on two PCs. The first two run automatically on every pull request that changes code, and must pass before it merges.

| Level | What runs | What it's for |
| --- | --- | --- |
| Unit tests | Sync's rules, with no sim and no network | Every decision, and exact timing |
| The bench | Two or three real cores on one PC, each on a stand-in sim | The parts working together |
| In the sim | A real core in MSFS, with a bench core as the second pilot | How real aircraft behave |
| With friends | Dual Input as installed, on two PCs | What only a real crew runs into |

The core is the program that runs Dual Input on each pilot's PC. [How is Dual Input tested?](how-is-dual-input-tested.md) has the four levels for all of it, and [How does the bench work?](how-does-the-bench-work.md) says how to run or write a scenario.

## Unit tests

[The sync engine](../../parts/sync/engine.md), which makes sync's decisions, [does no input or output](../decisions/why-does-the-sync-engine-do-no-io.md) and reads no clock. A test can therefore play the aircraft and the other pilots by hand, one frame at a time. These tests are in `src/engines/sync-engine/tests/engine.rs`. One turns a knob a step per frame while its readings lag behind, and checks that nothing is sent back to the crew.

The rules for the order of messages have their own tests, in `src/platform/cockpit-stream/src/order.rs`. They play three machines with no core.

## The bench

The bench runs the same core code as a release, with a stand-in where the sim would be. The stand-in holds an aircraft as a table of variables, and a test can give it rules, such as "light this lamp 2 seconds after its toggle".

Two scenarios in `tools/bench/scenarios/` cover most of sync:

- `state-sync.ts` changes controls on one core's aircraft and checks the other's. It covers each route a reading or a write takes through the sim, writes that never land, and a late joiner's catch-up. It has no control that's turned in steps, which the unit tests cover.
- `cockpit.ts` covers the stream between the cores, with a test unit in place of sync's own code: cut connections, replays, and control passing from one pilot to another.

A third, `sync-log.ts`, covers [the Sync log](../../parts/profile-extension/sync-log.md), which shows a profile's author what the engine decided.

Run all three with `node tools/bench.ts state-sync cockpit sync-log`. With no names, the command runs the whole bench, which took 52 minutes on our development PC on 2026-11-20.

Every scenario ends by replaying each core's recording, and fails if a replay doesn't match the original run.

A variable written directly changes on the stand-in, and so does an input event it has. Almost any other write, such as a key event, moves nothing unless the test gives a rule for it, and then looks like a write that failed. If a catch-up crawls on the bench, check that first.

In CI, a missed timing budget is printed but fails nothing, because shared machines are too uneven to time. Timing is judged on our development PC.

## What the bench can't show

The stand-in does only what its own code and a test tell it to, so it can't reveal how a real aircraft reacts. In the first flight with friends, on 2026-11-11, the host's heading bug took the first value sync wrote and none of the 39 after it. The cause was [a call in the sim that jams a control](../findings/why-does-fsvarsbvarcall-jam-an-input-event.md).

A recording of a real flight replays through the same code, and log lines added to that code show each reading and write. That's how we found [the stuck heading bug](../findings/what-made-the-58p-drift-after-a-handover.md), days after the flight. Tests in the sim then found the call.

The same flight showed two autopilot modes undoing each other. That one is now a bench case, with rules that make the stand-in behave like the real autopilot.

So a stage of work whose system has cases for the real sim ends with a session in it. Sync's sessions are run by the scripts `state-sync.ts` and `handover.ts` in `tools/sim/`, with a person at the sim. Flights with friends come when a case needs two PCs. Neither is repeated before each release, so a release can still break something only the real sim would show.
