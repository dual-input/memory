---
title: When does a PC lead, and when does it follow?
about: [flight-model]
date: 2026-12-06
code: [src/features/flight-model/core/src/lib.rs, src/platform/tape/src/lib.rs]
---

A PC runs `Lead` while its own pilot holds control and is in the flight, and `Follow` while its pilot is in the flight and someone else holds control. A playback of the profile extension's recorder runs `Follow` in place of `Lead`. A PC whose pilot is out of the flight runs neither.

`Lead` and `Follow` are the [flight model](../../parts/flight-model.md)'s two routines in Dual Input's module inside the sim. `Lead` [reads the flying aircraft](how-does-the-flying-pc-read-its-aircraft.md) about 20 times a second, and `Follow` freezes the aircraft and [draws it from those readings](how-does-a-following-pc-draw-the-aircraft.md), 400ms behind. The core, Dual Input's main program on each PC, decides which one runs, and starts and ends it.

| This pilot | Routine |
| --- | --- |
| Holds control, in the flight | `Lead` |
| In the flight, another pilot holds control | `Follow`, fed the pilot flying's samples |
| Holds control, in the flight, a playback running | `Follow`, fed the recording's samples |
| Out of the flight, or no control known yet | Neither |

"In the flight" means the pilot's sim is at Ready to fly or flying, in the session's aircraft, with the same folder and preset. Every core works this out the same way from the session's keys.

## When it's decided

The core looks again whenever the flight, control, the session, or the recorder changes: on the moments `FlightChanged`, `ControlPassed`, `SessionEnded`, and `PlaybackChanged`. Each time, it works out which routine the table calls for. If that's the one already running, for the same pilot flying, nothing happens. Otherwise it ends the routine it runs and starts the new one, in the same step.

Starting `Lead`, it asks for `Lead`'s reports, then feeds it. Any report stamped before that start is left out, since the report slot keeps its last report for the whole run of the sim.

Starting `Follow`, it feeds it with no sample at all, so the aircraft freezes before the first sample arrives. It forgets the newest stamp it took, and takes the network's estimate of the new pilot flying's clock offset as it stands, rather than easing toward it ([what a following PC does with a sample](what-does-a-following-pc-do-with-a-sample.md)).

Each feed also says how `Follow` begins: whether it eases in from the aircraft's own motion, or places the aircraft at once. It eases in only when this PC was already running one of the routines just before, as at a handover. [Why a following aircraft eases over 3s](../decisions/why-does-a-following-aircraft-trail-by-400ms-and-ease-over-3s.md) has why.

Ending a routine is the core writing an end mark into its slot, which the slot holds until the next feed. The module lets go of the freeze in the first frame no routine asks for it ([why our module writes the following aircraft](../decisions/why-does-our-module-write-the-following-aircraft.md)).

## In preflight

Preflight counts as in the flight, so both routines run through it. The pilot flying's PC runs `Lead`, and every other PC whose pilot has entered runs `Follow`. Preflight also holds every pilot's aircraft frozen, through a routine of its own, `Hold`.

When preflight ends, `Hold` ends while `Follow` goes on, so a following aircraft stays frozen throughout and never flies by itself for a frame. The bench checks this in `node tools/bench.ts flight-model`. The pilot flying's aircraft is let go as `Hold` ends.

### A pilot entering the flight

A pilot who enters the flight, at the start or as a late joiner, starts `Follow` from no routine. So `Follow` holds the aircraft where it loaded, and writes it at the pilot flying's place in one frame, once the first sample is 400ms old, however far that is. If the pilot's avatar stands within 100m of the aircraft, and the aircraft moves 100m or less, the avatar turns and shifts along with it, so a pilot who starts on foot keeps their spot beside it.

On the bench, a joiner that loaded 10m from the pilot flying's stand was drawn where it loaded, then on the stand, and nowhere between.

## At a handover

When control passes between two pilots, both PCs change routine on the same `ControlPassed`:

