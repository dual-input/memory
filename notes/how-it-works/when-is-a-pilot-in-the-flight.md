---
title: When is a pilot in the flight?
about: [session]
date: 2026-12-19
code: [src/platform/session/src/members.rs, src/platform/session/src/lib.rs]
---

While their sim has the session's aircraft loaded, and is flying or waiting at the Ready to fly button. Being in the session takes less: a pilot can be in it from the main menu, or with another aircraft loaded, and then they're in the session but not in the flight.

| | In the session | In the flight |
| --- | --- | --- |
| Starts | For the host, as they host. For a joiner, once their PC and a crew member's have exchanged their first messages | Once their sim reaches Ready to fly in the session's aircraft |
| Stops | When they leave, quit Dual Input, or have been out of reach for 30 minutes | When they go back to the main menu, load another aircraft or another flight, or their sim closes or crashes |

A session flies one aircraft: the one the pilot flying has loaded. It can change until [preflight](../../parts/session/preflight.md) ends, and not after. "The same aircraft" means the same folder and the same preset, the variant picked in the sim, ignoring upper and lower case. Until the session has an aircraft, nobody is in the flight.

## Who decides

Every PC works it out for itself, for every pilot, with the same function. Each pilot's core, the Dual Input program on their PC, tells the others what its sim is doing: at the menu, loading, flying, and in which aircraft. That's one of [the values the cores share](how-do-the-cores-agree-on-the-sessions-state.md). No core sends a yes or no about being in the flight, so two PCs with the same values can't disagree.

When a pilot's connection drops, the last thing their core said still stands. So a pilot who was in the flight still counts as in it while they can't be reached, until they've been gone for 30 minutes and [the others count them out](when-does-a-link-count-as-lost-and-how-does-it-come-back.md). In a crew of three or more, [that can reach too far](../items/counting-a-pilot-out-can-reach-too-far.md).

## What turns on it

- **Their cockpit.** What a pilot does in it reaches the crew only while they're in the flight and preflight has ended. Entering the flight after that starts [a catch-up](how-does-a-catch-up-run.md).
- **Control.** Only a pilot in the flight can take it, and it passes on when the pilot flying leaves the flight ([who flies](who-flies-and-when-does-control-pass.md)).
- **Preflight.** Ready can be pressed only in the flight, and only there is the aircraft held still.
- **The aircraft.** It [follows the pilot flying's](when-does-a-pc-lead-and-when-does-it-follow.md) only while its pilot is in the flight.
- **The profile,** the file that says what syncs in an aircraft, [loads](how-does-a-core-load-the-sessions-profile.md) as they enter the flight.
- **[The match check](what-does-the-match-check-compare.md)** compares only pilots who are in the flight.
- **[Pause and the simulation rate](how-do-pause-and-the-simulation-rate-stay-the-same.md)** follow the crew's only in the flight.
- **AI traffic** is read from, and shown in, the sims of pilots in the flight. ATC audio plays either way.
- **[Figures](../../parts/figures.md),** which are off unless a pilot turns them on: the figure of a pilot who leaves the flight [slumps and turns gray](what-does-a-figure-show-when-its-pilot-cant-be-reached.md).
- **[Join](how-does-join-set-up-a-joiners-flight.md),** on the pilot flying's row, is for a pilot who isn't in the flight yet.

The crew is told when a pilot who was in the flight leaves it, closes their sim, or crashes, and when they come back.

## With nobody in the flight, the session ends

Once preflight has ended, a session with nobody in the flight ends. We decided this on 2026-10-12, because control would otherwise stay with a pilot who has no aircraft, and there's nothing left to sync. It covers the last pilot going back to the main menu, everyone's sims crashing, and a crew that leaves to load another aircraft, who host a new session for it.

Each core sees this for itself and leaves the session. Before preflight ends, the session waits, with nobody in the flight or with no aircraft yet.

A core that has just joined or [restarted](how-does-a-restarted-core-rejoin-its-session.md) doesn't judge at once, since the first crew member it reaches may be the one at the main menu. It waits until it has heard from everyone it knows of, or for 10 seconds after the first. A pilot it can't reach still counts as flying if another member's core says they are.

## Why a pilot in another aircraft can join

We decided on 2026-10-16 that anyone with the code can join, whatever their sim is doing, and enters the flight once they load the session's aircraft. Two stricter rules were turned down:

- **Refusing everyone who's already flying** would make a pilot who was cut off for 30 minutes, or pressed Leave by mistake, quit their flight to get back in.
- **Refusing only pilots in another aircraft** would need the joiner to know the session's aircraft before they've joined.

## In the code

- `in_flight` in `src/platform/session/src/lib.rs` is the one function. `live_in_flight` beside it adds that preflight has ended.
- `flight_changes` in `members.rs` tells the other features, with `FlightChanged`, and `end_if_nobody_flies` ends the session. `HEAR_FROM_ALL` is the 10 seconds.
- The test `a_member_is_in_the_flight_in_the_sessions_aircraft_at_ready_to_fly_or_flying` is in `lib.rs`. `node tools/bench.ts session`, which runs several cores on one PC, has a case for a joiner who first reaches a pilot out of the flight.

## History

- 2026-12-19: A core judged from the first member it reached. A third pilot who first reached one still loading [left the session at once](../changes/2026-12-19-joining-a-crew-in-flight-no-longer-ends-the-session.md), though another was flying.
- 2026-11-01: A pilot in another aircraft also got a notification to load the session's. The crew list and Join say it now.
- 2026-10-16: A pilot in another aircraft couldn't join.
