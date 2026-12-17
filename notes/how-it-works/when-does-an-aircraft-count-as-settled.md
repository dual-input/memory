---
title: When does an aircraft count as settled?
about: [sync/catch-up, sim/loading]
date: 2026-10-23
code: [src/engines/sync-engine/src/lib.rs, src/features/state-sync/core/src/lib.rs]
---

An aircraft counts as settled 30 seconds after its pilot clicks Ready to fly, the button that ends the sim's loading. Many aircraft go on moving their own switches for a while after that click, to restore how they were last left, and Dual Input would otherwise take those moves for the pilot's.

Nothing else counts: Dual Input doesn't watch for the switches to go quiet. [Why does settling take 30 seconds?](../decisions/why-does-settling-take-30-seconds.md) has the reason.

## What waits for it

- **Ready in preflight.** A pilot can't press Dual Input's own Ready, which is separate from the sim's button, until their aircraft has settled. With no profile loaded for the aircraft, Ready doesn't wait.
- **The end of a [catch-up](how-does-a-catch-up-run.md).** A late joiner's catch-up stays open until the aircraft has settled, even if its writes were made earlier. Until then, a switch the aircraft restores is put back to the flying pilot's value.

## When the count starts

The sim marks the click with an event called `RTC_END`, and the 30 seconds run from there.

- **The profile or session starts later:** the count still runs from the click, so an aircraft that has been flying for 30 seconds is settled at once.
- **The aircraft loads again:** the count starts again at the next click.
- **The pilot hasn't clicked yet:** the aircraft isn't settled, however long it waits.
- **Dual Input didn't see the click:** if its core, the program on the pilot's PC, starts and finds the sim already flying, the aircraft counts as settled at once. This is what happens [after a core crash](what-comes-back-after-something-goes-down.md), where nothing reloaded. A core that starts while the sim is already waiting for the click skips the 30 seconds too, though that aircraft may still have switches to restore.

## What can still go wrong

A switch the aircraft restores by itself after the 30 seconds syncs like a pilot's change, so it moves in every cockpit. Of the six aircraft we measured, only the Fenix A320 changed real state that late: its ground power and door locks flipped back 46 to 54 seconds after the click (MSFS 2024, 2026-10-05). [How long does an aircraft restore its switches?](../findings/how-long-does-an-aircraft-restore-its-switches.md) has the measurements.

The rule is `settle` in `src/engines/sync-engine/src/lib.rs`, with the time in `SETTLE`. A development setting, `state-sync.settle-ms`, shortens it for tests.
