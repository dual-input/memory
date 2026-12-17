---
title: An event write that sends nothing eats the next press
kind: item
about: [sync/engine/events]
date: 2026-12-17
type: bug
status: new
code: [src/engines/sync-engine/src/events.rs]
---

When an event entry's function sends nothing, the pilot's own next press of that event within 1s is lost.
Found by reading the code for these notes, not seen in a flight.

`arrived_firing` leaves [the token](how-does-an-event-entry-sync.md) before it looks at whether the function wrote anything.
A function that skips, say while the battery is off, causes no event here, so the token waits for one and takes the pilot's press instead.

`ignore` got this right on 2026-12-13: a write that sends nothing starts none.
