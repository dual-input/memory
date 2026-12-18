---
title: Which of the sim's pages hear the CommBus?
about: [sim/pages]
date: 2026-10-09
evidence: measured
seen_on: [MSFS 2024 SunRise 12.2.282174.999, SimConnect 12.2.0.0, "A2A PA-24-250, version not recorded"]
code: [src/engines/page-client/src/sim-env.ts, src/platform/sim-service/src/announce.rs, experiments/areas/interface/p13-sim-links.mjs, experiments/areas/interface/p14-commbus-pages.mjs, experiments/areas/interface/p15-links-coverage.mjs]
---

Every page we tried, in the menu and in a flight, heard a program's CommBus calls, but one: the sim's own `transition` page, which can neither hear nor call. Most could call the program back too. A page hears by one of two routes, which depends on whether it has the sim's `Coherent` and `common.js`. A page that calls before its listener reports ready can lose its call, as the toolbar's did once.

The CommBus is the sim's message bus between its pages, its WASM modules, and outside programs. An outside program reaches it through SimConnect, the sim's interface for outside programs: `SimConnect_CallCommBusEvent` calls the pages, and `SimConnect_SubscribeToCommBusEvent` hears a page's calls. A page is any screen the sim draws in HTML ([pages](../../parts/sim/pages.md)).

## Who heard, and who reached the program

Measured on 2026-10-08 in the A2A PA-24 parked, with probes p13, p14, and p15 running code in each page through the sim's inspector, and the probe calling every 500ms for 6s:

- **In the main menu,** 13 of the 14 pages heard all 12 calls and reached the probe's subscription. Among them were `mainUi`, the menu's page; the toolbar; and the EFB.
- **In a flight,** 29 of the 31 pages did both, each hearing 12 or 13 calls, all 16 of the PA-24's cockpit panels among them, as were livery pages, `VLogic`, and Parallel 42's two in-game panels.
- **`transition` can't,** in the menu or a flight. It heard nothing, and its call failed with "COMM_BUS_SIMCONNECT_CALLBACK not bound. Call engine.trigger instead of engine.call if you do not bind nor need the result."
- **The flight's toolbar heard but didn't reach the probe,** in p15: its listener still hadn't reported ready about 7s after it registered, and the one call it made 1.5s in never arrived or settled. In p14, the same day, its listener reported ready and its call arrived.

A page calls with `COMM_BUS_SIMCONNECT_CALLBACK`, by `Coherent.call` or, in a page without `Coherent`, by `engine.call`, as `mainUi` did. The pages without `Coherent` that called before any listener reported ready, through `engine`, all reached the probe but `transition`.

Some pages heard all 12 calls while their listener still reported not ready: three livery pages, `VLogic`, and Parallel 42's ChasePlane panel, in p14. So ready isn't needed to hear, and it's only the toolbar's call that we've seen lost without it.

## The two routes a page hears by

- **`RegisterCommBusListener`,** in a page with the sim's `common.js` and `Coherent`: the EFB, the toolbar in a flight, cockpit panels, livery pages, `VLogic`, and in-game panels, ours among them. The function comes from the sim's `Services/CommBus.js`, which some of those pages, such as the toolbar and our panel, don't load, so code loads it itself first.
- **The view listener,** in a page without `Coherent`: `mainUi`, the toolbar in the menu, `atlas`, `notifications`, `Mission Steps`, and `Shared variables`. The page triggers `ADD_VIEW_LISTENER` for `JS_LISTENER_COMM_BUS`, and each call then arrives as an `EVENT_FROM_VIEW_LISTENER` naming that listener. That's how `mainUi`'s own view listeners take events (read in fs-base-ui 0.1.10, `html_ui/Global/lib.js`, `ViewListenerMgr`).

No call arrived as an event of its own name. p13's first try listened only for that, so it heard nothing in the pages without `Coherent`.

The toolbar takes the second route in the menu and the first in a flight. Even in a flight, a script loaded early may find neither: on 2026-10-09, a toolbar script of ours that loaded at the flight load, about when `FLIGHT_START` came and 58s before Ready to fly, found neither `RegisterCommBusListener` nor `RegisterViewListenerT` with `Coherent`, took the CommBus through `ADD_VIEW_LISTENER`, and heard the probe's calls. `Coherent.call` worked when it later opened a panel. The same day, an EFB app's code loaded while the main menu loaded its aircraft, took the CommBus through `Services/CommBus.js`, and answered every call. It answered "ready" twice, 0.1s apart, and which two listeners sent them is unverified.

## What Dual Input does with it

Since every page we use hears the core but a page's own call can go missing, the core announces itself and no page asks. Every 2s the core calls `DUALINPUT_CORE_ANNOUNCE` with its port (`ANNOUNCE_EVERY` in `src/platform/sim-service/src/announce.rs`), and a page that loaded before the core hears the next one. Each page picks its route as above: `RegisterCommBusListener` where `RegisterViewListenerT` and `Coherent` are there, loading `/JS/Services/CommBus.js` if it must, and the view listener otherwise (`listen` in `src/engines/page-client/src/sim-env.ts`). It then opens a WebSocket to the core ([can a page reach a program on the same PC?](can-a-page-in-the-sim-reach-a-program-on-the-same-pc.md)).

A core that isn't a SimConnect client of the pilot's own sim, such as a development core with a stand-in sim, can't call that sim's CommBus, so pages there can't find it this way.

## Where to check

The probes are `experiments/areas/interface/p13-sim-links.mjs`, `p14-commbus-pages.mjs`, and `p15-links-coverage.mjs`. Their results are in `experiments/areas/interface/results/`: `p13-sim-links-2026-10-08-13-54-50.txt`, the first try in a flight; `p14-commbus-pages-2026-10-08-14-05-05.txt`, with each page's route; and `p15-links-coverage-2026-10-08-14-54-27.txt`, the menu, the flight, and the toolbar's lost call. The toolbar script and the EFB app's code of 2026-10-09 are in `experiments/areas/architecture/results/p08-flight-2026-10-09-17-12-31.txt`.