- **The PC that gave up control** ends `Lead` and starts `Follow`, easing in. Its aircraft carries on at its own speed, times the sim's [simulation rate](../../parts/sim/time-and-pause.md), until the new pilot flying's samples are 400ms old, for at most 2 seconds. Then it eases back onto their path over 3 seconds.
- **The PC that took control** ends `Follow` and starts `Lead`. Its aircraft is let go and flies on from the velocities `Follow` last wrote.

`Follow` takes no sample from the new pilot flying until the session's news that control passed has arrived. Each sample dropped before then is replaced by the next one.

An engaged autopilot on the PC that takes control can roll the aircraft and run its trim for several seconds after the handover, which is [a known limit](../findings/what-happens-to-the-58ps-autopilot-while-it-follows.md).

## With three pilots

A PC that goes on following through a handover between two other pilots still changes routine, since the pilot flying it follows has changed. It ends `Follow` and starts a new one, easing in, with an empty buffer for the new pilot flying's samples and their clock offset taken at once. Late samples from the old pilot flying are dropped, since they come from someone who no longer holds control.

On the bench, with three cores, the third aircraft followed the new pilot flying's path within 4m, including a turn north only that pilot's samples showed. Sync for more than two pilots is [still to be built](../items/sync-for-more-than-two-pilots.md), so this is only the flight model's part.

## Out of the flight

A PC runs neither routine while its pilot is at the main menu, in another aircraft, loading another flight, or out of the session, and before it knows who holds control. Any sample that arrives then is dropped, so a pilot out of the flight never has an aircraft frozen and moved.

A pilot flying who loads another flight leaves this one, so control passes to someone still in it, and the flight model needs nothing of its own for a load. Whenever the pilot flying leaves the flight, their PC passes control to a pilot still in it, whose PC starts `Lead`. With nobody else in the flight, they keep control.

## Through a profile's unload

`Lead` and `Follow` run on through a profile's unload, as long as the pilot stays in the flight. A test session's reload of the profile in flight makes one. The flight model loads no profile, and the core ends a feature's routines at an unload only if the feature marks its work in the sim as ending with the profile. State sync and avatars do. The flight model doesn't.

An unload does stop a playback that's running, so a PC drawing a recording goes back to `Lead`.

## During a playback

The profile extension's recorder, the platform unit `tape`, records what an author does in the cockpit and plays it back, so they can see another crew member's changes arrive. It works only while the author is alone in the session's flight, so they hold control.

- **While a recording runs,** `Lead` runs as usual, and the core hands the recorder each sample it sends.
- **From Play to the playback's end or its stop,** including the cockpit's being put back first, the core runs `Follow` in place of `Lead`. So the aircraft flies the recorded path while control stays with the author.
- **The first sample** goes in the feed that starts `Follow`, stamped a little more than 400ms before Play, so the first frame writes the aircraft back where it stood at Record, at once, with no ease. The avatar goes along, as for a pilot entering the flight.
- **The rest** arrive at their recorded times. They came from this PC, so they're on its clock already, and each moves on by how long after the recording the playback runs, with no clock offset.
- **When the playback ends or stops,** `PlaybackChanged` brings `Lead` back. A member joining the session stops a playback too.

## In the code

`settle` in `src/features/flight-model/core/src/lib.rs` makes every choice above, `start_lead` and `start_follow` start the routines, and `put_back` and `replayed` stamp a playback's samples. The test `a_played_sample_moves_by_the_shift_and_the_first_is_old_enough_to_draw_at_play` there covers the stamps. `Tape::playing` in `src/platform/tape/src/lib.rs` says when a playback runs.

## History

- 2026-12-06: `Follow` always eased in from the aircraft's own motion, also when a pilot entered the flight. A crew member who loaded at the stand next to the pilot flying's watched their aircraft slide over during the Ready to fly cutscene, and a joiner who started on a runway slid to the stand through trees.
- 2026-11-21: A profile's unload ended the flight model's routines along with every other feature's, and nothing started them again. That was harmless while a profile unloaded only as the pilot left the flight, but a test session's reload in flight would have ended `Lead` for good.
