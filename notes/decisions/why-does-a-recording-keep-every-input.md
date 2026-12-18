---
title: Why does a recording keep every input?
about: [architecture/recording]
date: 2026-10-23
rests_on: [how-big-is-a-recording]
code: [src/apps/core/src/run.rs, src/platform/recording/src/lib.rs]
---

So that a replay runs every unit of the core and checks what every unit put out. The core is the Dual Input program on each pilot's PC, and its units are the pieces of it that each do one job, such as state sync or traffic. If any of them were left partly out of the recording, a replay would drift wherever a decision turned on an input it didn't have. So no unit is partly recorded, no input goes unrecorded, and no setting records less ([what a recording holds](../how-it-works/what-does-a-recording-hold.md)).

We decided this on 2026-10-21, numbered as decision 068, and on 2026-10-23 dropped the rules that had kept a partly recorded unit's drift from spreading, since nothing is partly recorded any more.

## What it was chosen over

- **A full and a minimal mode,** which v1's scope first offered pilots, to save disk space and upload time. A run recorded in the minimal mode would lack inputs, so it couldn't replay whole.
- **One mode that left out features' high-rate inputs,** such as traffic's positions and the flight model, read every few hundred milliseconds or every sim frame. Every platform crate that serves features then had to keep its own decisions off those inputs, and the first one we built, stage 4's sim service, broke that rule three times, as its code review found on 2026-10-21:
  - It drew each call's tag from one counter across units. A partly recorded unit made fewer calls in a replay, which shifted every later tag of every other unit.
  - Its 200ms timer, which writes each routine's feed to the sim again, started from whichever unit fed first. A partly recorded feature that fed first live, and later or never in a replay, shifted the service's later handles.
  - Our WASM module's unfreeze turned on whether any routine was live, which a partly recorded feature's feeds decided, such as flight-model sync's.
- **Reading less, to shrink the recording,** down to 13 MB an hour by reading traffic only as it changes, within 50km, once a second, and capping the flight model and the camera ([how big a recording is](../findings/how-big-is-a-recording.md)). But a recording is a debugging tool, and mustn't set traffic's radius or rate, or anything else a pilot feels.

## What it costs

Only disk space. v1 uploads nothing, and when a pilot reports a problem, we ask for the run's log first, and for the recording only when the log isn't enough ([why a bug report goes by hand](why-does-a-pilot-send-a-bug-report-by-hand.md)). A real flight with friends, with no traffic, recorded about 38 to 50 MB an hour, and p10's busy flight with traffic 42.6 MB, under a budget of 60 MB, so the 1 GB each PC keeps holds about 17 hours of busy sessions at that budget.

Nothing in a session reads a recording: catch-up, which brings a PC that fell behind back to the others' cockpit, takes its order from memory ([why that order](why-does-a-catch-up-use-the-order-values-were-first-taken.md)).

## History

- 2026-10-23: Rules kept a partly recorded unit's drift from spreading, though nothing was partly recorded any more. The kernel now draws every unit's handles from one counter and its random IDs from one generator, with no rule beside that.
- 2026-10-21: A recording left features' high-rate inputs out, and a unit could be marked partly recorded and a channel, sim call, core helper want, or job unrecorded. We had chosen that on 2026-10-16, judging p10's 45 MB an hour too much to upload after every flight or to keep several flights of. Stage 4's three bugs ended it, and that judgement stopped mattering once v1 uploaded nothing.
- 2026-10-16: v1's scope offered full and minimal recording, which decision 016 listed among the settings ([why the core keeps the settings](why-does-the-core-keep-the-pilots-settings.md)), and decisions 040 and 041 had even a minimal recording keep the cockpit stream, for catch-up and for a crashed core's return.
