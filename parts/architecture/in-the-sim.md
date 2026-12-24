---
name: Dual Input in the sim
also: [in-sim code, WASM module, WebAssembly module, our module, wasm-module, dualinput.wasm, sim-package, routine, routine host, routine-host, slot, client data area, Wants, Hold, Camera, Events, Lead, Follow, Figure, Traffic, DUALINPUT_, DUALINPUT_MODULE_STATUS, module_init, Update_StandAlone, cargo-msfs, panel bridge, panel module]
date: 2026-12-24
code: [src/sim-package/, src/platform/routine-host/, src/platform/panel-bridge/]
replaces: [record/areas/core/03-sim-seam-and-wasm-module.md, record/decisions/017-core-writes-control-slot-every-200ms.md, record/decisions/054-each-routine-has-its-own-slot.md]
---

Dual Input in the sim is all of our code that runs inside Microsoft Flight Simulator itself, rather than beside it. It does what a program outside the sim can't do, or can't do as well, such as moving an aircraft in step with the sim's own frames, or putting an app on the cockpit's tablet.

There are three kinds. One is a WebAssembly module, compiled code that the sim runs once each frame. Another is web pages, since the sim draws its menu, its panels, and the cockpit's tablet with a browser engine of its own. The third is the panel bridge, a script in every cockpit panel, the pages that draw a cockpit's screens and gauges. All of it comes in one [package](../sim/packages.md), `dualinput`, and takes its orders from [the core](core.md), the Dual Input program that runs beside the sim on each pilot's PC.

## Its pieces

| Piece | What it's for | Its notes |
| --- | --- | --- |
| The module | Work in every frame: holding an aircraft still, moving it, placing the other pilots' figures and AI traffic, and reading the camera. It also sends the cockpit events a profile names | [Below](#the-module) |
| The EFB app | What pilots use Dual Input through, on the tablet in the cockpit | [EFB app](../efb-app.md) |
| The banner | Shows what a pilot has to see while the tablet is closed | [Banner](../efb-app/banner.md) |
| The script in the menu | Works the sim's world map, to load an aircraft or set up a joining pilot's flight | [The menu](../sim/menu.md) |
| The panel bridge | Loads each feature's own code into the cockpit panels that need it, and holds the locks that keep a pilot's clicks off a display | [Clients](core/clients.md) |

The pages and the bridge reach the core as its [clients](core/clients.md), over a WebSocket. A module can't open one, so ours shares small blocks of memory with the core, through [the core's connection to the sim](core/sim-connection.md).

## Rules they all share

- **The core decides.** Nothing in the sim runs the session. The module knows only which of its jobs to do now, and the pages and the bridge show what the core holds and ask it for changes.
- **When the core goes quiet, they stop by themselves.** The module drops each job after a second without word. The bridge stops the features' code and removes every lock once its connection closes. The EFB app [says the core is gone](../../notes/decisions/what-does-the-efb-app-show-without-the-core.md).
- **A mistake in one place should stay there.** Each feature's code for the cockpit panels is a file of its own, and a crash in the EFB app [stays in its tab](../../notes/how-it-works/what-happens-when-a-part-of-the-efb-app-crashes.md). The module is one file, where a crash would stop every job in it, so its code is checked for the commonest causes of one.
- **Names start with `DUALINPUT_`.** The sim shares many names among all add-ons, so ours carry that and then their kind, as in `DUALINPUT_ROUTINE_FOLLOW`. [What names does Dual Input share with the sim?](../../notes/how-it-works/what-names-does-dual-input-share-with-the-sim.md) lists them.

The pages and the bridge have one more. They run in [Coherent GT](../sim/coherent-gt.md), the sim's browser engine, which lacks much of what a current browser has. So their JavaScript is [compiled to an older version of the language](../../notes/decisions/why-is-our-code-in-the-sim-compiled-to-es2017.md), and [a check](../../notes/how-it-works/what-does-the-coherent-gt-check-catch.md) looks for what the engine can't run.

## The module

Each job in the module is called a routine.

- [How does our module run a feature's routine?](../../notes/how-it-works/how-does-our-module-run-a-features-routine.md) For whoever writes one.
- [What can a routine do in the sim?](../../notes/how-it-works/what-can-a-routine-do-in-the-sim.md)
- [What happens when our module stops?](../../notes/how-it-works/what-happens-when-our-module-stops.md)
- [Why does a feature's work in the sim run as a routine?](../../notes/decisions/why-does-a-features-work-in-the-sim-run-as-a-routine.md)
- [How does our module know the core's time?](../../notes/how-it-works/how-does-our-module-know-the-cores-time.md)
- [What does a Rust module for the sim need?](../../notes/findings/what-does-a-rust-module-for-the-sim-need.md) The traps we hit in building one.
- [How long does our module's update take?](../../notes/findings/how-long-does-our-modules-update-take-with-lead-or-follow.md)
- [How fast does a value cross between a module and a program?](../../notes/findings/how-fast-does-a-value-cross-between-a-module-and-a-program.md)

What the routines do is told with the features they work for: [preflight](../session/preflight.md), [the flight model](../flight-model.md), [figures](../figures.md), [traffic](../traffic.md), and [state sync](../sync/state-sync.md).

## The pages and the bridge

- [How does a page in the sim find and join the core?](../../notes/how-it-works/how-does-a-page-in-the-sim-find-and-join-the-core.md)
- [How does our VCockpit.js load the panel bridge?](../../notes/how-it-works/how-does-our-vcockpit-js-load-the-panel-bridge.md)
- [How does a cockpit panel get its panel modules?](../../notes/how-it-works/how-does-a-cockpit-panel-get-its-panel-modules.md) A panel module is a feature's code for those panels.
- [Why do the world map's requests go through a script in the menu?](../../notes/decisions/why-do-the-world-maps-requests-go-through-a-script-in-the-menu.md)
- [Pages](../sim/pages.md) says what each of the sim's pages can reach.
