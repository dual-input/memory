---
title: Save a flight and resume it together
about: [session]
date: 2026-10-02
type: feature
status: dropped
---

A crew would end a flight partway and pick it up another day, with every cockpit as they left it. We left it out because few add-on aircraft save and restore their own state, and nobody has looked into doing it for them from outside.

Two that do are the PMDG 777, which keeps whole panels in files called panel states, and the iniBuilds A350, which saves by itself (read in the 777's files and the A350's manual).

Dual Input records every flight on each PC, which helps us find bugs, but saves nothing a crew could pick a flight up from. A crew that wants to go on another day starts a new session, and the pilots who aren't flying [catch up](../how-it-works/how-does-a-catch-up-run.md) with the pilot flying's cockpit as the flight starts, whatever flight that pilot loaded. That brings only what the aircraft's profile, the file that says what syncs, can read or count. Display pages and the route in the flight computer aren't part of it.

A reason to look again would be a way to load an aircraft's saved state from outside. Whether the 777's panel states can be used that way is part of [reaching what a profile can't](reach-what-a-profile-cant-with-code-for-one-aircraft.md#the-777s-panel-state).

## History

- 2026-10-02: Dropped as we chose what goes in the first version, since few aircraft save their own state.
