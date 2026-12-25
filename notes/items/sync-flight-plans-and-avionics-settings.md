---
title: Sync flight plans and avionics settings
about: [sync, sim/commbus]
date: 2026-12-25
type: feature
status: later
needs: [sim]
code: [experiments/areas/commbus/p04-eventbus.mjs, src/sim-package/pages/efb.tsx]
---

A waypoint one pilot enters would appear in the other pilots' flight plans, and a pilot who joins late would get the whole route. It would work in any aircraft whose avionics are built on the MSFS Avionics Framework, a library many of the sim's glass cockpits share, such as the G1000 NXi and the G3000. Nobody would have to add anything to the aircraft's profile, the file that says what syncs.

Today Dual Input syncs these screens by their buttons and knobs: what one pilot presses is pressed in the other cockpits too. That keeps two screens the same only while they show the same page, and a pilot who joins late [gets none of the presses made before](../how-it-works/how-does-a-catch-up-run.md#what-it-cant-bring-back).

## What we know

The instruments of these avionics tell each other what changed over an event bus, a message channel of their own. [Can our code hear an avionics event bus?](../findings/can-our-code-hear-an-avionics-event-bus.md) has what we measured in the Phenom 300E's G3000 on 2026-10-06:

- **We can hear it.** Changing the map's range, opening a page, and adding a waypoint each came as messages with a topic. The waypoint's topics start with `fplsync_`.
- **We can send on it.** A zoom command we sent moved the map.
- **We can ask for everything at once,** which is what a late joiner needs. One request brought 306 topics. Whether that's all of them isn't known.
- **The listener belongs in the page of the sim's tablet,** where Dual Input's app already runs. Inside a cockpit screen's own page, it misses that screen.

All of that was in one sim. Nothing has been carried between two PCs, and nothing in Dual Input uses the bus yet. We've only tried the G3000. The other avionics should work the same way, since they share the framework, but nobody has checked.

## What to find out first

1. **Does a flight plan's topic rebuild the plan on another PC?** Carry the `fplsync_` topics from one PC to another, add a waypoint, and look at the other screen. Everything else rests on this.
2. **Which topics belong to the aircraft,** as a flight plan does, and which to one pilot's screen, as a map's range may?
3. **Does a change come back?** If we publish a carried topic on one of the receiving cockpit's buses as a shared one, that bus sends it out again, and our listener would take it for a new change. Handed in as another bus's message, as our zoom command was, it may not go out again (read in the code of the A220, which uses the same framework). Sending one while listening would settle it.
4. **Is an old setting dropped?** Settings carry the time they were made, and a bus may ignore one older than its own.
5. **What if the two PCs have different navigation data,** and a waypoint exists in only one?

## What to decide

- **What happens to the presses.** A profile that syncs a screen's knobs and buttons, as the [G1000's module](../how-it-works/what-does-importing-a-module-bring.md) does, would enter a waypoint on the other PC, and this would bring the same waypoint again.
- **How it stays in order.** A press on a page has to land after the change that opened the page. So these messages would go in the [cockpit stream](../how-it-works/how-does-the-cockpit-stream-keep-order.md), the one ordered feed that switches and presses share, and not on [a channel of their own](../how-it-works/what-channels-carry-a-session.md#the-three-deliveries).
- **How a late joiner gets it.** A [catch-up](../how-it-works/how-does-a-catch-up-run.md) sets only what the profile lists, so asking the bus for everything would be a new step in it.

It would be part of Dual Input itself, not [code for one aircraft](reach-what-a-profile-cant-with-code-for-one-aircraft.md), since it serves every aircraft with these avionics.
