---
title: What does the A220 send on the CommBus?
about: [aircraft/a220, sim/commbus]
date: 2026-09-28
evidence: measured
seen_on: ["MSFS 2024, build not recorded", "synaptic-aircraft-a220, version not recorded"]
code: [experiments/areas/commbus/p02-commbus-watch.mjs, experiments/areas/commbus/p03-resync-and-reload.mjs]
---

Nearly everything its displays show, from fuel and flaps to radios and the flight plan. Most messages carry only what changed since the last one, but a listener that starts late can ask the aircraft for all of it, and has it a tenth of a second later.

The [A220](../../parts/aircraft/a220.md) here is Synaptic's. Its systems run in one piece of compiled code, a module, and its displays are JavaScript that only draws. The module sends the displays their values over the [CommBus](../../parts/sim/commbus.md), the sim's channel for such messages, as JSON on named channels.

Dual Input doesn't read any of this. A profile, the file that says what to sync in an aircraft, [has no way to name a CommBus message](../how-it-works/what-cant-a-profile-sync.md).

## Which channels send what, and how often

We listened to all 48 names that the cockpit's panels listen for, parked with the engines running. In 101 seconds, 38 of them sent something, about 290 messages a second in all.

| Channels | A message holds | How often |
| --- | --- | --- |
| `A22X DU1 Data` to `A22X DU5 Data`, one for each display, and `A22X.L CTP State` and `A22X.R CTP State`, for the two tuning panels | Everything on the channel: 4 fields, or 2 | 30 times a second each |
| `A22X.CAS Data`, the crew alerts | Everything: 46 numbers | 20 times a second |
| 29 others, [below](#getting-everything-at-once) | Only the fields that changed, or `{}` if none did | Once a second when nothing changes, up to 20 times a second for the standby instrument |
| `A220.Sentry Heartbeat` | Nothing | 4 times in the run |

The ten that stayed silent include requests and answers, such as `A220.Flight Plan Response`, and `A220.Sim Paused`.

**So one message isn't the state.** A listener has to keep each channel's fields and update them from each message. A field that's missing hasn't changed.

While the pilot worked the cockpit, their changes showed up as fields: `hdg_sel` and `alt_sel_ft` on `A22X.FCP Data` for the autopilot panel, and `vhf.com_1.active` on `A22X.Radio Data`, for example.

## Getting everything at once

The CommBus keeps no old messages, so a late listener knows a field only once it changes. The A220 has its own way around that. Its displays send its module `A22X.Resync`, and a script in a cockpit panel can do the same:

```js
var listener = RegisterCommBusListener(function () {})
listener.callWasm("A22X.Resync", "{}")
```

We sent it from a listener of our own. 99 to 108ms later, all 29 channels that send changes had sent every field they have, 1,674 in all:

| Channel | Fields |
| --- | --- |
| `A22X.Electrical Data` | 463 |
| `A220.Flight Plan Update` | 370 |
| `A22X.Air Data` | 81 |
| `A22X.Flight Control Data` | 77 |
| `A220.FMS Position` | 70 |
| `A22X.Fuel Data` | 65 |
| `A22X.Engine Data` | 50 |
| `A22X.Hydraulic Data` | 43 |
| `A22X.L PFD Data`, `A22X.R PFD Data` | 42 each |
| `A22X.Autoflight Data` | 37 |
| `A22X.Radio Data` | 31 |
| `A22X.Status Data` | 28 |
| `A22X.Gear Data` | 27 |
| `A22X.L ADS Data`, `A22X.R ADS Data` | 24 each |
| `A22X.L Nav Data`, `A22X.R Nav Data` | 24 each |
| `A22X.L CTP Data`, `A22X.R CTP Data` | 19 each |
| `A22X.L IRS Data`, `A22X.R IRS Data` | 18 each |
| `A22X.Doors Data` | 15 |
| `A22X.ATC Data` | 14 |
| `A220.Flight Plan Status` | 13 |
| `A22X.FCP Data` | 11 |
| `A22X.ISI Data`, the standby instrument | 11 |
| `A22X.Avionic Data` | 10 |
| `A22X.Anti Ice Data` | 4 |

The displays' own code calls it at three times: as it loads, when a change doesn't fit the copy it holds, and when a channel has been quiet for 3 seconds. It never calls more than once a second. When we reloaded the main displays, the same full set arrived 2.3 seconds later.

`A22X.Resync` is Synaptic's own, so another aircraft would need its own call, if it has one.

**One listener is enough.** A listener in one panel received all 39 active channels that only other panels listen for. A second one, in another panel, counted the same messages.

## Where the altimeter setting is

On two pairs of channels, one of each for the captain's side (`L`) and one for the first officer's (`R`):

- **`A22X.L ADS Data`** has `qnh_hpa` and `qnh_inhg`. `qnh_std` turns true when the setting is at standard, where `qnh_hpa` reads 1013.
- **`A22X.L CTP Data`** has `qnh.value`, in the unit named by `qnh.type`.

Turning the altimeter knob moved both sides, because the aircraft was set to keep its altimeters in step. The standby instrument has a setting of its own, `qnh_hpa` on `A22X.ISI Data`. It read 1013 while the main ones read 1019.

`A22X.L PFD Data` doesn't have it, though the name suggests it, and our own earlier notes on the aircraft said so. None of its 42 fields is an altimeter setting.

This would matter to a profile. The knob's own variable takes a number of clicks, and by the aircraft's files (version 1.0.8) no variable says where the setting ended up. These channels do.

## What isn't known

- **Whether a program outside the sim, or a module, can hear these channels.** A sender picks who it reaches, and we've only listened from pages. When we read the A220's module in October 2026, it seemed to pick only pages (unverified). Subscribing to `A22X.L ADS Data` from each while someone turns the altimeter knob would settle it.
- **Whether sending such a message to another PC's A220 would change that aircraft,** or only what its displays draw.
- **How much it sends in flight.** Every recording we have is from the ground.

## Where to check

In `experiments/areas/commbus/results/`:

- `p02-commbus-watch-2026-09-28-18-22-39.txt` has the names and rates. The `.ndjson` beside it has each change, the altimeter's among them.
- `p03-resync-and-reload-2026-09-28-18-32-49.txt` has the full set, and its `.ndjson` every message.
- The files stamped `18-19-38` are from a first run that took each message for the whole state, so ignore what they say went missing.

When the displays ask for a resync was read in the aircraft's `DisplayUnits/instrument.js`.
