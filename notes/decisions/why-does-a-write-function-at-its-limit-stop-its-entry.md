---
title: Why does a write function at its limit stop its entry?
about: [sync/engine/writes]
date: 2026-10-23
rests_on: [how-fast-is-the-sync-engine]
code: [src/engines/sync-engine/src/state.rs]
---

Because running a stuck script again for every new value could freeze Dual Input long enough to cut the pilot off from the crew. Giving up one control is the smaller loss.

A [write function](../how-it-works/how-does-a-write-function-run.md) is a short script in an aircraft's profile that sets a control, such as a knob, when one command isn't enough. The knob is an entry: one thing the profile syncs. If the script has a bug and never ends, Dual Input stops it after about 100ms, or once the profile's scripts together use 64 MB of memory.

Dual Input's core, the program on each pilot's PC, handles everything that arrives one at a time, on one thread. While a script is stuck, everything else waits. That's harmless once, but a knob being turned sends up to 20 values a second, and each one runs the script again. That's 2 seconds of work arriving every second.

By the design review's reasoning, which hasn't been tested in a flight:

- within 1 second, the part of Dual Input inside the sim would stop hearing from the core, and let go of the aircraft it holds in place for a following pilot;
- within 5 seconds, the other PCs would count the connection as lost.

So the first time a script hits a limit, its entry stops syncing on that PC until the profile next loads. The pilot sees "Couldn't sync" with the control's name. [When does an entry stop syncing?](../how-it-works/when-does-an-entry-stop-syncing.md) has the details.

We decided this on 2026-10-14, and limited it to the one PC on 2026-10-18.

## What it was chosen over

- **Failing only that write.** This was the rule before, on the view that a stuck script is a rare bug and 100ms costs little. It overlooked how often a moving knob runs its script.
- **Stopping the entry on every PC.** A script runs only on the PC whose cockpit it sets. The others can still read the control and may have nothing wrong.

## What it costs

- **One bad value is enough.** A script that gets stuck on a single value loses its control for all values, until the profile loads again.
- **The two cockpits can differ** on that control from then on.

A working script is very unlikely to be stopped by mistake. The time limit counts the script's own work, not the clock, so a busy PC doesn't bring it closer, and a replay of a recording stops the script at the same point as the flight did. Until 2026-10-23, the design used 100ms by the clock. The limit is 100 checks, and a healthy script does less work than one check covers. The 100ms is what those checks took on our development PC for a typical endless loop. A slower PC takes longer, and so do some loops: one that kept catching its own out-of-memory error ran for 2.6 seconds (measured 2026-10-24).

A script that throws an error loses only that write, since it ends at once and holds nothing up.

The limits are `CHECKS` and `MEMORY` in `src/engines/sandbox/src/lib.rs`. The test is `a_write_function_stuck_in_a_loop_stops_its_entry`, in the sync engine's `tests/engine.rs`. Decision 064 in the project's record has the original reasoning.

## History

- 2026-10-23: The limit was 100ms by the clock.
- 2026-10-18: The entry stopped on every PC, though only the ones that receive a change run the function.
- 2026-10-14: Only the one write failed, which was thought cheap because a stuck call is a bug.
