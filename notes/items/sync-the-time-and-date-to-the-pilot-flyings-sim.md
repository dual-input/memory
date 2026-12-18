---
title: Sync the time and date to the pilot flying's sim
about: [sim/time-and-pause]
date: 2026-12-15
type: feature
status: later
needs: [sim]
code: [src/features/rate-and-pause/core/src/time.rs, src/platform/network/src/clock.rs]
---

Dual Input syncs the simulation rate and active pause, but not the time of day or the date. The match check compares them instead, and warns when two sims are more than 10 minutes apart or on different dates (`src/features/rate-and-pause/core/src/time.rs`), so each pilot has to set their own sim to match. We want every PC to take the pilot flying's time and date.

Both were in v1's scope until 2026-10-13. They left because the time of day goes stale as a session key (`record/areas/product/plan.md`, step 3): a key holds the last value written, so a time written as preflight ends is wrong by the time a late joiner reads it.

Two ways around that, neither decided:

- The key holds the sim's time together with the moment it was read, and a receiver works out the time from there. It already knows how far each crew member's clock is from its own (`src/platform/network/src/clock.rs`). The simulation rate and active pause both have to count, since active pause stops the sim's clock, while the pause menu doesn't ([What does each of the sim's pauses do?](../findings/what-does-each-of-the-sims-pauses-do.md)).
- No key: the pilot flying's PC sends its time when one is needed: as preflight ends, as a late joiner enters the flight, and when the pilot flying changes it.

A program can set both through SimConnect. [Can a program set the sim's rate, time, and date?](../findings/can-a-program-set-the-sims-rate-time-and-date.md) has what we measured, such as the date's event taking a day of the year rather than of the month.

What to find out in the sim first: whether a set time holds through a whole flight, and what setting it does to live weather and to AI traffic.

It's done when:

- A following PC's time and date match the pilot flying's as preflight ends, after a late join, and after the pilot flying changes either.
- The match check's time of day item is gone, or covers only what the sync can't fix.
- The pilots' docs (`docs/pilots/what-syncs.mdx`) and the scope (`record/areas/product/03-v1-scope.md`, "Time, date, sim rate, and pause") say they sync.
