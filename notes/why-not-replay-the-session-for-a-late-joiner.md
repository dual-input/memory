---
title: A late joiner gets the state as it stands rather than a replay of the whole session, which would fail more often than it helped
kind: decision
about: [sync/catch-up]
date: 2026-10-04
rests_on: []
---

Every PC records the session, and replaying it is the only way to rebuild what a profile can't read.
It still isn't worth it:

- Speeding it up breaks what takes time, such as an APU start or an inertial alignment, and at real speed it takes as long as the flight.
- The result depends on what a recording lacks, such as position, weather, and which navigation database each PC has.
- It would have to start at the departure stand, then move the aircraft to the crew's position.
- It would run the aircraft through everything the pilot flying ever did.

Replaying only the presses made while parked, to type a route into an FMS, stays a possible experiment for one aircraft.
