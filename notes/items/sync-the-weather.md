---
title: Sync the weather
about: [sync, sim]
date: 2026-12-25
type: feature
status: later
needs: [sim]
---

Every crew member would fly in the same clouds, wind, and visibility. Today each PC has its own weather, and Dual Input neither syncs nor compares it. Nobody knows yet how to set the weather from outside Microsoft Flight Simulator 2024, so that has to be found first.

It's about more than the view. The wind on a navigation display comes from each PC's own weather, so in different weather two pilots would read a different wind off the same screen (unverified: comparing the two displays, with a different weather preset on each PC, settles it). The aircraft itself stays together either way, since the other PCs follow the pilot flying's.

Until then, each pilot picks the same weather in their own sim.

## What to find out first

**Whether live weather is already the same on two PCs.** If two sims on live weather match at the same place and time, only crews who use a preset or a weather add-on need this. Compare the wind, clouds, and pressure on two PCs parked at the same airport.

**How to set it.** Nobody has looked in these places yet:

- **What the sim's own weather controls call.** Active pause looked just as closed until we read what the toolbar's button does, and [that call](../findings/can-a-program-turn-active-pause-on-and-off.md) is what Dual Input uses now.
- **The world map,** where a flight is set up. Dual Input already [makes the world map's own requests](../findings/how-does-code-set-up-a-flight-on-the-world-map.md) to set a joiner's aircraft and departure. While a probe listened on 2026-12-06, that page also asked for the weather at the departure, with `Game/Weather/GetWeatherFromMetarAtLocation` (`experiments/areas/interface/results/p42-world-map-spot-2026-12-06-08-40-28.txt`). That one only reads. There may be one beside it that sets, which would help at the start of a flight and not during it.
- **A flight file.** The ones our tests load have a `[Weather]` section, which says whether live weather is on and names a preset. Whether the sim follows it on such a load is unchecked, and [loading flights from outside has crashed the sim](../findings/can-a-program-load-a-flight-with-nobody-at-the-sim.md).

Active Sky, a weather add-on, would need work of its own.

## What to decide

- **Whose weather everyone gets.** It may not be the pilot flying's, since another pilot may be the one who runs a weather add-on. Shared traffic has the same question, and there any pilot can take the role by hand. [Adding a role](../how-it-works/how-does-a-pilot-become-the-traffic-or-atc-host.md#adding-a-role) like that takes little code.
- **How it travels.** That depends on what the sim turns out to take. A preset's name could be one more of [the values every PC in the session holds](../how-it-works/how-do-the-cores-agree-on-the-sessions-state.md). Weather that keeps changing would need [a channel](../how-it-works/what-channels-carry-a-session.md) of its own.

## What goes with it

Pause and the simulation rate [already stay the same](../how-it-works/how-do-pause-and-the-simulation-rate-stay-the-same.md) on every PC. The [time and date](sync-the-time-and-date-to-the-pilot-flyings-sim.md) don't yet, and they can decide which weather a sim shows, so this makes the most sense after them.
