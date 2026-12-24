---
title: How does the core know what the sim is doing?
about: [architecture/core/sim-connection, sim/loading]
date: 2026-11-17
code: [src/engines/sim-awareness/src/lib.rs, src/platform/sim-service/src/awareness.rs, src/platform/sim-service/src/seam.rs, src/platform/sim-service/src/menu.rs, src/engines/messages/src/sim.rs, src/sim-package/pages/menu.ts]
---

It listens to the signals the sim sends as it goes, and sorts them into six stages: Closed, Starting, Menu, Loading, Ready to fly, and Flying. The core is the Dual Input program on each pilot's PC. Nearly all the signals come through SimConnect, the sim's interface for outside programs. It sends many for a single load, so the core enters a stage only on the few that mark it for certain.

The code calls this *sim awareness*. It's one function in the crate `sim-awareness`, which takes a signal and gives the new state. It reads no clock and no files, so a test can play it a recorded load and get the same stages.

## The stages

| Stage | What it means | Entered on | From |
| --- | --- | --- | --- |
| Closed | No sim runs, or it's quitting | The sim's quit message, or the end of its process | Any |
| Starting | The sim runs, and nothing has said yet whether it's at the menu or in a flight | The sim's process found | Closed |
| Menu | The main menu or the world map | `BACK_TO_MAIN_MENU` | Any but Closed |
| | | `FLIGHT_END` | Ready to fly, Flying |
| | | Our script in the menu reports the main menu or the world map | Starting |
| Loading | A flight is loading | `FlightLoaded` | Starting, Menu, Flying |
| Ready to fly | The flight has loaded and waits for the pilot to press Ready to fly | `RTC_START` | Starting, Loading |
| Flying | The pilot flies | `RTC_END` | Starting, Ready to fly |
| | | Our script in the menu reports a flight | Starting |

`FlightLoaded` is one of SimConnect's system events. The names in capitals are its flow events, which mark the sim's steps from screen to screen. Every other signal leaves the stage alone, and while Closed, only a new process moves it.

## Why a load is entered once

Features act when a load begins and when it's done, so a load must not begin twice. Only `FlightLoaded` begins one, because [the sim repeats the others](../findings/what-does-the-sim-send-through-a-flight-load.md):

- `FLT_LOAD` came three times in one load.
- `AircraftLoaded` comes for the main menu's own aircraft too, before any flight.
- A Restart sends `FlightLoaded` first and `FLIGHT_END` just after. The core is in Loading by then, where `FLIGHT_END` does nothing, so a Restart is one load and never passes through Menu.

`FLIGHT_END` still counts from a flight, because the pause menu's End flight sends it and no `BACK_TO_MAIN_MENU`.

## When the core finds the sim already running

It starts in Starting, and SimConnect can't get it out: no signal says whether the sim is at the menu or in a flight, since SimConnect reports only what happens after the core connects. The one state that looked useful, `Sim`, read 1 in both.

So the core asks our own script in the sim's menu. The script tells the main menu, the world map, and a flight apart [by what's on screen](../findings/can-code-in-the-menu-tell-which-page-is-up.md). It answers when it joins the core, then looks every 500ms and reports each change. The stage takes its word only while Starting. After that, the sim's own signals move it.

The same goes for a sim that has just booted, since nothing marks its arrival at the main menu either.

The script comes with [our copy of one of the menu's files](../decisions/why-does-our-package-ship-a-copy-of-the-sims-blurpage.md). Without it, the core stays in Starting until the next flight loads.

## What a feature hears

The sim service, the core's crate for the sim, raises `SimChanged` once for each signal that changed anything. It carries the state before, and the state now is `cx.read::<SimAwareness>()`:

| Field | Holds |
| --- | --- |
| `stage` | One of the six |
| `page` | The script's last report: the main menu, the world map, or a flight |
| `aircraft`, `selected` | The flight's aircraft, and the one the sim last loaded ([the difference](how-does-the-core-know-which-aircraft-is-loaded.md#which-load-counts)) |
| `departure` | The airport and stand in the flight's file. Nothing a pilot sees uses it yet |
| `pause` | The sim's pause flags, 0 when it isn't paused ([what each pause does](../findings/what-does-each-of-the-sims-pauses-do.md)) |
| `run` | Which run of the sim this is, by its process's ID and creation time |
| `ended` | How the last run ended, a close or a crash |

`SimChanged` comes for any of these, a pause included, so a feature that cares about the stage compares it:

```rust
let stage = cx.read::<SimAwareness>().stage;
if stage.in_a_flight() && !changed.before.stage.in_a_flight() {
    // a flight has just loaded
}
```

`in_a_flight()` is true at Ready to fly and Flying. It says nothing about the session: a pilot is [in the flight](when-is-a-pilot-in-the-flight.md) only with the session's aircraft loaded.

A new run of the sim clears everything but `ended`. The apps get the stage, the page, the pause, and how the sim ended too, in the slice `sim`.

## A close or a crash

- **A close:** the sim sends its quit message. The stage turns to Closed at once, though the process may run for several seconds more.
- **A crash:** the sim's process ends with no quit message before it. The core keeps the process's exit code.

A lost connection alone is neither, since the sim may still be running and [the connection opens again](how-does-the-core-connect-to-the-sim.md#when-a-connection-opens). Only the quit message on the platform's own connection, the one the core's shared services hold, ends the run.

A sim ended from outside, as with Windows' `taskkill /F`, sends no quit message, so it reads as a crash. The window's close button does send one. Whether closing the sim from its own menu does too hasn't been recorded. [What we measured](../findings/what-reaches-a-program-when-the-sim-closes-or-crashes.md) has the runs.

The difference is for the crew, who are told whether a crew member's sim closed or crashed. Either way, the core [exits once no session is held](how-does-the-core-start-and-exit.md#when-it-exits).

## In the code

- `apply` in `src/engines/sim-awareness/src/lib.rs` is the table above. Its recorded cases are in `tests/cases.rs` beside it.
- `src/platform/sim-service/src/awareness.rs` subscribes to the signals and raises `SimChanged`, `seam.rs` turns SimConnect's messages into signals, and `menu.rs` takes the script's reports.
- The script is `src/sim-package/pages/menu.ts`.
- On the bench, `node tools/bench.ts sim-load` plays a recorded load, and `node tools/bench.ts sim-runs` a close and a crash.

## History

- 2026-11-17: The script in the menu didn't tell the world map from the rest of the menu.
- 2026-10-21: `FLIGHT_END` moved no stage. The pause menu's End flight turned out to send it alone, so the core went on reading Flying at the main menu.
