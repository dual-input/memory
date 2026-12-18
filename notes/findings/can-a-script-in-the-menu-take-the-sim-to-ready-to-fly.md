---
title: Can a script in the menu take the sim to Ready to fly?
about: [sim/menu, sim/loading]
date: 2026-10-06
evidence: measured
seen_on: [MSFS 2024 SU6, SunRise 12.2.282174.999, Black Square Baron 58P Professional]
code: [src/sim-package/pages/world-map.ts, experiments/areas/interface/p10-menu-package.mjs, experiments/areas/interface/p10-ready.mjs]
---

Yes. With nobody at the sim, a script of ours in the menu's page started from a sim that wasn't running. It pressed Start and Free flight, set up the flight on the world map, started it, and pressed Ready to fly. The flight started 164.5s after Steam was asked to start the sim. 132s of that was the sim starting up before our script was there. The script pressed each button by sending it mouse events, and found the button by the names the menu's own code uses.

## The run

On 2026-10-06, our test package's copy of BlurPage brought the script into `mainUi`, the menu's page ([how a package gets a script into the sim's menu](how-does-a-package-get-a-script-into-the-sims-menu.md)). The script polled the probe p10 on 127.0.0.1 and ran each step p10 sent, as Dual Input's core would. p10 asked for KSEA, a stand whose name has PARKING in it, the Black Square Baron 58P Professional, and "the livery after the first", as the run file puts it.

| From the launch | Step |
| --- | --- |
| 0s | Steam asked to start the sim |
| 132.1s | Our script running in `mainUi`, with the start screen up |
| 132.3s | The start screen's Start button up |
| 133.0s | Pressed Start |
| 133.6s | The home page up |
| 134.4s | Pressed Free flight |
| 134.8s | The home page gone |
| 141.5s | KSEA, PARKING 294 -- RAMP GA MEDIUM, the Baron 58P, and its livery N515MR all set |
| 142.2s | Started the flight with `launchFlight` |
| 142.4s | `FlightLoaded`, the sim's signal that a flight is loading |
| 163.9s | The Ready to fly button up |
| 164.5s | Pressed Ready to fly, and `RTC_END`, the sim's signal that the flight has started, came at once |

The loaded flight's `TITLE` read "Black Square Baron 58P Professional N515MR". How the script set the departure, stand, aircraft, and livery, and started the flight, is in [how does code set up a flight on the world map?](how-does-code-set-up-a-flight-on-the-world-map.md). How the sim loads a flight is under [loading](../../parts/sim/loading.md).

An earlier run that day, with our copy of MenuBarPage loading the script, got as far as `FlightLoaded` on the same timeline, 3 to 4s earlier at each step: the script was there at 128.2s, and `FlightLoaded` came at 138.8s. A separate run, p10-ready, had the script press Ready to fly alone, and `RTC_END` came 0.5s after p10 asked for the press.

## How the script found and pressed each button

It pressed each button the way a mouse would: `mouseover`, `mousedown`, `mouseup`, and `click`, sent at the button's center to whichever element was on top there.

It found each button by the names the button's page exposes. A cooked component can expose some of its parts by name, and the menu's own code reaches its buttons that way, as the start page's code takes `getExposedChild("Button_Start")` (read in fs-base-ui 0.1.10, `html_ui/Global/pkg/base.bundle.js`, `StartPageManipulator`):

| Button | Found through | The element it is |
| --- | --- | --- |
| Start | `Startpage`, then `Button_Start` | `TileButton_Start_Special` |
| Free flight | `Homepage`, then `Tiles`, then `FreeflightButton` | `Home_TileRegular_Freeflight` |
| Ready to fly | `Career_ConfirmationPage`, then `ReadyButton` | `TextButton_Large_Special_Ready` |

Ready to fly in free flight is the career mode's confirmation page, reused.

**The elements' own names mislead.** On the start screen, the element named `TileButton_Start` is the Accessibility button, and Start is `TileButton_Start_Special`. An early press by the name `TileButton_Start` opened the first-boot accessibility setup. Its run file is `p10-menu-package-2026-10-06-18-48-39.ndjson`.

## Where the pilot is after Ready to fly

The sim put the pilot outside on foot, in walkaround mode beside the aircraft, which is where it starts a pilot by default. The last step of the run file's timeline says "in the cockpit", but that's the probe's set wording for `RTC_END`, not something it read. The sim may have an option to start in the cockpit, but we haven't checked.

## What Dual Input does with it

Dual Input's menu script presses only Ready to fly, the way p10 pressed it, through the exposed names `Career_ConfirmationPage` and `ReadyButton`. It waits up to 20s for the button (`ready` in `src/sim-package/pages/world-map.ts`). The script has no press for Start or Free flight, so the world map's requests need the pilot to be at the world map already ([can code in the menu tell which page is up?](can-code-in-the-menu-tell-which-page-is-up.md)). Our copy of BlurPage still brings the script in from the first screen.

## Not run

- The Microsoft Store edition of the sim.
- A run from anywhere but a sim that isn't running.
- Whether the sim can be told to start a pilot in the cockpit rather than on foot.

## Where to check

In `experiments/areas/interface/results/`:

- The whole run: `p10-menu-package-2026-10-06-19-37-47.txt`.
- The earlier run to `FlightLoaded`: `-18-56-13.txt`.
- The Ready to fly press alone: `p10-ready-2026-10-06-19-11-16.txt`.

The way the script finds buttons by their exposed names is in `experiments/areas/interface/menu/build.mjs`.
