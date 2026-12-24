---
title: How can a script list what a panel hears on the CommBus?
about: [sim/commbus, sim/pages]
date: 2026-09-28
evidence: measured
seen_on: ["MSFS 2024, build not recorded", "synaptic-aircraft-a220, version not recorded", a2a-aircraft-pa24, inibuilds-aircraft-a350]
code: [experiments/areas/commbus/p01-commbus-source.mjs, experiments/areas/commbus/p02-commbus-watch.mjs, src/engines/page-client/src/sim-env.ts]
---

By reading a list the sim itself keeps in each cockpit panel. It has every name the panel's code listens for, including those from before the script arrived.

The [CommBus](../../parts/sim/commbus.md) is the sim's channel for messages between an aircraft's code, the sim's screens, and outside programs. Each message goes out under a name. A cockpit panel is one of the web [pages](../../parts/sim/pages.md) the sim draws a cockpit's screens in. So these names are the first thing to look for when you want to know what an aircraft shares there.

## How

Run this in a panel, through the sim's inspector on 127.0.0.1:19999. It's a shorter form of what our probe p02 runs:

```js
var names = []
var kind = ViewListener.g_ViewListenersMgr.m_hash["JS_LISTENER_COMM_BUS"]
var listeners = (kind && kind.array) || []
listeners.forEach(function (listener) {
  listener.eventHandlers.forEach(function (handlers, name) {
    if (name !== "ON_EVENT_TO_ALL_SUBSCRIBERS" && names.indexOf(name) < 0) names.push(name)
  })
})
names
```

It works because every listener in a panel is a `ViewListener`, which keeps its names in `eventHandlers`. The function that creates them, `RegisterViewListenerT`, also records each one in `g_ViewListenersMgr`. The name it skips is one the sim adds for itself.

The A220's main displays listen for 41 names of the aircraft's own, and its 14 panels for 47 between them. They register all of them without `RegisterCommBusListener`, the documented function, so searching an aircraft's code for that function would miss them.

The same list has the sim's other channels under other keys. `JS_LISTENER_GENERICDATA`, for one, is where [avionics share an event bus](can-our-code-hear-an-avionics-event-bus.md).

## What it can't see

- **Names no page listens for.** Messages between two modules, or to a program outside the sim, don't show. Nor do the names a page only sends.
- **Other panels' names.** Each panel has its own list, so ask every one.
- **Whether anything is sent.** Of the 48 names we listened to in the A220, ten stayed silent for the whole run of 101 seconds.
- **Names added later.** Read the list again after the panel has settled.

We've run it only in cockpit panels: the A220's 14, the A350's 18, and the PA-24's 16. It needs `ViewListener`, from the sim's own scripts, which [some of the sim's other pages lack](which-of-the-sims-pages-hear-the-commbus.md#the-two-routes-a-page-hears-by). And it relies on names inside the sim's code, which a sim update could change.

## Two things to know before adding a listener

Any listener you add shares the panel with the aircraft's own. We read both of these in the sim's code:

- **An error in your handler stops the aircraft's.** `Coherent._trigger` calls every handler for a name in turn and catches nothing. If one throws, those after it never get that message. So wrap the whole handler in a `try`. Dual Input's own does (`listen` in `src/engines/page-client/src/sim-env.ts`).
- **Removing yours leaves theirs alone.** The function that removes a handler is made for that one handler, in `Coherent._createClear`.

Listening for a name another panel uses works too: a panel gets any name that a listener in it asks for ([seen in the A220](what-does-the-a220-send-on-the-commbus.md#getting-everything-at-once)).

## What Dual Input does with it

Nothing yet. Only our probes list names this way. Dual Input's code in the panels listens for one CommBus name, [our own](../decisions/why-do-the-sims-pages-find-the-core-over-the-commbus.md).

## Where to check

In `experiments/areas/commbus/results/`: `p01-commbus-source-2026-09-28-18-07-44.txt` for the sim's functions, which were the same in all 14 of the A220's panels, and section 1 of `p02-commbus-watch-2026-09-28-18-22-39.txt` for the names. The source p01 saved isn't kept in our repository, since it's Asobo's.

The lists include `FSC_CLIENT_EVENT`, from FS Copilot, another shared-cockpit app installed at the time. It's the 48th of the A220's names.
