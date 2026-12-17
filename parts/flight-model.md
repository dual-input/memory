---
kind: overview
name: Flight model
also: [flight-model sync, aircraft movement, freeze, Lead, Follow]
date: 2026-12-17
code: [src/features/flight-model]
---

Flight model is the part of Dual Input that keeps every pilot's aircraft in the same place and moving the same way. Each pilot has their own copy of the aircraft in their own simulator, and while one of them flies, the others' copies follow.

On the PC of the pilot flying, Dual Input reads the aircraft's position, attitude, speed, and flight controls about 20 times a second and sends them to the others. On every other PC, it freezes the aircraft, so the sim doesn't fly it, and places it along the path it receives, 0.4 seconds behind. The yoke, pedals, and control surfaces move along too. When control passes to another pilot, the roles swap.

It needs no profile, the file that tells Dual Input which switches to sync in an aircraft, so it also works in an aircraft that has none. Switches, knobs, and levers are [Sync](sync.md)'s job.

Two routines in Dual Input's module inside the sim do the work each frame: `Lead` reads the aircraft, and `Follow` places it. They're in `src/features/flight-model/routines`, and what decides which one runs is in `src/features/flight-model/core`.

The memory so far holds only what happens to a crew member on foot, and [what an engaged autopilot does at a handover](../notes/what-happens-to-the-58ps-autopilot-while-it-follows.md), when control passes. Everything else about the flight model, such as how it bridges a gap in the connection and how the roles swap, is still in the project's old record, in `record/areas/flight-model`.
