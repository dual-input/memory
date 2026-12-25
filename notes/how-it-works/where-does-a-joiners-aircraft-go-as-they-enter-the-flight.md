---
title: Where does a joiner's aircraft go as they enter the flight?
about: [flight-model]
date: 2026-12-17
code: [src/features/flight-model/routines/src/follow.rs, src/features/flight-model/routines/src/pose.rs, src/features/flight-model/core/src/lib.rs]
---

To where the pilot flying's aircraft was 400ms earlier, in a single frame, from wherever it loaded and at any distance. A pilot on foot beside it goes along, so they keep their spot by the aircraft.

A pilot who enters a flight someone else is flying loads their own copy of the aircraft in their own sim. Dual Input's Go to, which the EFB app calls Join, starts them at the pilot flying's coordinates. The new pilot's PC then starts `Follow`, the routine in Dual Input's module inside the sim that freezes the aircraft and [draws it behind the pilot flying's](how-does-a-following-pc-draw-the-aircraft.md).

## Held, then placed at once

1. **Until a sample is old enough, `Follow` holds the aircraft where it loaded**, frozen, and sends no control events. It doesn't carry the aircraft's own motion on, as it does [at a handover](what-does-the-aircraft-do-as-control-passes.md), so an aircraft that loaded in the air waits there too.
2. **It writes the first pose it can draw at once**, wherever that is. That's once the pilot flying's first sample is 400ms old, a little over 0.4 seconds after `Follow` starts, once [the sample is taken](what-does-a-following-pc-do-with-a-sample.md). A sample can take about 2 seconds after the link between the two PCs comes up.
3. **From then on it follows** as on any following PC, easing only after a gap.

The core, Dual Input's main program on each PC, tells `Follow` which way to start each time it writes to it, from the write that starts it on. It eases in only when this PC was flying, following, or playing a recording just before. A pilot who enters the flight was doing none of those.

On the bench, a joiner 10m from the pilot flying's stand was drawn where it loaded, then on the stand, and nowhere between. A joiner 50km away was written at the pilot flying's pose in one frame.

## Why at once

The sim's Ready to fly screen shows the aircraft while `Follow` is already writing it. Until 2026-12-06, `Follow` eased a joiner within 1km over 3 seconds, so a crew member who loaded at the stand next to the pilot flying's watched their aircraft slide over during that screen, and one who started on a runway slid to the stand through trees. A move in one frame, while the sim is still getting the flight ready, isn't seen.

With Go to, the joiner loads at the pilot flying's coordinates, so the move is mostly a turn to the pilot flying's heading, plus however far the pilot flying moved while the joiner loaded.

## A pilot on foot beside it

The sim may stand a pilot who starts on foot beside the aircraft where it loaded. Turning the aircraft to the pilot flying's heading could then swing it onto them. On 2026-12-06, a turn from 111° to 300° put a 58P's left wing and engine over a joiner, who then couldn't walk.

So as `Follow` first places the aircraft, it moves the pilot's avatar, the character they walk as, by the same turn and shift. The avatar stays as far ahead of the aircraft and to its side as it stood. `Follow` writes only the avatar's latitude and longitude, in the same frame as the aircraft's pose. Its altitude stays, and so does the way it faces, since a write of an avatar's heading barely turned it. A pilot who faced the aircraft can end up facing away from it.

It moves the avatar only if both are true:

- **The avatar stands within 100m of the aircraft.** An avatar farther off isn't beside it, since even an A380's wingtip is only 40m out. A place read wrong could carry the pilot far off. In the one run that logged it, in the 58P on 2026-12-17, the sim gave the avatar's new place during the Ready to fly screen, 0.4 seconds before Dual Input moved it (`experiments/areas/avatars/results/p48-joiner-place-2026-12-17-17-48-41.txt`).
- **The placement moves the aircraft 100m or less**, as Go to's does. A longer move, to another stand or airport, would carry the pilot at their old altitude, which there could be under the ground or above it. So they stay where they stand.

It moves a seated pilot's avatar too, since that avatar, parked in the aircraft, keeps its spot in it the same way. Only this first placement moves the avatar. A write at once after a long gap, or a handover, leaves it where it is.

**Measured** on 2026-12-17 in the 58P at San Francisco: the sim stood the avatar 3.04m behind the aircraft's reference point and 1.68m to its left. In the frame that turned the aircraft to 300°, the write moved the avatar 7.04m, to 3.03m behind and 1.68m left, and the sim left it there as the flight started. The pilot still couldn't walk that day, for another reason: the freeze reached the pilot instead of the aircraft. That was [fixed the same day](../changes/2026-12-17-a-crew-member-on-foot-can-walk.md), and with the fix the pilot walked freely.

## A playback's start

[A playback of the profile extension's recorder](how-does-a-playback-fly-the-recorded-path.md) starts the same way. Its first sample is stamped a little over 400ms back, so `Follow`'s first frame finds it old enough to draw. The aircraft goes to where the recording starts at once, and an author on foot beside it goes along.

## Not known yet

- What a very long move does to the joiner's sim. A pilot who loads on another continent, without Join, is still moved in one frame, and the sim then has all the scenery there to load, which could stall it or fill its video memory (unverified). The longest move we've made in the sim, [50km](../findings/how-closely-does-a-following-58p-keep-to-the-flying-aircraft.md), didn't stall it. Moving a parked aircraft to an airport on another continent would settle it.
- Whether `Follow` places the aircraft late after the pilot loads a second flight. In two sessions on 2026-11-11, before this way of starting, the aircraft read 180m and 202m from the pilot flying's, about 1.5 seconds of flight where the delay accounts for 0.4. The script read the two aircraft up to 1 second apart, which may be the rest.
- Whether moving a seated pilot's avatar leaves them as they were. Go to's starts with engines running and in the air, both seated, are meant to check it.

## Where to check

- In `src/features/flight-model/routines/src/tests.rs`: `a_joiner_is_held_where_it_loaded_then_written_at_the_pf_at_once_50km_or_10m_away`, `a_joiner_on_foot_beside_the_aircraft_keeps_their_spot_through_the_placements_turn`, and `before_its_first_sample_a_pilot_entering_the_flight_is_held_where_it_loaded`.
- `put_back` in `src/features/flight-model/core/src/lib.rs`, for a playback's first sample.
- The avatar's move in the sim: `p48-joiner-place-2026-12-17-17-48-41.txt` in `experiments/areas/avatars/results/`.

## History

- 2026-12-06: A joiner's PC carried its aircraft's own motion until the first sample was old enough, then eased it onto the pilot flying's over 3 seconds if it was within 1km, and wrote it at once only past that. A pilot on foot stayed where the sim stood them.
