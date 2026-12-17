---
title: Which input events fire by themselves?
about: [aircraft/a220, sim/input-events]
date: 2026-09-04
evidence: measured
seen_on: ["MSFS 2024, version not recorded"]
---

On the Synaptic A220, 21 of its 464 [input events](../../parts/sim/input-events.md) do: they reported four times a second whether or not anyone touched the cockpit. Our records give the number but not the names.

An input event is the name an aircraft gives one of its controls, such as a switch or knob. Dual Input [subscribes to them](what-does-subscribing-to-an-input-event-report.md) to learn when a pilot moves something, so a report that nobody caused can look like a pilot's action.

## What was measured

| Aircraft | Subscribed to | Reports with nobody acting | Date |
| --- | --- | --- | --- |
| Synaptic A220 | All 464 | 21 input events, four times a second each | 2026-09-04 |
| A2A PA-24 | All 318 | None in a gap of about 145 seconds | 2026-10-05 |

The PA-24 test was made for another question, [whether the sim reports an input event twice](does-the-sim-report-an-input-event-twice.md). The gap is the wait between two of its steps.

## What it shows

- **A report isn't proof that a pilot did something.** It has to be judged by which control it names.
- **It depends on the aircraft.** The PA-24 was silent where the A220 wasn't.
- **A profile shouldn't sync one of these.** A profile is the file that lists what Dual Input syncs. An entry that follows presses would send one to the other cockpit at every report, all flight. An entry that follows a value would do the same if the value changes each time, since Dual Input skips a reading that's the same as the last.

If a profile includes one by mistake, Dual Input can catch it. An entry that keeps changing by itself while changes to it also arrive from another PC [stops syncing](../decisions/why-does-an-entry-the-aircraft-drives-stop-syncing.md) after 30 seconds.

## What isn't known

- **Which 21 they are, and why they fire.** To find them, subscribe to every input event on an untouched A220 and list the ones that report.
- **Whether their values change.** The record says only that they reported.
- **Other aircraft.** We have no count for any besides these two.

## Where to check

The A220 was measured with fsc-editor, our earlier tool for writing profiles. The finding is in that project's log, `docs/sim-vars/build/v1-log.md`, under 2026-09-04. This project's record repeats it in `record/learn/foundations/03-02-events-and-other-namespaces.md`. The PA-24's reports are in `experiments/areas/sync/results/p03-double-fire-2026-10-05-18-09-44.ndjson`.
