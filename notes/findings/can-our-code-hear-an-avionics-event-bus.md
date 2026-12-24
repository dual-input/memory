---
title: Can our code hear an avionics event bus?
about: [sim/commbus, sim/pages]
date: 2026-10-06
evidence: measured
seen_on: [MSFS 2024 SunRise 12.2.282174.999, "FSReborn Phenom 300E, version not recorded"]
code: [experiments/areas/commbus/p04-eventbus.mjs]
---

Yes, and it can send on it too. In the Phenom 300E, a listener of ours heard the pilot change a map's range, open a page, and add a waypoint. When we sent the map's zoom command ourselves, the map zoomed in.

Nothing in Dual Input uses this yet. It could one day sync a flight plan between two cockpits without an entry for each control, on any aircraft whose avionics work this way.

## What the bus is

Many glass cockpits in the sim are built on the MSFS Avionics Framework, a library from Microsoft, Asobo, and Working Title, who make many of the sim's avionics. In it, each instrument has an event bus: code publishes a value under a topic, such as the map's range, and whatever needs it subscribes.

An instrument can mark a topic as shared. The framework then sends it to the other instruments' buses, once a frame, as one package under the key `wt.eb.evt`:

```js
{ busId, packagedId, data: [{ topic, data, isCached }] }
```

A bus ignores packages with its own `busId`. A new bus asks for what it missed by sending the topic `event_bus` with the value `resync_request`, and the others send their shared topics again.

This isn't the [CommBus](../../parts/sim/commbus.md), the sim's general message channel, but a neighbor of it. A page joins it with another of the sim's functions, `RegisterGenericDataListener`, then hears with `onDataReceived` and sends with `send`.

We read all this in the framework's code inside another aircraft, the Synaptic A220 1.0.10.

## What we heard

On 2026-10-06, with the Phenom's G3000 avionics on, a probe put a listener into three of the sim's [pages](../../parts/sim/pages.md):

| Page | Heard | Packages in 10s with nobody touching anything |
| --- | --- | --- |
| The EFB, the tablet | All 5 of the avionics' buses | 28, then 13 in a second run |
| The MFD, the center display | 4 of the 5 | 16, then 8 |
| The toolbar | Nothing: it lacks `RegisterGenericDataListener` | |

The MFD's listener missed the MFD's own bus, since a listener doesn't hear what its own page sends.

What the pilot did came as topics:

| The pilot | Topic |
| --- | --- |
| Changed the map's range | `usersetting_sync_cross_mapRangeIndex_1`, with `{ value: 11, syncTime: … }`, and `display_pane_view_event`, with `{ displayPaneIndex: 2, eventType: "display_pane_map_range_dec" }` |
| Opened another page | `usersetting_sync_cross_displayPaneView_1` and others like it |
| Opened the checklist | Topics starting with `checklist_pane_selected_` |
| Added a waypoint | Seven topics starting with `fplsync_`, such as `fplsync_fplLegChange` |

## What we sent

- **A command the avionics obeyed.** We sent `display_pane_view_event` with the zoom-in command from the EFB's page. The MFD's map went from 25 NM to 15 NM within 1.5 seconds.
- **A request for everything.** We sent `resync_request`, and counted the different topics each listener heard in the next 5 seconds:

| Sent from | The EFB's listener heard | The MFD's listener heard |
| --- | --- | --- |
| The EFB's page | 306 | 26 |
| The MFD's page | 29 | 26 |

One explanation fits all four numbers: the other 280 or so topics are the MFD's own. Its bus wouldn't hear a request sent from its own page, and a listener there wouldn't hear its answer. We haven't checked this. Recording which bus sent each topic would settle it.

## Where a listener belongs

In a page that holds none of the avionics' buses, such as the EFB's, where our app already runs. There it hears every bus, and what it sends reaches every bus. Inside an instrument's page it misses that instrument, both ways. So Dual Input's [code in the cockpit panels](../how-it-works/how-does-our-vcockpit-js-load-the-panel-bridge.md) isn't the place for it.

## What isn't known

- **Whether an old setting is dropped.** Settings carry the time they were made, `syncTime`. A bus may ignore one older than its own, so anything that sends one should stamp it with the current time. Sending an old one would settle it.
- **Which topics belong to the aircraft,** as a flight plan does, and which to one pilot's screen, as a map's range may.
- **What happens between two PCs.** Both tests were in one sim.
- **Other aircraft.** The A220's instruments, and the A350's tablets and flight attendant panels, listen under the same key ([how to list that](how-can-a-script-list-what-a-panel-hears-on-the-commbus.md)). We didn't look at what they send there.

## Where to check

`p04-eventbus-2026-10-06-18-24-26.txt` and `p04-eventbus-2026-10-06-18-28-36.txt`, in `experiments/areas/commbus/results/`, each with an `.ndjson` of the topics and a folder with a screenshot before and after the zoom. The zoom that worked is in the second. In the first, the command went out for a pane that was showing the checklist by then, so that run says nothing either way.
