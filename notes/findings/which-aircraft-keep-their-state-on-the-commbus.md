---
title: Which aircraft keep their state on the CommBus?
about: [sim/commbus, aircraft/a220, aircraft/pa-24, aircraft/a350]
date: 2026-09-30
evidence: measured
seen_on: ["MSFS 2024, build not recorded", "synaptic-aircraft-a220, version not recorded", a2a-aircraft-pa24 2.1.3, inibuilds-aircraft-a350 1.2.6]
code: [experiments/areas/commbus/]
---

Of the three we looked at, only the Synaptic A220. The iniBuilds A350 uses the CommBus for its tablets and its printer, and the A2A PA-24 doesn't use it.

The [CommBus](../../parts/sim/commbus.md) is the sim's channel for messages between an aircraft's own code, the sim's screens, and outside programs. An aircraft's state is what its cockpit shows and how it's set, such as a radio's frequency. To sync a cockpit, Dual Input has to find that state somewhere it can read. It reads variables and events today, and nothing from an aircraft's CommBus.

| Aircraft | On the CommBus | Where else its state is |
| --- | --- | --- |
| [A220](../../parts/aircraft/a220.md) | Nearly everything its displays show ([the details](what-does-the-a220-send-on-the-commbus.md)) | Most of its switches are in variables of its own, `L:A22X …`, and a few, such as the batteries', in the sim's standard ones, `A:` |
| [A350](../../parts/aircraft/a350.md) | Messages for its tablets and its printer | Inside its own compiled code, with its controls in variables of its own, `L:INI_…` |
| [PA-24](../../parts/aircraft/pa-24.md) | Nothing | Mostly in variables of its own, `L:`, and some in the sim's standard ones, `A:` |

## Why they differ

An aircraft's systems usually run in a module, compiled code inside the sim. What matters is who draws the displays.

- **The A220's** are drawn by separate JavaScript, so its module has to send them everything they show. That's the kind of aircraft where listening pays off.
- **The A350's** are nearly all drawn by the module that runs the systems, so their state never has to leave it.
- **The PA-24's** modules share their state through variables instead.

That's the pattern in three aircraft, not a rule for all of them.

## The A350

On 2026-09-28 we listed what each of its 18 cockpit panels listens for:

- **14 panels** hold 15 gauges drawn by compiled code. They listen for nothing of the aircraft's.
- **Two panels for the flight attendants** are drawn by JavaScript, and listen for nothing of the aircraft's either.
- **The two tablets** listen for 19 and 20 names of the aircraft's. All are the tablet's business: flight setup (`updateDepartureICAO`), performance (`ToDataRequest`), company messages (`AOCMessage`), charts and navigation data from Navigraph (`NAVIGRAPH_Event`), and failures (`FailureResetByEnum`).

The printer is a page outside the cockpit panels, so that list missed it. Its file shows it listening for `PRINTCALLBACK`.

What the tablets send to the module is less clear. Two names are in the tablet's JavaScript, `ManualFailureToggleCommand` and `NavigraphUpdateRequested`. Others, such as `UpdateFMGS1_1`, appear only as text in the module, and are probably flight plan and performance data on their way to the flight computer (unverified). A listener in a page hears only what's sent to pages, so seeing these would take a wrapper around the tablet's own sending function.

We didn't record any of this traffic, since the Navigraph messages can carry a pilot's access token.

## The PA-24

None of its 16 cockpit panels listened for a name of the aircraft's, and none of its five modules can use the CommBus. Its files show where its state is. Most is in `L:` variables. The radio frequencies, course setting (OBS), transponder code, altimeter setting, avionics master, and fuel pump switch are in the sim's `A:` variables.

## How to tell for another aircraft

**Search its modules.** A module can only call functions of the sim that its file names, so one that uses the CommBus has the function's name in it:

```sh
grep -a -o 'fsCommBus[A-Za-z]*' systems.wasm
```

The A220's `systems.wasm` gives `fsCommBusCall`, `fsCommBusRegister`, and `fsCommBusUnregisterAll`, and the PA-24's five modules give nothing. A module could also reach the CommBus through SimConnect, so search for `CommBusEvent` as well.

A match says only that the module uses the CommBus, not what for. Both of the A350's modules match: the one that runs the aircraft, and Navigraph's, which holds navigation data.

**Then list what its panels listen for,** in the running sim ([how](how-can-a-script-list-what-a-panel-hears-on-the-commbus.md)). If the names cover speeds, radios, and fuel, the state is there.

An aircraft whose files are encrypted, as some from the Marketplace are, allows only the second step.

## Where to check

- The panels, the modules, and the A350 module's text: `a350-check-2026-09-28.txt` and `pa24-check-2026-09-28.txt`, in `experiments/areas/commbus/results/`. The A220's panels are in `p02-commbus-watch-2026-09-28-18-22-39.txt` there. Every panel also lists `FSC_CLIENT_EVENT`, which belongs to FS Copilot, another shared-cockpit app that was installed at the time. The counts here leave it out.
- The A350's files, version 1.2.6: `panel.cfg` for the panels, `A350_Printer.js` for the printer, and `ini-efb-a350.js` for the tablet.
- The PA-24's files, version 2.1.3: `PA24_250_INTERIOR.xml`, `a2a_avionics.xml`, `code_pa24_r.xml`, and `code_pa24_m.xml`.
- The A220's switches were read in the files of version 1.0.8, on 2026-09-04.

## History

- 2026-09-30: We took all of the PA-24's state to be in `L:` variables, and the A350's tablets to be its only JavaScript, with 15 panels of compiled gauges. The two aircraft's files showed the PA-24's `A:` variables, the A350's printer and flight attendant panels, and 15 gauges on 14 panels.
