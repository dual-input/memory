---
title: What does the 58P do by itself while it's frozen and moved?
about: [aircraft/baron-58p, sim/freezing]
date: 2026-10-03
evidence: measured
seen_on: [MSFS 2024 12.2.282174.999, bksq-aircraft-baronpro 0.1.1]
code: [experiments/areas/flight-model/p01-frozen-baron.mjs, experiments/areas/flight-model/p02-replay.mjs]
---

It takes its own wheel chocks away once it's written moving, it shakes the cockpit through an engine start without changing the attitude Dual Input writes, and it runs its own engine temperatures, which start apart from the pilot flying's and close only over minutes. Only the chocks fight back in a way state sync would see, since they're a switch in the profile.

On every PC but the pilot flying's, Dual Input [freezes the aircraft](../../parts/sim/freezing.md) and writes where it is each frame. The Black Square [Baron 58P](../../parts/aircraft/baron-58p.md) has code of its own that writes some of the same things, so the question was whose value wins. Reading its `model.base\BaronProfessional_Base_EXT.xml`, it sets `A:VELOCITY BODY X` and `Z` to 0 about 60 times a second while `L:bksq_WheelChocks` is set, and writes `A:PLANE BANK DEGREES` about 15 times a second during an engine start.

## Its wheel chocks

Parked, with the chocks in, frozen, and written rolling forward at 5 ft/s:

- `A:VELOCITY BODY Z` read 0 in the first frame, then 4.41 to 4.50 ft/s for 0.4 seconds, a little under what was written;
- at 0.47 seconds `L:bksq_WheelChocks` went from 1 to 0 with nothing writing it, and the speed read 4.58 to 4.80 ft/s after that;
- the position held within 0.06m of where it was written throughout.

So the chocks don't stop a following aircraft, but the 58P took them away itself once it was written moving.

**Why state sync would care.** State sync is the part of Dual Input that keeps the crew's switches the same. The 58P's profile syncs the chocks as an entry, `wheel_chocks`, that any pilot may change, and a change the aircraft makes by itself looks to Dual Input like one its pilot made. So a following 58P that pulled its own chocks would send that to the crew. Nobody has seen it happen in a shared flight, where the pilot flying's chocks would normally be out before it moves.

## Its engine-start shake

Frozen, with its attitude written every frame, through a start of the left engine: in all 356 frames with `A:GENERAL ENG STARTER:1` at 1, `A:PLANE BANK DEGREES` read back exactly what was written. The cockpit shook on screen all the same, the pilot at the sim saw.

So the shake reaches what the sim draws without changing the bank that SimConnect reads back. It doesn't move a following aircraft, and the following pilot still sees it.

## Its engine temperatures

The 58P runs an engine model of its own, in `L:BKSQ_` variables it works out from the sim's engine (read in its `model.base\BaronProfessional_Base_INT.xml`). A recorded flight was replayed into a frozen 58P whose engines had just been started, while the recording's had been warm:

| Reading | Off from the recording in the first fifth of the replay | In the last fifth |
| --- | --- | --- |
| The sim's left cylinder head temperature | 59°C | 6°C |
| `L:BKSQ_CHT_1`, the 58P's own, in its own units | 134 | 11 |

The replay ran 414 seconds. RPM, manifold pressure, and fuel flow tracked closely, as [the levers set them](what-does-a-frozen-aircraft-still-compute.md).

The profile doesn't sync the temperatures, since each aircraft works out its own. So on a following 58P whose engines started cold, the engine gauges disagree with the pilot flying's for minutes.

## Where to check

In `experiments/areas/flight-model/results/`:

- the chocks: `p01-frozen-baron-2026-10-03-09-18-08.txt`, the step "frozen, chocks in, rolling at 5 ft/s";
- the engine start: `p01-frozen-baron-2026-10-03-09-26-18.txt`;
- the temperatures: `p02-replay-replay-2026-10-03-09-52-02.txt`.

The chocks entry is in the profile's test copy, `tools/test-profiles/aircraft/bksq-baronpro.yaml`.
