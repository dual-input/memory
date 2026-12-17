---
title: Why does settling take 30 seconds?
about: [sync/catch-up, sim/loading]
date: 2026-10-23
rests_on: [how-long-does-an-aircraft-restore-its-switches]
---

Because an aircraft that has just loaded keeps moving its own switches for a while, and 30 seconds covered the switches we tracked on every aircraft measured, with room to spare. Many aircraft restore the switch positions from their last flight, and Dual Input can't tell such a change from one a pilot made.

So Dual Input counts an aircraft as settled 30 seconds after its pilot clicks Ready to fly, the sim's button that ends loading. Until then:

- **Before the flight,** the pilot can't press Ready in Dual Input.
- **During a late joiner's [catch-up](../../parts/sync/catch-up.md),** the catch-up stays open, and changes the aircraft makes to itself are [put back](why-is-a-following-pilots-change-put-back.md), not sent.

## What was measured

On 2026-10-05, in MSFS 2024, each aircraft was loaded and left untouched for 2 minutes. This is when its switches last changed:

| Aircraft | Time after Ready to fly |
| --- | --- |
| A2A PA-24 | 1.6s |
| PMDG 777-300ER | 2.9s |
| Synaptic A220 | 3.5s |
| iniBuilds A350 | 4.4s |
| Black Square Baron 58P, four loads | 1.9s to 6.4s |
| Fenix A320 | 12.1s |

Two aircraft had real changes after 30 seconds, in values outside that list of switches:

- **The Fenix's** ground power and door locks flipped early, then flipped back 46 to 54 seconds after Ready to fly.
- **The Baron's** cabin temperature setting changed 66 and 69 seconds after Ready to fly. This was in an earlier load with its engines running, which isn't in the table. It didn't happen in the four loads that are.

## What it was chosen over

- **Waiting for the cockpit to go quiet.** Until 2026-10-23 the rule also required 15 seconds with no change, gave up after 1.5 minutes, and ignored controls that changed more than 5 times. Going by the same switches, it called every aircraft above settled at 30 seconds, the same as the plain wait, so the extra parts were removed. A quiet spell also shows only a pause, not an end.
- **Counting from Fly,** the button that starts loading. The A350 once took 67 seconds to get from Fly to Ready to fly. Counted from Fly, it would have been settled 37 seconds before Ready to fly, with 354 values still to change.
- **A longer wait.** It would catch slower aircraft but make every join slow. The choice, made on 2026-10-04, was a fast join every time, at the risk of a control occasionally moving by itself soon after.

## What it costs

If an aircraft restores a switch after the 30 seconds, Dual Input treats it as the pilot's newest change, and the switch moves in both cockpits. If that proves common, the fallback is a longer wait for late joiners only.

A shorter wait might also work, since every switch above had stopped within 15 seconds. That is still open, waiting on recordings of real flights.

The wait is `SETTLE` in `src/engines/sync-engine/src/lib.rs`. [When does an aircraft count as settled?](../how-it-works/when-does-an-aircraft-count-as-settled.md) has the exact rule, including the cases with no wait. The readings are in `experiments/areas/sync/results/`, named `p01-guided-load-2026-10-05-*`.

## History

- 2026-10-23: The rule had four parts: a 30s floor, then 15s with no change, a cap at 1.5 minutes, and leaving out an entry that changed more than 5 times. On every aircraft it gave 30.0s, its own floor, so three of the parts did nothing.
- 2026-10-05: The time counted from Fly. On the A350's second load, it called the aircraft settled 37s before the loading screen was gone.
