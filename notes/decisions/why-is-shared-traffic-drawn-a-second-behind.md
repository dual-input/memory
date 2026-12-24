---
title: Why is shared traffic drawn a second behind?
about: [traffic, sim/objects]
date: 2026-10-17
rests_on: [do-traffic-copies-move-smoothly, how-late-do-packets-run-through-the-relay-on-a-lossy-connection, what-holds-an-object-still-in-a-moving-aircraft]
code: [src/features/traffic/routines/src/lib.rs, src/engines/object-mirror/src/playout.rs, src/features/traffic/core/src/host.rs, src/features/traffic/core/src/receive.rs]
---

So that the next position is there before it's needed. The positions are read half a second apart, and over a bad connection one can arrive another half second late.

One pilot in a session can share their AI traffic, the other aircraft that the sim or an add-on flies around them. Every other pilot's PC then creates a copy of each aircraft in its own sim and moves it along the positions it receives. [How does a PC show another pilot's traffic?](../how-it-works/how-does-a-pc-show-another-pilots-traffic.md) has how that works. This note has the three choices behind how a copy moves: how often the originals are read, who moves the copy, and how far behind.

Much of it was settled by what we'd measured in our fork of FS Copilot, another developer's shared-cockpit app, where we first built traffic.

## Why the traffic is read twice a second

Twice a second was the slowest rate we tried in our fork at which the copies still moved evenly. Once a second, a copy now and then stopped at the end of what it had received. Once every two seconds, copies stalled, and ran 2 seconds behind.

## Why a copy is frozen and moved every frame

In our fork, we scored how unevenly each copy moved from frame to frame. 0 is perfectly even, and around 1 is standing still and then jumping ([the finding](../findings/do-traffic-copies-move-smoothly.md)):

| How the copy was moved | Score |
| --- | --- |
| Frozen, and written every frame | 0.17 |
| Not frozen, given a position and speeds twice a second, with the sim moving it in between | 0.50 |
| Frozen, and written 20 times a second, in a sim running at about 33 frames a second | 1.65 |

- **Left unfrozen, the sim moves the aircraft too.** On the ground, that worked against what we wrote for any aircraft created standing still.
- **Once [frozen](../../parts/sim/freezing.md), a copy moves only when it's written.** Written less often than the sim draws, it moves in some frames and stands still in others. So it has to be written in every frame.

Dual Input's own copies scored 0.16 in the sim on 2026-11-15.

## Why our module moves it, and not the core

The core, the Dual Input program on each pilot's PC, runs outside the sim. The writes are made by `Traffic`, a routine in Dual Input's module, which runs inside the sim as part of each frame.

- **From outside, it's a lot of calls.** With 130 copies at 60 frames a second, it would be up to 7,800 calls into the sim every second. Each could go out only after the sim had told the core about the frame, and the core had taken its turn at it.
- **From outside, a write can come late.** When we moved an object in the cabin of a flying aircraft from outside the sim, it lagged and stuttered. From a module inside, it kept up ([the finding](../findings/what-holds-an-object-still-in-a-moving-aircraft.md)). A copy flies in the open and not in a cabin, so this points the same way without proving it.

Smoothness alone didn't decide it. Our fork wrote its copies from outside, on each frame, and that's the 0.17 above.

**Chosen over** writing the copies from the core at each frame, which the first plan had.

## Why a full second

Take a copy that has just reached one reading. To move on, it needs the next, which was read 500ms later. Drawn 1 second behind, that reading has another 500ms to get here.

The 500ms is for bad connections. Through a relay, the server that passes packets on when two PCs can't connect directly, a lost packet arrives late instead of never. With 3% of packets lost on the way to a far relay, the slowest one in a hundred came 534ms late ([the finding](../findings/how-late-do-packets-run-through-the-relay-on-a-lossy-connection.md)).

If the next reading still isn't there, the copy goes on along its last line for up to half a second. That covers one missing batch of readings without a pause, and two in a row show.

**Chosen over** the delay our fork used, the time between readings plus 200ms, about 0.7 seconds in all. It left 200ms for a late packet.

**What it costs.** On a PC that follows, the crew's own aircraft is drawn 0.4 seconds behind the pilot flying ([why](why-does-a-following-aircraft-trail-by-400ms-and-ease-over-3s.md)), so the traffic around it is 0.6 seconds older. On the pilot flying's own PC, when another pilot shares, it's a full second older. Between AI aircraft that doesn't show, since they're all equally late. It shows where traffic and the crew's aircraft meet: on a PC that follows, a tug pushing the crew back at 2 to 3 knots would sit 0.6m to 0.9m away from the nose gear (worked out, not seen).

## Why a copy that goes quiet is removed but not forgotten

A parked aircraft is sent only every 5 seconds. A copy that hears nothing for 15 seconds, three of those, is removed, but the PC remembers which aircraft it was. If it forgot, a parked aircraft whose readings were lost on the way would be gone for the rest of the session, since what it is gets sent only once. Now its next reading brings it back.

## Why the crew's traffic packs aren't compared

A traffic pack is an add-on with the airliners that AI traffic uses. If one pilot lacks a pack, some copies can't be shown, and that pilot has to be told. Dual Input counts the copies that couldn't be shown, and the aircraft that came from somewhere else. That catches a problem by what it does, whatever caused it. So [the match check](../how-it-works/what-does-the-match-check-compare.md), which compares the crew's setups before a flight, has nothing about traffic. Where the counts show, and why there, is in [what do the Traffic and ATC audio tabs show?](what-do-the-traffic-and-atc-audio-tabs-show.md)

Each pilot can also see which packs their own PC has. Dual Input knows them by the names of their folders, which packs rarely change. The other way was to look up which package each shared aircraft comes from. On our development PC, that meant reading 2,690 files.

## Where to check

- `DELAY` in `src/features/traffic/routines/src/lib.rs`, `CARRY` in `src/engines/object-mirror/src/playout.rs`, `POLL` in `host.rs`, and `STALE` in `receive.rs`.
- The rates and the table's scores are from our fork (FS Copilot fork, `record/traffic-atc/docs/build/log.md`, "Jitter measured, not eyeballed", and `record/traffic-atc/docs/01-design.md`, "Driving").
- 0.16 is in `experiments/areas/traffic-atc/results/p03-sim-session-2026-11-15.txt`.
