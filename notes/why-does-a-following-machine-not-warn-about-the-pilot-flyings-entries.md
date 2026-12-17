---
title: A following machine doesn't warn when a write of the pilot flying's entries misses, since its own autopilot moves them
kind: decision
about: [sync/engine/writes, sync/engine/who-sends]
date: 2026-11-17
rests_on: [what-happens-to-the-58ps-autopilot-while-it-follows]
code: [src/engines/sync-engine/src/state.rs]
---

While a 58P follows on autopilot, that autopilot runs the trim faster than our writes bring it home.
A warning would come in every such flight and tell the pilot about something they can't change.

The value still goes pending, so a read back is recognized.
It's only the warning that's left out, which the Sync log shows as `warning skipped`.

When the entry starts to matter, as this pilot takes control, [it's written once more](what-happens-to-the-pilot-flyings-entries-when-control-passes.md).

The user decided this on 2026-11-17.
Carrying the trim in the flight model's sample instead [waits until a pilot minds](the-trim-wheel-drifts-while-following.md).
