---
title: What names does Dual Input share with the sim?
about: [architecture/in-the-sim]
date: 2026-12-03
code: [src/engines/messages/src/module.rs, src/engines/messages/src/clients.rs, src/platform/panel-bridge/src/start.ts, src/platform/efb-shell/src/sim-window.ts, src/platform/efb-shell/src/register.ts, src/packages/ui/src/lib/sim.ts, src/sim-package/pages/world-map.ts, src/sim-package/panel/InGamePanels/dualinput-banner.xml, src/features/avatars/routines/src/solve.rs, src/features/authoring/core/src/paths.rs, tools/lib/pages.ts, tools/sim]
---

Names of twelve kinds, all spelled `DUALINPUT_`, then the kind, then a name of their own, such as `DUALINPUT_ROUTINE_FOLLOW`. They're what our programs, pages, and 3D objects use to find each other inside the sim, such as a variable, a block of memory, or an object's title. The sim keeps one list of each for every add-on, so anything we add there can meet a name of someone else's.

**To name something in the sim, [use a kind from the table](#the-kinds), or [add a new kind to it](#adding-a-name).** An experiment [uses its own ID instead](#names-in-an-experiment).

## Why they're spelled this way

- **`DUALINPUT_` keeps ours apart from other add-ons'.** Two add-ons that pick the same name read and overwrite each other's data. `FSC_` and `FSCEDITOR_` are taken: FS Copilot, another shared-cockpit add-on, uses the first, and fsc-editor, an earlier tool of ours, the second.
- **The kind says what owns a name.** Someone who meets one in the sim's developer tools knows where in our code to look.
- **The kind also keeps ours apart from each other.** Our module, the code of ours that runs inside the sim, has a memory block for its status, `DUALINPUT_MODULE_STATUS`, and one for each routine, a piece of work it does every frame. Without kinds, a routine named `MODULE_STATUS` would take the status block's name.

We decided on it on 2026-10-15 (user).

Our own code relies on the start as well. When one pilot's AI traffic is shown to the crew, [every object whose title starts with `DUALINPUT_` is left out](../decisions/which-of-a-sims-traffic-is-shared.md), since it's one of ours.

## The kinds

The sim shares names in these places:

- **Client data areas** are blocks of memory that programs and modules trade data through.
- **The [CommBus](../../parts/sim/commbus.md)** carries events between the sim's pages, modules, and programs.
- **A page's `window`** is the global object that every script in one page of the sim shares. [The sim's screens are web pages](../../parts/sim/pages.md).
- **[Variables](../../parts/sim/variables.md)** are named values. The whole sim shares an `L:` variable. A [`Z:` variable](../findings/what-is-a-z-variable.md) belongs to one object, and an `O:` variable to one component of an aircraft's model, such as a button.

After the first name in a cell, a name that starts with `_` has the same start as the first.

