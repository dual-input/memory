---
title: How does Dual Input read a gauge's own JavaScript?
about: [profiles, sync/state-sync]
date: 2026-12-04
code: [src/platform/sim-variables/panel/src/instrument-reads.ts, src/platform/sim-variables/src/panels.rs, src/engines/profile-engine/src/names.rs]
---

A small script of ours, running in the same cockpit panel as the gauge, reads the value four times a second and sends each change to Dual Input. It only looks at stored values, and never runs any of the gauge's code.

Many gauges in the sim are small web pages, and some keep a setting only in their own JavaScript, where no variable of the sim's shows it. The Baron 58P's ADF receiver keeps its BFO setting that way. A profile, the file that tells Dual Input what to sync in one aircraft, names such a value with `instrument()`:

```yaml
adf_bfo:
  name: ADF BFO
  read: instrument('KR87A', 'bfoMode')
  write:
    toggle: H('adf_bfo')
```

`KR87A` is the gauge's key, and `bfoMode` is the path to the value inside the gauge. `instrument()` only reads. To change the setting on the other pilot's PC, the profile sends the gauge the `H:` event its own button sends, and the gauge changes the value itself.

[What can a profile name?](what-can-a-profile-name.md) has the call's form, and [Functions](https://docs.dualinput.app/profile-authors/functions) teaches it to authors.

## From the gauge to the crew

1. The core, Dual Input's main program on each pilot's PC, starts the script in every cockpit panel that holds a gauge the profile names. The script is a panel module called `instrument-reads` ([how does a cockpit panel get its panel modules?](how-does-a-cockpit-panel-get-its-panel-modules.md)).
2. The module says which gauges its panel holds, and the core answers with the paths to read there, each with a number.
3. The module reads every path at once, then again every 250ms. After each round it sends one message with the readings that changed, or nothing if none did.
4. The core treats each reading as it does a variable's, so [state sync](../../parts/sync/state-sync.md) sends a pilot's change to the crew.
5. When nothing watches a gauge in that panel any more, as after the profile unloads, the core stops the module.

Each message is an input that the core records, so a replay of a recorded flight reads the same values again.

The module isn't state sync's alone. It serves every feature that watches an `instrument()`, such as the profile extension's [live values](how-does-the-extension-show-live-values.md) ([how does sim-variables share watches and actions?](how-does-sim-variables-share-watches-and-actions.md)).

## What a path can reach

A path is names separated by dots, such as `weatherRadarMainMap.map.radarHold`, and starts at the gauge's object. Each step has to be a plain value that the object before it holds itself, like the fields a gauge sets up as it's created. The module looks up what's stored under that name, and runs nothing to get it. So a path can't:

- **call a function.** The path `getWaypoint()` looks for a field with that name, parentheses included.
- **go through a getter,** which is code that runs when a value is read.
- **reach anything the object inherits,** such as `constructor`.
- **reach a field with a dot in its name,** since the dot would split it. Any other name works, such as `nav-1` or `VOR 1`.

Because a path calls nothing, reading can't change the gauge, and a profile still reaches no files and no network. The cost is that a value a gauge only gives out through a function stays out of reach. [The 58P radar's range](../findings/what-do-the-58ps-gauges-keep-to-themselves.md) may be one: the gauge gets it by calling a function, and we don't know whether a field holds it too. [What does a cockpit instrument hold in its fields?](../findings/what-does-a-cockpit-instrument-hold-in-its-fields.md) shows what paths find in real gauges.

A gauge's object is also an element of its web page. An element inherits its links to the rest of the page, such as `ownerDocument`, so a path can't follow them. That holds in Coherent GT, the browser inside the sim, too: on 2026-11-28 we listed every field that six instruments of the sim's Cessna 172 hold themselves, and none was such a link (`experiments/areas/profiles/results/`, the files that start with `p10-`). We haven't tried a path through `ownerDocument` itself, which should fail.

## What a reading gives

