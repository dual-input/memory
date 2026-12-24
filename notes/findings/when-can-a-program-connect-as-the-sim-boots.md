---
title: When can a program connect as the sim boots?
about: [sim/simconnect]
date: 2026-11-11
evidence: measured
seen_on: [MSFS 2024 12.2.282174.999]
code: [experiments/areas/architecture/flight/client/src/main.rs, experiments/areas/architecture/p06-rust-simconnect.mjs, src/platform/sim-service/src/lib.rs, src/engines/sim-edge/src/lib.rs]
---

One to four minutes after the sim starts. Until then every try fails, and a failed try can hold up the program for 4.5 seconds. Once a try succeeds, the sim takes another 16 to 55 seconds to answer, but a program needn't wait for that: what it asks for in between still takes effect.

A program connects by calling `SimConnect_Open`, from [SimConnect](../../parts/sim/simconnect.md), the sim's interface for outside programs. The sim's answer is a message of its own, the open reply, which names the sim and its version.

## How long it took

Five boots, counted from when the program found the sim's process, which it looked for every 2 seconds:

| Boot | First open to succeed | Failed tries before it | From that open to the sim's reply |
| --- | --- | --- | --- |
| 2026-10-09, our development PC | 109s, from asking Steam to start the sim | Not counted | 46s |
| 2026-10-21, the same PC | 112s | 18 | 55s |
| 2026-10-21, the same PC, later | 220s | 36 | 54s |
| 2026-11-11, the same PC | 60s | 30 | 16s |
| 2026-11-11, another pilot's PC | 100s | 16 | 44s |

In one more boot, on 2026-10-21, the sim crashed after 46.5 seconds, with 8 failed tries and no success.

With the sim already running, none of this applies. In 12 connections, one made at the menu and 11 in a flight, the open succeeded at once and the reply came within 49ms.

## A failed open blocks

A failed `SimConnect_Open` returns `E_FAIL`, −2147467259, and the thread that called it waits until it does.

- **On 2026-10-21, that took 4.5 seconds:** 4.50 to 4.53 in the three we timed. With a try due every 2 seconds, one came about every 6.
- **On 2026-11-11, the same PC was faster.** 30 tries failed in 60 seconds, so each took under 2 seconds. The other PC that day had one about every 6 seconds again.

So count on 4.5 seconds, and open the connection on a thread that has nothing urgent to do. A program that also watches the sim's process on that thread hears of its end late: when the sim crashed on 2026-10-21, the news came only once the open under way had failed.

## Between the open and the reply

Nothing arrives from the sim in this gap, but calls made in it return `S_OK` and take effect:

- **A place in line for masking.** On 2026-10-09, a program took a notification group at the highest maskable priority during the gap. Once the pilot was flying the PA-24, that group [was ahead of the aircraft's own](how-does-a-program-get-its-mask-ahead-of-an-aircrafts.md).
- **Subscriptions** to the sim's events, made in the gap, reported the main menu's first aircraft and the flight after it.
- **Writes to a module inside the sim.** All 178 made in the gap arrived, the slowest answered 37.6 seconds later.

None of that program's 66 calls was refused. So a program can set everything up as soon as the open succeeds, and should, if it wants to be ahead of the first aircraft: the main menu loaded one 16 seconds after the reply. The reply is the sign that the sim is answering. The main menu itself was up 8.5 and 10 seconds after it in the two boots of 2026-11-11.

**A module inside the sim may come up much later than the reply.** Dual Input's was first heard 90 seconds after it on 2026-10-21, 7.4 seconds after on the same PC on 2026-11-11, and at once on the other PC that day. So a program that waits for its own module shouldn't take the first minute or two of silence for a fault.

## Does an event wake a client that waits?

Yes. `SimConnect_Open` takes a Windows event, and SimConnect sets it when a message is waiting, so a program can sleep on it instead of asking over and over.

- **It nearly always worked.** On 2026-10-21, a program slept on the event with a 2ms timer beside it. Of 1,298 messages in 22 minutes, the timer found 3 and the event the rest. In a busy minute on 2026-11-11 it was 20 of 22,021, and on the other PC 69 of 9,085.
- **One wake can bring several messages,** so read until there are none left.
- **Keep a slow timer as well.** We don't know whether the event was missing for those few, or whether the timer just got there first, and the SDK doesn't say when the event is set.

Dual Input tries every 2 seconds, on a thread that does nothing but talk to the sim: [how the core connects to the sim](../how-it-works/how-does-the-core-connect-to-the-sim.md).

## What isn't known

- **Why a failed open takes 4.5 seconds on some boots and under 2 on another.** It was the same PC and the same version of the sim. Logging how long each try takes, over several boots, would show what it goes with. The core logs each failed open at its debug level.
- **Whether the event is ever really missed.** A run with no timer, comparing what arrived with what a second connection heard, would settle it.
- **The Microsoft Store's edition.** We've timed only our own boots, on Steam, and one other PC whose edition isn't recorded. Its core's log of one boot would do.

## Where to check

- **2026-10-21:** `experiments/areas/core/results/2026-10-21-stage-4-session.txt`, with every failed open and its time.
- **2026-10-09:** `p08-flight-2026-10-09-17-12-31` in `experiments/areas/architecture/results/`. The `.ndjson` has the times of the writes and their answers.
- **2026-11-11:** the first lines of `2026-11-11-flight-with-friends-pilot-b-core-log.txt`, from our development PC, and of `2026-11-11-flight-with-friends-pilot-a-core-log.txt`, from the other, both in `experiments/areas/flight-model/results/`. The `open:` number in "a connection to the sim opened" counts the tries.
- **At the menu:** `experiments/areas/architecture/results/p06-rust-simconnect-2026-10-08-19-39-04.txt`.
