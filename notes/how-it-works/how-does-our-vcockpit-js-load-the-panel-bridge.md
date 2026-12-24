---
title: How does our VCockpit.js load the panel bridge?
about: [architecture/core/clients]
date: 2026-11-22
code: [src/platform/panel-bridge/vcockpit/, src/platform/panel-bridge/src/bridge.ts, src/platform/panel-bridge/src/start.ts, src/sim-package/pages/bridge.ts, tools/lib/pages.ts]
---

Through a script element of its own, added in a `try` by a block the build puts into the sim's stock `VCockpit.js`. The panel bridge is our code in every cockpit panel, one of the web pages the sim draws a cockpit's screens and gauges in: it keeps a record of each instrument in the panel, loads the panel modules the core names for it ([how they're named](how-does-a-cockpit-panel-get-its-panel-modules.md)), and holds the locks a module puts over a display. `VCockpit.js` is the sim's script that sets up every cockpit panel, and our package puts its copy in place of the sim's.

## Our copy

Our `VCockpit.js` is the sim's stock file with two blocks put in by the build, each at an anchor, a line of the stock file it finds exactly once (`makeVCockpit` in `tools/lib/pages.ts`). The build refuses when an anchor is missing or appears twice, as a sim update that moved one would leave a block in the wrong place.

- **Before `class VCockpitInstrumentData {`,** the stock file's first line (`src/platform/panel-bridge/vcockpit/top.js`): it sets `DUALINPUT_BRIDGE_PENDING = []` and, in a `try`, adds a script element of its own for `/DualInput/bridge.js`. That's one esbuild bundle of the bridge and `page-client`, the library every page of ours uses to reach the core. Where the panel lacks the sim's `CommBus.js`, the bundle loads it the same way.
- **After `this.setupInstrument(template);`** in `createInstrument` (`create.js`): once the sim has set an instrument up, it hands it to the bridge through `DUALINPUT_BRIDGE_API.add`, or queues it in `DUALINPUT_BRIDGE_PENDING` until the bridge loads, in a `try`. The bridge takes every queued instrument as it starts (`start.ts`).

The build keeps the stock file in `src/sim-package/stock/`, and how it gets it, and checks it against the sim's own, belongs with the build, whose notes haven't moved here yet.

## Outside the sim's loader

Our files never go through the sim's `Include.addImports`, as FS Copilot's copy of `VCockpit.js` loads its own. The sim's loader takes one script at a time while it loads an instrument's scripts, and waits for each to load before it asks for the next, so one of ours that never loaded could hold back the scripts behind it. With script elements of our own, the sim creates each instrument exactly as it would without us, and a bridge that never loads, or throws as it loads, leaves the cockpit as if Dual Input weren't installed, which was measured in the Baron 58P ([the finding](../findings/can-a-file-of-ours-that-fails-to-load-break-a-cockpit-panel.md)). `bridge.js` starts the bridge in a `try` too, so one that throws as it starts only logs.

## Panel modules

The bridge loads each module `load` names from `/DualInput/modules/`, such as `pointer-sync.js`, again through a script element of its own. The build makes one file there from each `.ts` file in a feature's or a platform unit's `panel/` folder, as `sim-variables`' `h-events`. A module's file defines it through `DUALINPUT_BRIDGE_API.define`, and the bridge calls its `start` and `stop` in a `try`, so a module that throws stops only itself.

What `start` gets, `PanelCtx` in `bridge.ts`:

- The instruments `load` named for it, and the panel's document.
- `send` and `on`, for its `unit` messages to and from its feature in the core.
- `watch`, for a slice of the core's state, now and each time it changes.
- `fire`, which dispatches a mouse event at a point in the panel, and `ours`, which tells such an event from the pilot's, so another pilot's press a module plays never goes out again as this pilot's.
- `onLock` and `hitTest`, to tell an event aimed at a lock and to find the element under a point, looking past every lock.
- `unseenLock`, an invisible lock over one of its instruments, which lapses 2s after the module last renews it, and `visibleLock`, which shows text over one.

A module that has stopped gets locks that hold nothing, so none it asks for late outlives it, and the bridge drops a stopped module's locks itself. [When a display locks](when-does-a-display-lock.md) says what pointer sync does with one.

An instrument the sim creates after the panel joined the core stops the panel's modules and joins again, so the core gets a `hello` naming every instrument, and its new socket replaces the old.

## The way out

`window.DUALINPUT_BRIDGE_UNLOCK()`, from the sim's inspector or any console, stops every panel module in that panel and removes every lock, whatever else has gone wrong (`start.ts`). It's the way out that we keep for anything of ours in the pilot's input path.

## If a script element's `onerror` never fires

Whether Coherent GT, the browser engine the sim's pages run in, fires a script element's `onerror` for a file that's missing or doesn't parse is unverified. Nothing in the cockpit relies on it. The bridge uses it only to log that a module didn't load and to forget it, so if it never fires, the bridge still counts that module as loading: a later `load` naming it is skipped, and a `stop` that leaves the panel with no running module may not close its socket. `bridge.js` sets none, and the one `CommBus.js` sets only logs, so nothing waits on either.
