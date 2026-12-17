---
title: Does the sim report an input event twice?
kind: finding
about: [sim/input-events, aircraft/pa-24]
date: 2026-12-17
evidence: measured
seen_on: [MSFS 2024 12.2.282174.999]
code: [experiments/areas/sync/p03-double-fire.mjs]
---

Yes, often but not always, in the one aircraft we've measured, the A2A PA-24 Comanche.
An input event is the sim's name for something a cockpit control does, such as a switch being flipped, and Microsoft Flight Simulator 2024 reports each one to programs that ask, such as Dual Input.
Every second report we timed against the sim's frames had the same value and came exactly one frame after the first.

This matters because Dual Input repeats one pilot's presses in the other pilot's cockpit, so it has to [drop the second report](how-is-an-input-event-reported-twice-filtered.md).

## What we measured

On 2026-10-05, in version 12.2.282174.999 of the sim, we listened to all 318 of the PA-24's input events while a pilot used the cockpit, and counted the sim's frames:

| What the pilot did | Frames a second | Reported twice | Time between the two |
| --- | --- | --- | --- |
| Flipped switches | 31 | 7 of 9 events | 32ms to 34ms |
| Flipped six of them back | about 31 | 6 of 6 | 32ms to 61ms |
| Flipped the first seven again, with the frame rate capped | 21 | 7 of 7 | 49ms to 50ms |
| Held the starter three times | 20 | 1 of 5 | 51ms |

- **The two switch events reported once** were named `ELECTRICAL_CIRCUIT_36` and `ELECTRICAL_CIRCUIT_37`, probably circuit breakers, and came in the same frame as each other.
- **The starter's first two holds**, about 2.4s and 3s long, gave one report for each press and each release, with no repeats in between. The third press was reported twice, and the recording ends without its release. The script asked for two holds with a key and then one with the mouse, so the third was probably the mouse.

Earlier measurements, from the log of an older project, fsc-editor, agree:

- On 2026-08-18, each of six PA-24 switches was reported twice, 25ms to 55ms apart.
- On 2026-08-23, 52 of 53 pairs of matching reports came within 40ms. The other was a real repeat, a knob dragged back through the same value 261ms later. Nobody noted the frame rate.

## What we don't know

- **Why it happens**, or why some events are reported only once.
- **Whether other aircraft do it.** A session in the Synaptic A220 on 2026-11-09 has a passing check named "an input event reported twice goes out once", but it only shows that one press was sent once. It didn't record how many times the sim reported it.
- **What happens below 20 frames a second.**

A comment in `src/engines/sync-engine/src/events.rs` says the sim reported each of the PA-24's input events twice. The recording shows that some came once.

The probe is `experiments/areas/sync/p03-double-fire.mjs`, with its results in `results/p03-double-fire-2026-10-05-18-09-44` beside it. The `.txt` summary leaves out the second row of the table, which is only in the `.ndjson`.

## History

- 2026-12-17: It said a held key is reported once, and that the A220 reports twice too. The PA-24's recording has one of three held presses twice, and the A220's session shows one press sent once, with no count of the sim's reports.
