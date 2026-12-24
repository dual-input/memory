---
title: What does Build and Mount reload without a restart?
about: [sim/dev-mode]
date: 2026-10-04
evidence: measured
seen_on: [MSFS 2024 SU6, SunRise 12.2.282174.999, Black Square Baron 58P]
code: [experiments/tools/click.mjs, experiments/areas/interface/panel/build.mjs, experiments/areas/interface/ingame/build.mjs]
---

A package's WASM module, its compiled models, and a new script in the toolbar's page, all in a running sim: a probe's package changes in about a minute, module included. It doesn't reload a page the sim already has open, which goes on serving its first files, and it doesn't take asset groups added to the package after the project was opened. It also resets the flight's pages, much as a flight's reload does.

Build and Mount is in the Project Editor, a window of the sim's [Developer Mode](../../parts/sim/dev-mode.md): it builds a package from its sources and mounts it into the sim that's running, over any copy in the Community folder. The other way to build, the SDK's `fspackagetool`, needs the sim closed, and the sim reads the Community folder only as it starts. All of this was seen on 2026-10-04, in the Black Square Baron 58P, with our test packages `crosscheck-p02-panel` (`experiments/areas/interface/panel/build.mjs`), which held a module, models, and pages, and `crosscheck-p05-ingame` (`experiments/areas/interface/ingame/build.mjs`), an in-game panel.

## What it reloads

- **A new module, at once.** After the first Build and Mount of `crosscheck-p02-panel`, its module ran with no restart. Each Build and Mount after that restarted it: the counter it keeps, `L:CROSSCHECK_P02_ALIVE`, started over from 0.
- **A rebuilt model, on the next spawn.** A freshly spawned object drew the rebuilt model, over the copy in Community. Seen first on 2026-10-03 with a test model of the [figures](../../parts/figures.md), the pilots' ball-and-stick people, where a plain build in the Project Editor, without the mount, left the old model. [What can a model of our own do in the sim?](what-can-a-model-of-our-own-do-in-the-sim.md#building-one) has more on building models, a Build and Mount that took the sim down among it.
- **A new script in the toolbar's page.** A toolbar script of ours loaded straight after its first Build and Mount, with no flight reload, though later builds of it didn't reach the page, as below ([how an add-on gets a script into the toolbar's page](how-does-an-add-on-get-a-script-into-the-toolbars-page.md)).

## What it doesn't

- **A page that's already open keeps its first files.** An open in-game panel of ours went on running its first `p05.js` after a Build and Mount, and after it was closed and opened again, until `location.reload(true)` ran in its page through the sim's inspector. The toolbar got a fresh page from a Build and Mount, with one copy of our script and none of the flags we'd set in the old page, but the script it ran was the first build's copy. So to see a new build of a page, reload the page from the inspector ([how does code open an in-game panel?](how-does-code-open-an-in-game-panel.md)).
- **A PNG texture.** Build and Mount left our PNG out of the package and named it in neither its inputs nor its errors ([how does a package ship a texture of its own?](how-does-a-package-ship-a-texture-of-its-own.md)).
- **A file put into the mounted package by hand.** A texture written into it after the mount, with an entry in its `layout.json`, didn't show. A file the package already had, written over before the sim first loaded it, did reach the sim ([does the sim read a texture file again after it changes?](does-the-sim-read-a-texture-file-again-after-it-changes.md)).

## Asset groups added later

An asset group is one part of a package's sources, such as a model or a folder copied as it is. Two groups added to the package's definition while the project was open weren't built until the project was closed and opened again in the Project Editor; until then, the sim answered `CREATE_OBJECT_FAILED` for their objects (`experiments/areas/interface/results/p02-floating-panel-2026-10-04-07-13-12.txt`). So a package changes in about a minute as long as its asset groups stay the same.

Before building, the Project Editor also asked for the package's order hint, which decides when the sim mounts it among the others: `CUSTOM_SIMOBJECTS` for our objects, `UI_PATCH` for the in-game panel. With the figures' model it also moved the `SimObject` asset group from `Type Version="0"` to `"1"`. Both build scripts now write the order hint, and `panel/build.mjs` the version, so it shouldn't ask again (unverified).

## What else it resets

After one Build and Mount, the painting pages of objects removed earlier were gone, and the pilot's view had moved, as when the flight reloads. Those pages otherwise stay open until a flight reload ([can a livery painting show a page on an object of ours?](can-a-livery-painting-show-a-page-on-an-object-of-ours.md)).

## Running it with nobody at the machine

A program can click Build and Mount. `experiments/tools/click.mjs` sends clicks to the sim's window as a real mouse does, moving the cursor and pressing through Windows' `SendInput`. On 2026-10-04 it:

1. Clicked an empty part of the Project Editor, to bring the sim forward: Windows won't let a program in the background bring another window to the front, but a click on it does. `clickVisible` clicks only where the sim's window is what shows at that point.
2. Right-clicked the package, which `click` does only while the sim is in front.
3. Clicked "Build and mount crosscheck-p02-panel" in the menu that opened.

The points come off a screenshot from `experiments/tools/shot.mjs`, which `fromShot` turns back into the window's pixels. No script keeps the points or the sequence: it was run by hand through `click.mjs`, so a rerun reads them off a fresh screenshot.

## Where to check

- The module, the asset groups, the PNG, and the reset: p02's runs on 2026-10-04 in `experiments/areas/interface/results/`, whose `ALIVE` lines show the counter, and the package's build output, read after each build.
- The toolbar and the open panel: inspector sessions run by hand, with no run file.
