---
title: An aircraft counts as settled after a plain 30s, since every aircraft we measured was done by then and a smarter rule caught nothing more
kind: decision
about: [sync/catch-up, sim/loading]
date: 2026-10-23
rests_on: [how-long-does-an-aircraft-restore-its-switches]
---

The last switch an aircraft restored by itself moved 1.6s to 12.1s after Ready to fly, on six aircraft.

A restore that comes later than 30s moves that control in every cockpit, the pilot flying's included, and nothing can catch it.
That's the trade: a fast join every time, with now and then a control moving on its own after a rejoin, over a slow join every time (user, 2026-10-04).
If it proves common, the next step is a longer wait for late joins only.

Waiting for a quiet spell instead doesn't work: it finds a pause, not an end.

## History

- 2026-10-23: The rule had four parts: a 30s floor, then 15s with no change, a cap at 1.5 minutes, and leaving out an entry that changed more than 5 times. On every aircraft it gave 30.0s, its own floor, so three of the parts did nothing.
- 2026-10-05: The time counted from Fly. On the A350's second load, it called the aircraft settled 37s before the loading screen was gone.
