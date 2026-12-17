---
title: Why does one panel hear every `H:` event?
about: [sync/state-sync, sim/html-events]
date: 2026-11-21
rests_on: []
code: [src/platform/sim-variables/src/panels.rs, src/platform/clients/src/panels.rs]
---

So that each event is counted once. The sim sends an H: event to every panel in the cockpit, so if Dual Input listened in all of them, one button press would arrive as many times as there are panels.

A panel is a web page that draws one or more of the cockpit's instruments. An [H: event](../../parts/sim/html-events.md) is a message to those pages, such as "the ADF's set button was pressed". Dual Input listens for them because some controls give no other sign that a pilot used them. In a test in the A350 on 2026-11-10, one event reached all 18 panels.

So Dual Input puts its listener, a small script called `h-events`, in one panel only. It goes to the first panel that connects and has an instrument in it, and only while something listens for an H: event, such as an entry in the aircraft's profile, the file that lists its controls. A profile that only fires H: events doesn't need it. We agreed to listening in one panel on 2026-10-16.

## What it was chosen over

- **A listener in every panel.** It would hear each event once per panel, and something would have to remove the copies.
- **Wrapping each instrument's own event function.** FS Copilot, an earlier shared-cockpit program, does this. It puts our code between the pilot's button and the instrument, so a fault in it could block the button. A separate listener beside the sim's own blocks nothing. That the two work side by side was confirmed in the Baron 58P on 2026-11-09.

## Why the panel is chosen by its connection

State sync used to recognize its panel by the instruments in it. But two of the Baron's panels each hold one instrument with the same name, `GNS_DISABLED`. On 2026-11-21, a test on simulated panels found that both could get the listener, so every event would have arrived twice.

Since then, the part of Dual Input that manages connections, the `clients` crate, makes sure of it: no panel gets the listener while another open connection has it. If the panel reloads, the crate knows it by the panel's name and gives the listener back.

## What it costs

- **It depends on one panel.** If that panel reloads under a different name, the new page may go without the listener until the profile loads again. We haven't checked whether the sim ever renames one.
- **Events meant for one instrument may be missed.** An H: event can name a single instrument as its target. Whether the other panels hear such an event hasn't been tested.

## In the code

- `src/platform/sim-variables/panel/src/h-events.ts` is the listener.
- `one_panel_module` in `src/platform/clients/src/hooks.rs` states the rule, and `answer_panel` in `panels.rs` beside it applies it.
- `tools/bench/scenarios/clients-panels.ts` tests it with two panels that share an instrument name.

Firing an H: event takes a different route, through [calculator code](why-do-events-and-presets-go-as-calculator-code.md). For what happens once one is heard, see [how an event entry syncs](../how-it-works/how-does-an-event-entry-sync.md).

## History

- 2026-11-21: State sync knew its panel by its instruments' keys. Two of the 58P's panels each hold one instrument with the same key, `GNS_DISABLED`, so both could get the module, and every `H:` event would have come twice.
