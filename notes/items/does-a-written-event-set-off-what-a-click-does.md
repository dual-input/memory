---
title: Does a written event set off what a click does?
about: [sync/engine/events, sim/key-events, aircraft/bonanza]
date: 2026-12-13
type: test
status: new
minor: true
needs: [sim]
---

One click in a cockpit can fire several of the sim's events. When Dual Input repeats that click in the other cockpit, it sends only the event the aircraft's profile names. We don't know whether that sets off the others too.

It matters for [`ignore`](../how-it-works/how-does-ignore-work.md), the profile setting that keeps such side effects from being sent as presses of their own. It works in both cockpits, in case a repeated event does have the same side effects as a click. If it has none, `ignore` does nothing useful in the receiving cockpit, and has a small cost: if that pilot presses the ignored control themselves within about a second, their press isn't sent.

The [Black Square Bonanza](../../parts/aircraft/bonanza.md) is a good aircraft to try it in. With the flight director off, a click on its autopilot switch fires both `K:AP_MASTER` and `K:TOGGLE_FLIGHT_DIRECTOR`, according to the aircraft's files. To check:

1. Turn the flight director off.
2. Send `K:AP_MASTER` from outside the cockpit, as Dual Input would.
3. Watch whether `K:TOGGLE_FLIGHT_DIRECTOR` fires.

The flight director coming on proves nothing by itself. The Bonanza has code that runs twice a second and turns it on once the autopilot engages. We don't know how that code does it, so if the event fires, it may come from there. It would still be a side effect that `ignore` has to catch.
