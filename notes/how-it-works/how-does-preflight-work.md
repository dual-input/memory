---
title: How does preflight work?
about: [session/preflight]
date: 2026-11-24
code: [src/platform/session/src/preflight.rs, src/platform/session/src/members.rs, src/engines/messages/src/session.rs, src/platform/routine-host/src/hold.rs, src/platform/sim-service/src/module.rs]
---

Every pilot's aircraft is held still until the whole crew is ready, and then a 3-second countdown starts the flight. The PC of the pilot flying decides when each step comes, and the other PCs follow it.

How pilots use it is in the docs, in [Preflight](https://docs.dualinput.app/pilots/preflight), and what they see is in [what the Session tab shows in preflight](../decisions/what-does-the-session-tab-show-in-preflight.md).

## The four phases

On each PC, the work is done by the core, the Dual Input program that runs beside the sim. The core of the pilot flying writes down two things that [every core holds a copy of](how-do-the-cores-agree-on-the-sessions-state.md): the session's aircraft, and which phase preflight is in.

| Phase | When it starts | What happens in it |
| --- | --- | --- |
| No aircraft | The session starts, or the pilot flying leaves the flight with nobody else in it | Nothing is held. The crew waits for the pilot flying to load an aircraft |
| Running | The pilot flying has loaded an aircraft on the ground | Each pilot's aircraft is held still once they're in the flight |
| Countdown | Everyone who counts is ready | 3 seconds pass, with the aircraft still held |
| Ended | The countdown runs out, or the pilot flying's aircraft was in the air when it was loaded or the session started | The pilot flying's aircraft is let go, and the cockpits start to sync |

A pilot is [in the flight](when-is-a-pilot-in-the-flight.md) while their sim has the session's aircraft loaded, and is flying or waiting at the Ready to fly button. The session's aircraft is the one the pilot flying has loaded. Until preflight ends, they can go back to the menu and load another, as long as nobody else is in the flight. After that, it stays the same for the rest of the session.

**There's no preflight in the air.** An aircraft the sim holds still [goes on building up speed](../findings/what-does-a-frozen-aircraft-still-compute.md), so holding one in the air would go wrong. The core asks the sim once whether the aircraft is on the ground, and if it isn't, preflight ends at once.

**Preflight runs once in a session.** The exception is [a core that crashed and came back alone](how-does-a-restarted-core-rejoin-its-session.md), or a crew whose cores all did.

## Who has to be ready

Everyone in the session counts, even a pilot who's still at the main menu. So the flight waits for them too, and someone who joins during the countdown stops it.

A pilot is ready when all of these are true:

- they've pressed Ready;
- they're in the flight;
- the pilot flying's connection to them is up.

**Ready can be pressed** only in the flight, while preflight is running. With a profile loaded, the file that says what syncs in the aircraft, it also waits until [the aircraft has settled](when-does-an-aircraft-count-as-settled.md), about 30 seconds after the pilot clicks Ready to fly in the sim.

**Ready is cleared** when the pilot un-readies, leaves the flight or the session, or loses the connection to any other member. A lost connection clears it on both of its ends, so after one, both pilots press Ready again.

## The countdown

It starts as soon as the last pilot is ready. If anyone stops being ready before it runs out, preflight goes back to running, and the next countdown starts from 3 seconds again. An un-ready that reaches the pilot flying's PC after the 3 seconds is too late, and the flight starts.

On the bench, which runs several cores on one PC without the sim, preflight ended on two cores 0.6ms apart (2026-10-24, `experiments/areas/session/results/2026-10-24-stage-9-whole-bench.txt`). Between two homes, the time a message takes to cross comes on top.

## Going without someone

By default, the crew waits for a pilot who drops out. A pilot who's ready can choose Go without instead, which takes the missing pilot out of the count for everyone. It's offered for a pilot who isn't in the flight, including one who hasn't loaded in yet, and for one whose connection is lost.

- **If they come back before the flight starts,** their aircraft is held like the others, but they still don't count. The flight can start without their Ready.
- **If they come back after it started,** they skip Ready and [catch up](how-does-a-catch-up-run.md), as a pilot who joins late does. If only their connection was lost, their aircraft stays held until it's back.

They count again if they leave the session and join it again. They also do if the pilot who went without them leaves it, or if that pilot's core crashes and comes back.

**The crew can't go without the pilot flying.** A pilot flying whose connection is lost [keeps control](who-flies-and-when-does-control-pass.md), so the others wait for them, or leave and start a new session. If the pilot flying leaves the flight instead, control passes to another pilot in it, and preflight goes on in the same aircraft.

From the other end of a lost connection, the pilot flying can go without the pilots they've lost, and start the flight.

## What holds the aircraft still

Dual Input's module, the part of it that runs inside the sim, [freezes](../../parts/sim/freezing.md) the aircraft's position, altitude, and attitude. It does so through a routine named `Hold`, which runs on every PC whose pilot is in the flight, the pilot flying's included, from the moment their sim reaches the Ready to fly button.

The other pilots' aircraft are also [placed where the pilot flying's is](when-does-a-pc-lead-and-when-does-it-follow.md#in-preflight), by another routine that goes on after preflight. So when `Hold` ends, only the pilot flying's aircraft is free to move.

`Hold` also ends when the pilot leaves the flight or the session. What lets the aircraft go if Dual Input crashes is in [why our module writes the following aircraft](../decisions/why-does-our-module-write-the-following-aircraft.md).

**In the sim,** with one pilot hosting alone in a Baron 58P, all three freezes were on 10 seconds into the flight, and off 3 seconds after preflight ended (MSFS 2024 SunRise 12.2.282174.999, 2026-10-24, `experiments/areas/session/results/2026-10-24-stage-9-sim-session.txt`). In the run before that, `Hold` had frozen nothing, though the bench had passed: our module never read what the core wrote to it, and the bench runs the routine without that connection. So after a change to how `Hold` reaches the sim, try it there too, with `node tools/sim/session.ts`.

**A held aircraft isn't still inside.** Held in the middle of a taxi by a test program, an aircraft's turn coordinator went on following the rudder. Parked, where preflight usually starts, its speeds start at 0.

## When the flight starts

As each core first sees that preflight has ended, it ends its `Hold` and tells its features. The PCs of the pilots who aren't flying then [catch up](how-does-a-catch-up-run.md) with the pilot flying's cockpit. Until then, nothing a pilot does in the cockpit reaches the crew, and nobody can take control.

A pilot who joins later finds preflight already ended, so they're never held and never asked for Ready.

## Why one PC decides

If each PC ran its own countdown, an un-ready could reach one before its 3 seconds were up and another after, and the flight would start for only part of the crew. So we decided on 2026-10-16 that only the pilot flying's PC runs it.

It means preflight can't end without a pilot flying. So one who leaves the session before it ends passes control to another member, even if nobody else is in the flight yet. The cases where that can still go wrong are [known limits of control](who-flies-and-when-does-control-pass.md#known-limits).

## In the code

- In `src/platform/session/src/preflight.rs`, `run` is the pilot flying's part: it sets the aircraft and the phase. `counted` and `ready` say who counts and who's ready, `count` starts and stops the countdown, and `COUNTDOWN` is its length. `go_without` is Go without, `hold` starts and ends `Hold`, and `ended` raises `PreflightEnded` once.
- `Phase` in `src/engines/messages/src/session.rs` names the four phases.
- Ready has two guards, checks that can refuse it: `own_guard` in `preflight.rs`, and `settled` in `src/features/state-sync/core/src/lib.rs`.
- `link_lost` and `flight_changes` in `members.rs` clear Ready.
- `node tools/bench.ts session` has cases for a wrong aircraft loaded first, the countdown and an un-ready in it, a connection lost during it, a sim that crashes, going without a pilot, and a pilot flying who leaves.

## History

- 2026-11-24: Preflight never ran a second time. After a crash, a core back alone, or a crew whose cores had all restarted, had [nobody flying](how-does-a-restarted-core-rejoin-its-session.md), so nothing started it again.
