---
name: Seats
also: [seat objects, SEAT_, SEAT_DEFAULT_Pilot, navigation graph, navigation_graph_pilot.cfg, PILOT_ nodes, CharacterSim]
date: 2026-12-17
code: [tools/profile-author/src/seats.rs]
---

When an aircraft loads, the sim places an invisible object at each of its seats, a seat object, and the pilot's own [avatar](avatar.md), the sim's character for them, sits exactly on the pilot's. A program can find these objects through [SimConnect](simconnect.md) by asking for every object near the aircraft.

A seat object's title names the seat, such as `SEAT_DEFAULT_Pilot`, `SEAT_C152_Pax`, or `SEAT_INI_A380_COPILOT`, and its category is `SimpleObjectSim`. The avatar is an object of its own, of the category `CharacterSim` and with an empty title. Every seat object we've seen was within 50m of the aircraft's reference point.

## Where they come from

The sim makes one for each seat the aircraft's own files define, in its navigation graph, the file that says where a pilot's character can walk and sit, or in the graphs of the seat parts the aircraft is built from. An aircraft whose graph has only the pilot's seat lists only that one, though the cockpit has two.

- [Which seats does the sim list for an aircraft?](../../notes/findings/which-seats-does-the-sim-list-for-an-aircraft.md) The Baron 58P lists only its pilot's, while the Phenom 300E lists its passengers' seats too.

## What Dual Input does with them

Dual Input's [figures](../figures.md), which show the other pilots in the cockpit, sit in the seats the aircraft's profile gives. The seat objects are one place those seats start from. `seats` in `tools/profile-author`, the tool we place seats with, keeps the profile's own seats when it has any for the loaded aircraft, and otherwise starts a seat at each seat object it finds, then at each `PILOT_` node in the cockpit's 3D model that no seat object sits on, and the author moves them from there. In a flying aircraft the sim reports a seat object a frame behind the aircraft, so the tool seeds seats well only while the aircraft stands still.

The [seat tool project](../../notes/projects/seat-tool.md) is to bring that tool to the people who write profiles.
