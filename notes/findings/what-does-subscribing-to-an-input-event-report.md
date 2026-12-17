---
title: What does subscribing to an input event report?
about: [sim/input-events, sim/simconnect]
date: 2026-10-09
evidence: measured
seen_on: [MSFS 2024 12.2.282174.999 for the PA-24 and not recorded for the rest]
---

Subscribing to an [input event](../../parts/sim/input-events.md), one of an aircraft's own controls, reports its value each time the control changes or is pressed. It doesn't report the value the control has when the subscription starts.

The call is `SimConnect_SubscribeInputEvent`, and each report carries the input event's hash (the number SimConnect knows it by), its type, and its value.

## What was measured

All on MSFS 2024:

- **Subscribing sends no current value.** This was found on the Synaptic A220 with fsc-editor, our earlier tool for writing profiles (2026-09-04).
- **Every step of a switch arrives.** As a pilot turned the Synaptic A220's taxi light switch through its positions, `OVH_LTS_TAXI` reported 2, 1, 0, 1, 2 (2026-09-04).
- **A push button can report the same value every time.** The A220's `AIRLINER_FCU_ALT_PUSH` reported 0 on every press, so the report itself is the only sign of the press. Nothing in the list of input events marks such a control.
- **Holding a control doesn't repeat it.** On the A2A PA-24, the starter was held three times (2026-10-05). The first two holds, of about 2.4 and 3 seconds, each reported one press and one release, with nothing in between. The third press was reported twice, one frame apart, and the recording ends without its release.

## Reports that aren't a pilot's action

- **Repeats.** On the PA-24, one flip of a switch often reports the same value twice, a frame apart: [does the sim report an input event twice](does-the-sim-report-an-input-event-twice.md).
- **Reports with nobody touching anything.** On the A220, 21 input events reported four times a second: [which input events fire by themselves](which-input-events-fire-by-themselves.md).
- **A burst before an aircraft change.** With the PA-24 loaded, all 318 subscribed input events reported their current values within 2 to 4ms. In the two changes measured, this came 4.1 and 8.2 seconds before the sim announced the new aircraft (2026-08-23).
- **Several reports from one knob.** Turning one radio volume knob on the PA-24 fired four input events.

## What Dual Input does with it

Dual Input reads each input event once with `SimConnect_GetInputEvent` as it subscribes, so it knows where the control stands (`input_ready` in `src/engines/sim-client/src/client.rs`). An entry that follows presses rather than a value leaves that first reading out, since it isn't a press.

A report carries the input event's own value, which can differ from the value sent to its preset. For an entry that follows presses, Dual Input therefore recognizes the report its own write causes [by name alone](../how-it-works/how-does-the-engine-tell-a-pilots-change-from-its-own-write.md). For an entry that follows a value, it compares the report with the value it expects to read back.
