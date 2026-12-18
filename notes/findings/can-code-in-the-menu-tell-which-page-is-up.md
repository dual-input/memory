---
title: Can code in the menu tell which page is up?
about: [sim/menu]
date: 2026-10-06
evidence: measured
seen_on: [MSFS 2024 SU6, SunRise 12.2.282174.999]
code: [src/sim-package/pages/menu.ts, experiments/areas/interface/p12-menu-navigate.mjs]
---

Yes. Code in `mainUi`, the menu's page, can see which master page is up and which large page components are on screen, and between them they name the page. The master page is the root component that holds everything else. It tells the main menu from a flight. The page components show whether the pilot is at the start screen, the home page, the world map, Settings, or Ready to fly. But nothing we found takes the menu back to its home page while the sim is behind another window. So code that finds the pilot on a page it doesn't expect can only tell them.

## What names the page

Measured on 2026-10-06 through the inspector in `mainUi`, standing in for our script, which runs in that page ([how a package gets a script into the sim's menu](how-does-a-package-get-a-script-into-the-sims-menu.md)):

- **The master page** is `MasterPage` in the main menu and `MasterPage_InGame` in a flight. The pause menu puts `MasterPage_Pause` on top of `MasterPage_InGame`.
- **The large page components on screen** name the page:

  | Component | Page |
  | --- | --- |
  | `Startpage` | The start screen |
  | `Homepage` | The home page |
  | `FreeFlightPage` | Free flight's world map |
  | `OptionsPage` | Settings |
  | `InstallPage` | The setup on the sim's first start |
  | `Career_ConfirmationPage` | Ready to fly |

Each is a `ui-resource-element` carrying its component's name in `name`. Probe p12 counted a component as the page when it had "page" in its name, was visible, and covered at least a quarter of the window each way. It left out the layers that are always there and say nothing about the page: `MasterPage`, `BlurPage`, `MenuBarPage`, and `TitlePage`.

## Nothing we found takes the menu home

- **A flow event.** A flow event is one of the sim's own: the menu's code sends one by name to the sim's native state machine, which decides which screen comes next, with `engine.trigger("LAUNCH_FLOW_EVENT_FROM_VIEW", ...)` (read in fs-base-ui, `html_ui/Global/lib.js`, `LaunchFlowEvent`). The start screen's Start button sends `SHOW_WORLDMAP_HOMEPAGE` (read in fs-base-ui 0.1.10, `html_ui/Global/pkg/base.bundle.js`, `StartPageManipulator.setButtons`). Sent the same way, it left the main menu's Settings, and the pause menu's, as they were for 10s. Of the 147 flow events in the menu's code, none is a plain back.
- **A Home button.** The menu has none: its bar holds the profile, notifications, settings, the marketplace, communications, and friends.
- **Back.** Back is the input action `KEY_MENU_SR_BACK`. Its button in the menu's input bar has a callback that leaves it to the sim (read in `base.bundle.js` and `lib.js`). SimConnect, the sim's interface for outside programs, refused both `MENU_SR_BACK` and `KEY_MENU_SR_BACK` with `NAME_UNRECOGNIZED`.
- **Escape**, pressed into the sim's window after our code had brought that window to the front, took Settings to the home page in one press. But it only works with the sim in front, and a pilot can have any window there, so it's too fragile to count on.

So we decided on 2026-10-06 that Join reads where the pilot is, and on a page outside its path shows the pilot an error rather than trying to get home.

## What Dual Input does with it

Dual Input's menu script reads the page in `masterPage` (`src/sim-package/pages/menu.ts`). It reports `in-game` when `MasterPage_InGame` is there, so a flight with the pause menu open counts as a flight. Otherwise it reports `world-map` when `FreeFlightPage` is there, `main` when `MasterPage` is, and `unknown` when none of them is. The world map sits over the main menu's master page, which is why `FreeFlightPage` is checked before `MasterPage`. The script found it that way in the sim on 2026-11-17. It looks every 500ms, and tells the core's sim service whenever the answer changes. That's how the aircraft picker and Join know the pilot is at the world map ([how the aircraft picker loads an aircraft](../how-it-works/how-does-the-aircraft-picker-load-an-aircraft.md)).

The script doesn't use the start screen's, home page's, Settings', or Ready to fly's components to name the page, and it never tries to get the menu home.

## Where to check

The probe is `experiments/areas/interface/p12-menu-navigate.mjs`. It wrote its runs to `results/p12-menu-navigate.ndjson`. The tests of back and Escape ran from scratch scripts, with no run file.
