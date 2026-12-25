---
title: Tick off checklist items once the cockpits agree
about: [session/preflight]
date: 2026-12-25
type: feature
status: later
code: [src/features/state-sync/core/src/lib.rs, src/engines/profile-engine/src/features/state_sync.rs, src/platform/session/src/matching.rs, src/platform/efb-shell/src/session/checklist.tsx]
---

Dual Input would tick an item on the crew's checklist by itself once every pilot's cockpit shows the same thing, so before a flight they'd only have to look at what still differs. Today each pilot ticks the items by hand, and nothing checks them.

This is the Preflight Checklist in Dual Input's app: what every pilot should set before the flight starts, because Dual Input can't line it up for them. [Every pilot gets the same list](../decisions/how-does-the-checklist-show-an-authors-entries.md). It isn't the aircraft's own checklist.

## Which items it could tick

Fewer than it sounds. It depends on what Dual Input can do with the control:

| The control | Could it be ticked? |
| --- | --- |
| Dual Input can read it, but not set it | Yes. This is what the idea is for |
| Dual Input can only count its clicks, as with some knobs | No. It [never sees the real value](../how-it-works/how-does-a-shadow-value-work.md). Every item Dual Input adds by itself is one of these |
| Dual Input can neither read nor count it, such as the page of a display that [keeps it out of a profile's reach](../how-it-works/how-does-dual-input-read-a-gauges-own-javascript.md#what-a-path-can-reach) | No. The pilot ticks it, as today |
| Dual Input can read and set it | It needs no item, since the other cockpits [take the pilot flying's value](../how-it-works/how-does-a-catch-up-run.md) as the flight starts. That includes a knob that has to be turned step by step |

For the first kind, the aircraft's profile, the file that says what syncs, has an entry with `write: none`. Our test profile for the Baron 58P has one for whether its GNS 530 is disabled, for example.

## What it can stand on

- **Dual Input already compares such controls,** but only once the flight has started, and only 1.5 seconds after one changes on another PC. A difference goes to the log, and to [the Sync log](../../parts/profile-extension/sync-log.md) for people who write profiles. No pilot is told.
- **The match check** already does the same job for other things, such as the aircraft's version and livery. Before the flight, each PC shares its own values, and [each compares them and names who differs](../how-it-works/what-does-the-match-check-compare.md). A feature can add an item to it.

## What's missing

- **A way to say what an item is about.** An item in a profile's [`checklist`](../how-it-works/what-does-a-profile-tell-pilots.md#checklist) is only words for pilots: a name, a value, and a description. Nothing ties it to a control.
- **Values that cross before the flight.** Until the flight starts, no PC sends what its cockpit shows, so there's nothing to compare yet. The match check's way could carry them.
- **Ticks that Dual Input can set.** They live only in the app's page, and the core, Dual Input's main program on each PC, doesn't know them.

## What to decide

- **What counts as agreeing:** every cockpit showing the same, or each showing the value on the list. "Random failures: Off" needs the second.
- **What happens when a cockpit changes after the tick,** and whether a pilot can still tick or untick such an item by hand.
- **Whether Ready waits for these items.** Today it waits for none.
- **When to start comparing.** An aircraft goes on setting its own switches for a while after it loads, so a tick before [it has settled](../how-it-works/when-does-an-aircraft-count-as-settled.md) could be wrong.
- **What a pilot who joins later sees.** They get no checklist, and [their catch-up doesn't compare these controls](a-catch-up-doesnt-compare-read-only-entries.md) either.
