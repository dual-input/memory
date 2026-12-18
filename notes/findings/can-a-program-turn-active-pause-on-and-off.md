---
title: Can a program turn active pause on and off?
about: [sim/time-and-pause]
date: 2026-10-16
evidence: measured
seen_on: [MSFS 2024 SunRise 12.2.282174.999, bksq-aircraft-baronpro 0.1.1]
code: [experiments/areas/environment/p02-active-pause.mjs, src/features/rate-and-pause/]
---

Yes, but only with the call the sim's own toolbar makes, `Coherent.call("TOOLBAR_SET_ACTIVE_PAUSE", on)`, and only from the toolbar's document or the EFB's. No SimConnect event we tried does it, and a cockpit panel or the main menu can't make the call.

Active pause is the pause that stops the sim's clock, as [what does each of the sim's pauses do?](what-does-each-of-the-sims-pauses-do.md) has. The sim's documentation lists it only as an input action, `KEY_ACTIVE_PAUSE_TOGGLE` in the context `INGAME_UI` (read in the MSFS 2024 SDK, `Tools/Setup_InputProfiles/action.actiondb`), and not among the key events in `WASM/include/MSFS/Types/MSFS_EventsEnum.h`. The toolbar's button makes the call above (read in fs-base-ui, `html_ui/JS/Services/ToolBarPanels.js`, `setActivePause`).

## What we tried

On 2026-10-16, in a parked Baron 58P with nobody touching the sim, a probe tried each of these and watched `Pause_EX1` and the sim's clock for 2.5 seconds. The calls in the sim's documents went through its inspector, with the EFB closed.

| Tried | Active pause | The sim's clock |
| --- | --- | --- |
| `K:PAUSE_ON`, `K:PAUSE_OFF`, `K:PAUSE_TOGGLE` | No: `K:PAUSE_ON` raised the sim pause, and the toggle nothing | Ran |
| `ACTIVE_PAUSE_TOGGLE`, `TOGGLE_ACTIVE_PAUSE`, `ACTIVE_PAUSE_ON`, `ACTIVE_PAUSE_SET` through SimConnect | No: SimConnect refused each name as `NAME_UNRECOGNIZED` | Ran |
| The call, true then false, in the toolbar's document | On, then off, and the call resolved | Stopped, −0.17x, then 0.96x |
| The same in the EFB's document | On, then off, and the call resolved | Stopped, −0.20x, then 0.94x |
| The same in a cockpit panel's document, `VCockpit60 - WeatherSquare4000_int` | No: "TOOLBAR_SET_ACTIVE_PAUSE not bound", and `Coherent.trigger` did nothing either | Ran |
| The same in mainUi, the main menu's document, by `engine.call` | No: the same "not bound", and `engine.trigger` did nothing | Ran |

`K:PAUSE_SET` 1 raises the full pause, not active pause, and stops SimConnect's data until it's cleared.

## How Dual Input does it

Dual Input syncs active pause from every pilot, so a PC has to set it when another pilot presses it. The core's rate-and-pause feature asks its part in the [EFB app](../../parts/efb-app.md), which runs in the EFB's document from the sim's start, with the EFB closed, to make the call (`src/features/rate-and-pause/efb/index.ts`). In the sim on 2026-11-17, another pilot's press set this sim's active pause within 264ms.

The core decides when to ask (`src/features/rate-and-pause/core/src/lib.rs`):

- A pilot's own press, seen as a change of `Pause_EX1`'s active pause flag, goes to the crew, and every PC follows it, only while that pilot is in the flight.
- A change the core asked for itself goes to nobody. The core remembers each ask for 2 seconds, so the flag it brings back isn't taken for a press.
- With no EFB app connected, nothing can set the pause. When the app connects again, the core asks it for the crew's pause then.
- An ask whose call changed nothing leaves this sim off the crew's pause until the crew's next press, a known limit.

## Where to check

- The run: `experiments/areas/environment/results/p02-active-pause-2026-10-16-16-20-29.txt`
- The bench's cases, with a fake EFB app making the call: `tools/bench/scenarios/rate-and-pause.ts`
