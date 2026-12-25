---
title: Pause when a pilot drops out
about: [session, sim/time-and-pause]
date: 2026-10-03
type: feature
status: dropped
---

When a pilot's connection drops or their sim crashes, the flight would pause for everyone until they're back. We left it out for two reasons:

- **A pause doesn't give them their cockpit back.** A pilot whose sim restarted starts with a fresh one, paused or not.
- **It doesn't suit flights on an online network** such as VATSIM, where the traffic and the controllers go on.

**The others fly on instead:**

- **If the pilot flying's sim crashed,** control passes to another pilot in the flight.
- **If only the connection was cut,** the pilot flying keeps control. For whoever can't reach them, the aircraft holds still after 2 seconds, and that pilot can wait or take control ([what happens while the link is lost?](../how-it-works/what-happens-while-the-link-to-the-pilot-flying-is-lost.md)).
- **When the pilot is back,** Dual Input brings their cockpit up to date, as far as it can ([what comes back after something goes down?](../how-it-works/what-comes-back-after-something-goes-down.md)).

A crew that wants to wait can still do it by hand: when one pilot turns on active pause, [it's on for everyone](../how-it-works/how-do-pause-and-the-simulation-rate-stay-the-same.md). And before the flight starts, the crew does wait for a pilot who drops out, unless someone chooses [Go without](../how-it-works/how-does-preflight-work.md#going-without-someone).

## History

- 2026-10-03: Dropped as we settled what happens when a connection is lost, since a pause doesn't bring the pilot's cockpit back.
