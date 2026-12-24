---
title: How does a playback fly the recorded path?
about: [profile-extension/recorder, flight-model]
date: 2026-12-06
code: [src/features/flight-model/core/src/lib.rs, src/features/flight-model/routines/src/follow.rs, src/platform/tape/src/lib.rs]
---

Dual Input freezes the author's aircraft and places it along the recorded positions, frame by frame, the same way it moves a crew member's aircraft in a shared flight. The sim flies it again once the playback ends.

A playback is what the [recorder](../../parts/profile-extension/recorder.md) does at Play: it repeats what the author of an aircraft's profile did in the cockpit, as if another pilot had done it. The [other note on playbacks](how-does-the-recorder-play-a-recording-back.md) covers the switches and knobs. This one is about where the aircraft goes.

## The two routines it uses

In a shared flight, two routines of [the flight model](../../parts/flight-model.md) run inside the sim. `Lead` runs on the PC of the pilot flying and [reads the aircraft](how-does-the-flying-pc-read-its-aircraft.md) about 20 times a second. `Follow` runs on the others and [draws their aircraft](how-does-a-following-pc-draw-the-aircraft.md) along those readings, called samples. The recorder uses both on one PC, one after the other.

**While recording,** `Lead` runs as it always does for the pilot flying. Each sample it would send to the crew also goes to the recorder. If the sim is paused, the last sample is sent again every 50ms, so a pause plays back as the aircraft standing still.

**From Play to the end,** `Follow` runs in place of `Lead`, though the author still has control ([why](../decisions/why-does-a-playback-arrive-as-another-pilots-changes.md)).

## From Play to the end

1. **The aircraft goes back at once.** `Follow` starts on the recording's first sample, stamped 450ms in the past so that it's old enough to draw right away. In one frame the aircraft is frozen where it was at Record, however far that is. An author standing beside it [goes along](where-does-a-joiners-aircraft-go-as-they-enter-the-flight.md) if the move is 100m or less.
2. **It waits there** while the rest of the cockpit is put back.
3. **It flies the path.** Each sample arrives at its recorded time, with its stamp moved on by the time between the recording and the playback. `Follow` draws 400ms behind the samples, [as it always does](../decisions/why-does-a-following-aircraft-trail-by-400ms-and-ease-over-3s.md), so the aircraft runs 400ms behind the played switches and knobs. The last 400ms of the path are never drawn.
4. **The sim takes over.** When the playback ends or is stopped, `Follow` ends, the aircraft is let go, and `Lead` starts again. The aircraft flies on from where it is, at the speed it had in the recording.

On the test bench, the aircraft kept [within 0.3m of its recorded path](../findings/how-closely-does-a-playback-follow-the-recording.md).

## What the author notices

- **Their yoke, pedals, and brakes do nothing during a playback.** The aircraft is frozen, and `Follow` moves its controls as they were recorded.
- **They need to be ready to fly at the end.** The aircraft flies on with the controls wherever the author's hands hold them.
- **The autopilot may jerk at the end.** One that's engaged while the aircraft is frozen keeps trying to steer it, and its effort builds up. The aircraft can then roll or trim suddenly when it's let go, as [the 58P does after a handover](../findings/what-happens-to-the-58ps-autopilot-while-it-follows.md).
- **Fuel and running engines don't go back.** [A sample](what-does-a-flight-model-sample-carry.md) holds only the position, attitude, speeds, control surfaces, and toe brakes. Anything else goes back only if the profile syncs it.

## How a feature gets its messages recorded

Samples don't travel in the cockpit stream, which carries the crew's switch changes, so the recorder wouldn't see them by itself. A feature with messages of its own registers their channel with `tape`, the recorder's unit in the core, Dual Input's main program. The flight model is the only one that does.

- `.taped(channel, f)` registers it. `f` gets each message back at its recorded time during a playback, with `shift`, the time to add to its stamps.
- `cx.tape().take(channel, &message)` hands over each message as it's sent. `tape` keeps it only while a recording runs.
- `Tape::first(channel)` gives the recording's first message, to put things back from.
- `Tape::playing()` says whether a playback runs, the putting back included, and `PlaybackChanged` is raised when that changes.

## One case nobody has measured

If the cockpit already matches the recording at Play, there's nothing to put back, and the first played sample can reach `Follow` in the same frame as the sample that puts the aircraft back. Both should arrive, since [a module once got 180 writes to one slot in a single frame](../findings/how-fast-does-a-value-cross-between-a-module-and-a-program.md), though nobody has tried two that the core makes back to back. If the second replaced the first, the aircraft should hold still for up to about 0.4 seconds and then go to the start of the path at once. That's from reading the code. It hasn't been seen.

A recording too short to hold a sample leaves the aircraft frozen where it is until the playback ends.

## In the code

In `src/features/flight-model/core/src/lib.rs`, `settle` picks the routine, `put_back` stamps the first sample, `replayed` moves the others' stamps, and `send` hands samples to the recorder. The test `a_played_sample_moves_by_the_shift_and_the_first_is_old_enough_to_draw_at_play` covers the stamps. The path is flown in the bench scenario `tools/bench/scenarios/tape.ts`.

## History

- 2026-12-06: In the unmeasured case above, `Follow` would have carried the aircraft on as it was moving for 400ms, then slid it onto the path over 3 seconds, unless it was over 1km away. We had accepted that without checking for it in the sim. `Follow` now places the aircraft at once at a playback's start, as it does for a pilot entering the flight.