| The path leads to | The entry gets |
| --- | --- |
| A finite number | The number |
| `true` or `false` | 1 or 0 |
| Text, when the `instrument()` ends in `'string'` | The text, up to 4,096 characters |
| `null` or `undefined`, at any step, when the call ends in `.fallback()` | [The fallback's value](../decisions/why-can-an-instrument-read-take-a-fallback.md) |
| Anything else: a field that isn't there, an object, or a value of the other kind | An error |

A failing path sends its error once, and not again until it has read a value in between. The log says why it failed, and the pilot gets a ["Couldn't sync"](what-does-a-pilot-see-of-sync.md) card, once for each entry each time the profile loads. So a typo in a path, or a field that an aircraft update renamed, shows the first time the profile loads.

If the entry was never read, the crew's changes to it are dropped. If the path worked before it failed, the entry keeps its last reading.

## Why every 250ms

Reading after each `H:` event would miss changes that come without one. The 58P's altitude selector, for example, copies the autopilot's vertical speed target whenever that changes. So the module reads on a timer.

250ms is a starting value. It's well inside the 1.5s that Dual Input waits for a write to show ([how is a write checked?](how-is-a-write-checked.md)). It also means:

- A pilot's change is seen up to 250ms late.
- A value that changes and changes back between two reads is never seen.
- When a pilot changes a gauge's value and then, within 250ms, the mode it depends on, the mode can reach the crew first.

The module should add no frame time we can measure, but we haven't measured it. The nearest figure is about 2µs a field, from reading a whole GPS at once.

It also stays out of the pilot's way. It adds no listener to a gauge and wraps none of its functions, so it can't hold up a click, and a read that fails leaves the gauge running.

## Before the first reading

A crew member's change to a value this PC hasn't read yet waits for the first reading ([why does a write wait for the first reading?](../decisions/why-does-a-write-wait-for-the-first-reading.md)). It matters here for a pilot who joins late, since the crew's values can arrive before their own panels have answered. Without the wait, the event that flips a setting could flip one that already matched.

## When no panel has the gauge

Then no module reads the path, and state sync gets neither a value nor an error, so it can't tell that no reading is coming. A mistyped key does the same. Only an author with the profile open sees it, since [the extension marks a gauge that no panel holds](how-does-the-extension-show-live-values.md#when-a-name-is-wrong). A crew member's change to that entry waits:

- **In a catch-up,** when a PC takes on the crew's cockpit, Dual Input gives up after 1.5s and shows the "Couldn't sync" card.
- **In flight,** it waits and nobody is told, which is [an open bug](../items/a-change-to-an-entry-that-never-reads-waits-silently.md).

## When two panels have the gauge

Both panels' modules read the path and send their readings, and the core can't tell which panel one came from. The entry holds whichever came last.

- **While the two copies agree, this does no harm.** The same value arriving twice is no change.
- **If they differ,** the first reading is taken as where the gauge stands, and the second counts as this pilot's change, which goes to the crew if the flight has started. From then on, a change in either copy does too.

A key's form decides how many gauges it can match. Some gauges are opened with settings, which follow a `|` in the full key, as in `KAS297B_1|Index=1`. The name alone, `KAS297B_1`, matches every gauge with that name, whatever its settings. The full key matches only a gauge with those settings, so it can pick one of two copies that differ there. When two panels hold the same full key, a profile can't choose between them. Within one panel, only the first gauge with a given full key counts.

The 58P has such a pair: two of its panels each hold a gauge called `GNS_DISABLED`, seen in the sim on 2026-11-23. No entry in its profile reads it. What happens with two copies comes from reading the code, and we haven't tried it in the sim.

`H:` events work differently: [one panel hears them all](../decisions/why-does-one-panel-hear-every-h-event.md), since every panel gets every event.

## Known limit

If a panel reloads in flight, its gauges go back to their starting values, and Dual Input sends those as this pilot's changes. The only way we know of to reload one in flight is the sim's Developer Mode, though we haven't verified that there's no other.

## In the code

`instruments_rule` in `panels.rs` picks the panels, and `send_paths` sends each its paths. In `instrument-reads.ts`, `walk` follows a path, `reading` converts what it finds, and `EVERY_MS` is the 250ms.

Three places have to agree on what a path is, so change them together: `walk`, `instrument_path` in `names.rs`, and `names` and `read` in `src/features/authoring/panel/src/inspector.ts`, the [instrument inspector](how-does-the-instrument-inspector-work.md), which shows authors the fields to pick from.

The module's tests are in `src/platform/sim-variables/panel/test/modules.test.ts`, and a bench case in `tools/bench/scenarios/state-sync.ts` syncs a gauge's value between two cores. In the sim, on 2026-11-23, the module saw the BFO button pressed on the 58P's ADF receiver, and a stand-in for the second pilot flipped its own (`experiments/areas/profiles/results/2026-11-23-authoring-in-the-sim.txt`).

## History

- 2026-12-04: A path that met `null` or `undefined` always read an error, since there was no `.fallback()`.
- 2026-11-29: A path took only plain names and whole numbers, so a field called `nav-1` couldn't be read.
- 2026-11-22: The module belonged to state sync and took only the gauges the profile named. A module that's already running takes no new gauges, so a second `instrument()` watched later in the same panel would never have been read.
- 2026-11-21: `instrument()` had no `'string'`. Numbers and text both came through as they were, and a write function had to convert them.