| Kind | Where the sim shares it | Whose it is | Names now |
| --- | --- | --- | --- |
| `ROUTINE` | Client data areas | [The routine host](how-does-our-module-run-a-features-routine.md), which runs our module's routines. Each holds what the core, our program outside the sim, sends one routine | `DUALINPUT_ROUTINE_HOLD`, `_CAMERA`, `_EVENTS`, `_LEAD`, `_FOLLOW`, `_FIGURE`, `_TRAFFIC` |
| `REPORT` | Client data areas | The routine host. Each holds what a routine sends back | `DUALINPUT_REPORT_LEAD`, `_CAMERA` |
| `MODULE` | Client data areas | The routine host | `DUALINPUT_MODULE_STATUS`, which [shows that the module is running](what-happens-when-our-module-stops.md#how-the-core-knows) |
| `CORE` | The CommBus | The core's sim service | `DUALINPUT_CORE_ANNOUNCE`, which [tells our pages where the core is](how-does-a-page-in-the-sim-find-and-join-the-core.md) |
| `BRIDGE` | A cockpit panel's `window` | The panel bridge, [our script in each of the cockpit's panels](how-does-our-vcockpit-js-load-the-panel-bridge.md) | `DUALINPUT_BRIDGE_API`, `_PENDING`, and `_UNLOCK`, [the way out](how-does-our-vcockpit-js-load-the-panel-bridge.md#the-way-out) if one of our scripts blocks a pilot's input |
| `MENU` | The `window` of the sim's main menu, and the ID a search on the world map carries | [The menu script](../decisions/why-do-the-world-maps-requests-go-through-a-script-in-the-menu.md), which works the world map for a pilot who joins | `DUALINPUT_MENU_LOADED`, which keeps it from loading twice, and `_SEARCH`, which brings its search's results back to it, not to the world map's own search box |
| `FIGURE` | Objects' titles, `Z:` variables, and the parts of a pilot's outfit | Avatars, which [draws the other pilots](how-does-each-pc-draw-the-figures.md#names-shared-with-the-sim) | `DUALINPUT_FIGURE_PILOT`, the figure. `Z:DUALINPUT_FIGURE_HEAD_YAW` and 26 more for its joints, with `_COLOR` and `_SHOWS`. `DUALINPUT_FIGURE_INVISIBLE`, the outfit that [hides the sim's own avatar](how-does-a-pilot-hide-the-sims-own-avatar.md) |
| `UI` | The `window` of the EFB, the cockpit's tablet, and the sim's calls for the keyboard | The kit, the components our screens draw with | `DUALINPUT_UI_RELEASE_KEYBOARD` and `_FIELD`, which [give the keyboard back to the sim](../decisions/why-does-the-kit-listen-for-mouse-events-and-ask-for-the-keyboard-itself.md) after typing |
| `EFB` | The EFB's `window`, and `L:` variables | The shell of our EFB app | `DUALINPUT_EFB_REGISTERED`, which keeps the app from [joining the EFB](../findings/how-does-an-app-join-the-sims-efb.md) twice, and `L:DUALINPUT_EFB_ON_SCREEN` |
| `BANNER` | `L:` variables, and the sim's lists of panels and toolbar icons | The banner, which shows notifications over the sim | `L:DUALINPUT_BANNER_OPEN_EFB` and `_RESIZED`, [which it shares with the EFB app](how-does-the-banners-panel-open-and-close.md#what-the-two-pages-share). `PANEL_DUALINPUT_BANNER` and `ICON_TOOLBAR_DUALINPUT_BANNER` |
| `AUTHORING` | `O:` variables | Authoring, which serves our VS Code extension for profiles | `O:DUALINPUT_AUTHORING_CHECK`, a component that doesn't exist, which it uses to [check an author's path](how-does-authoring-check-o-paths.md) |
| `CHECK` | A cockpit panel's `window` | The scripts in `tools/sim/`, which check Dual Input beside the real sim and keep their readings there | `DUALINPUT_CHECK_HEARD`, `_MOUSE`, `_FLIGHT`, `_HANDOVER`, `_READINGS` |

Two names start with something else. The sim starts its own panels' names with `PANEL_` and its toolbar icons' with `ICON_TOOLBAR_`, so the banner's do too, and ours follows.

## Adding a name

1. **Pick the kind by what owns the name,** not by where the sim keeps it. A new routine's memory blocks get their kind by themselves, from its `RoutineId`.
2. **If none fits, make a new kind, and add it to the table here** with the change that makes it. Agents and developers come to this note to see what's taken.
3. **Give each kind one owner.** A feature with names of its own gets a kind of its own, as avatars and authoring have.

No program checks any of this, so it's up to whoever reviews the change.

**To find a name in the code,** search `src/` and `tools/` for its start, such as `DUALINPUT_FIGURE_`, since some are put together from pieces. `DUALINPUT_MENU_LOADED` is set only in `tools/lib/pages.ts`, which writes the loader around the menu script.

**Some names are written in more than one place,** and nothing fails to build if only one of them changes:

| Name | Where |
| --- | --- |
| `DUALINPUT_CORE_ANNOUNCE` | `src/engines/messages/src/clients.rs` and `src/engines/page-client/src/page-client.ts` |
| `DUALINPUT_ROUTINE_` | `src/engines/messages/src/module.rs` and `tools/bench/cores.ts` |
| `DUALINPUT_REPORT_` | `src/engines/messages/src/module.rs` and `src/engines/stand-in-sim/src/lib.rs` |
| `PANEL_DUALINPUT_BANNER` | `sim-window.ts` in `src/platform/efb-shell/src/`, `src/sim-package/panel/InGamePanels/dualinput-banner.xml`, and `src/sim-package/pages/banner.html` |
| The three `L:` variables of the banner and the EFB app | The code of [both pages](how-does-the-banners-panel-open-and-close.md#what-the-two-pages-share) |
| `DUALINPUT_BRIDGE_API` | `src/platform/panel-bridge/`, in `src/start.ts` and `vcockpit/create.js`, and each panel module's own file, such as `src/features/pointer-sync/panel/pointer-sync.ts` |
| `DUALINPUT_BRIDGE_PENDING` | `src/platform/panel-bridge/`, in `src/start.ts`, `vcockpit/top.js`, and `vcockpit/create.js` |
| `DUALINPUT_FIGURE_PILOT` | `src/features/avatars/`, in `core/src/crew.rs` and `figure/model.ts`, and `tools/profile-author/src/seats.rs` |
| The figure's `Z:` variables | `src/features/avatars/`, in `routines/src/lib.rs`, `routines/src/solve.rs`, and `figure/model.ts` |
| `DUALINPUT_FIGURE_INVISIBLE` | `src/features/avatars/`, in `figure/outfit.ts` and `outfit/DUALINPUT_FIGURE_INVISIBLE.part.cfg` |

## Names in an experiment

An experiment, one of the tryouts in `experiments/`, puts its own ID where the kind goes, as in `L:DUALINPUT_P29_UPDATE_P50`. That keeps it apart from Dual Input's own names, and says which experiment a name came from.

Those from before 2026-10-19 start with `CROSSCHECK_` instead, such as `L:CROSSCHECK_P13_PORT`. Dual Input had another name until then, and those experiments keep it.

## What isn't in the table

- **Files and folders.** Those we add to the sim have `DualInput` or `dualinput` in their name or their folder's, such as `html_ui/DualInput/`.
- **Settings for our own programs and tools,** which Windows calls environment variables, such as `DUALINPUT_BENCH_CORE`. They start with `DUALINPUT_` too, but the sim never sees them.
- **`DUALINPUT_DEV`,** which our pages use only while a developer views them in a browser.

## History

- 2026-12-03: There was no `AUTHORING`.
- 2026-11-27: `DUALINPUT_ROUTINE_EVENTS` was `DUALINPUT_ROUTINE_HTML_AND_INPUT_EVENTS`, and before 2026-11-22 `DUALINPUT_ROUTINE_NAMED_EVENTS`. Its routine makes the sim's events, and the name changed with the kinds it makes.
- 2026-10-19: Every name started with `CROSSCHECK_`, from the name Dual Input had then.
