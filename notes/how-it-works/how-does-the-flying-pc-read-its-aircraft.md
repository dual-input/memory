---
title: How does the flying PC read its aircraft?
about: [flight-model]
date: 2026-11-11
code: [src/features/flight-model/routines/src/lead.rs, src/features/flight-model/core/src/lib.rs]
---

A routine called `Lead`, in Dual Input's module inside the sim, reads the aircraft about 20 times a second and stamps each reading with the time of the sim frame it was read in. The core, Dual Input's main program on the same PC, sends each reading to the rest of the crew as a [sample](what-does-a-flight-model-sample-carry.md), and hands it to the recorder too.

`Lead` runs on the PC of the pilot flying while that pilot is in the flight, preflight included, unless a recording of the profile extension plays back. When control passes, the core ends it and starts `Follow`, the routine that places a following aircraft, and the new pilot flying's PC starts its own `Lead`. It keeps running through a profile's unload, since [the flight model](../../parts/flight-model.md) loads no profile.

## How often it reads

`Lead` reads in the first frame at or past each 50ms mark, so it averages 20 readings a second at any frame rate above 20 frames a second. If a frame comes 50ms or more after a mark, the marks start again from that frame, rather than reading in every frame until they catch up.

Why 20:

- **It's enough.** The following PC draws the aircraft 400ms behind, so 20 a second puts 8 samples in that time. A straight line between two samples 50ms apart strays about 1mm from a standard-rate turn at 150 kt.
- **More would cost for nothing.** A sample in every frame would send about 4 times the packets.
- **It's what the network work measured.** The tests of how Dual Input's traffic between PCs holds up under loss ran 20 a second.

In the sim on 2026-11-11, the following PC's core wrote `Follow`'s slot 250 times in 10 seconds: 20 samples a second, plus the 5 a second the core writes to every routine's slot to keep it alive. With `Lead` running, the module's whole update took about 42µs a frame at the median.

## Why each reading is stamped inside the sim

Each reading's stamp is the frame's time, on the core's own clock, which the module keeps an estimate of: [How does our module know the core's time?](how-does-our-module-know-the-cores-time.md) has how. So a reading that reaches the core late still says when it was read, and the following PC draws the aircraft where it really was at that moment.

The other way was for the core to read the aircraft through SimConnect, the sim's interface for outside programs, and stamp each value as it arrived. On 2026-10-09, a value our module set in a frame reached the core through SimConnect 1.14ms later at least, 2.90ms later at the 99th percentile, and once 193ms later. At 150 kt, 193ms puts a sample 15m off the aircraft's path. The core would also get a reading every sim frame, about 89 a second in that flight, rather than 20.

This is the rule every message follows, [a stamp is taken when its value is read](../decisions/why-is-a-time-in-a-message-microseconds-on-the-senders-clock.md).

## How the core sends it

`Lead` hands each reading to the routine host, the part of the module that runs the routines, as its report. Once every routine's frame has run, the module writes it into `Lead`'s report slot, `DUALINPUT_REPORT_LEAD`, a piece of the sim's shared memory, and the sim tells the core each time the slot is set.

The core then:

1. **Drops what isn't a fresh report**: one from another slot, one of the wrong size, or one stamped before this `Lead` started. The report slot keeps its last report for the whole run of the sim, so a new connection might be handed an old one.
2. **Sends it to the crew**, on the channel for samples. A sample goes as a one-off packet, not on a stream that resends what's lost, and only the newest waits to go, since an older one is no use once a newer one exists.
3. **Hands it to [the recorder](../../parts/profile-extension/recorder.md)**, which keeps it while one of the profile extension's recordings runs, so a playback can fly the same path later.

Every report also goes into the core's own recording of its inputs, as everything the core takes in does, so a replay of a bug report checks what the flight model sent.

## While the flying pilot's sim is paused

While the sim on the flying PC is paused, the core sends the last sample again every 50ms, once no report has come for 100ms. Each repeat is stamped 50ms after the one before. So the following PCs keep getting samples at the usual pace, all in one place, and draw the aircraft standing still, rather than seeing a gap and carrying the aircraft on along its last path.

The core knows of the pause from the sim's `Pause_EX1` event. It doesn't matter whether the module keeps running in a pause, which hasn't been measured. If it does, `Lead` keeps reporting and nothing is sent again. The [time and pause](../../parts/sim/time-and-pause.md) part has more on the sim's pauses.

A flight load needs nothing of its own: a pilot flying who loads another flight leaves this one, and control passes.

## In the code

`Lead` is in `src/features/flight-model/routines/src/lead.rs`, and the variables it reads are in `vars.rs` beside it. In `src/features/flight-model/core/src/lib.rs`, `settle` starts and ends the routines, `on_sim` takes each report, `send` sends it to the crew and the recorder, and `through_a_pause` and `again` send the last sample again through a pause. The 50ms is `PERIOD`, in `src/engines/messages/src/flight_model.rs`.
