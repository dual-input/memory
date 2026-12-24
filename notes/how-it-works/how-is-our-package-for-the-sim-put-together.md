---
title: How is our package for the sim put together?
about: [architecture/building, architecture/in-the-sim]
date: 2026-12-15
code: [tools/lib/package.ts, tools/lib/pages.ts, tools/lib/panel.ts, tools/lib/figure.ts, tools/compile-panel.ts, tools/figure.ts, src/sim-package/, src/features/avatars/figure/, src/features/avatars/outfit/]
---

`node tools/build.ts` gathers everything of ours that runs inside the sim into one folder, `target/sim-package/dualinput`, and writes the two lists the sim wants beside it. Most of the files are built each time. A few can only be compiled by the sim itself, so someone compiles those by hand and commits the result.

A [package](../../parts/sim/packages.md) is a folder the sim loads as an add-on. Ours holds our app on the EFB (the sim's tablet), the banner that shows messages over the flight, our module, the scripts we run in the menu and the cockpit's screens, and the figures that stand in for the other pilots.

## What's in it

| In `dualinput\` | What it is | Where it comes from |
| --- | --- | --- |
| `modules\dualinput.wasm` | [Our module](../../parts/architecture/in-the-sim.md), the code that runs in every frame | `src/sim-package/wasm-module`, by cargo-msfs |
| `html_ui\efb_ui\efb_apps\DualInput\` | The EFB app: its script, stylesheet, fonts, and icon | `src/sim-package/pages/efb.tsx` and what it imports |
| `html_ui\InGamePanels\DualInput\` | The banner: its page, script, stylesheet, and fonts | `src/sim-package/pages/banner.html` and `banner.tsx` |
| `InGamePanels\dualinput-banner.spb` | The file that tells the sim the banner exists, and its size | Compiled by the sim, and committed |
| `html_ui\icons\toolbar\` | The banner's icon in the sim's toolbar | `src/sim-package/pages/banner-icon.svg` |
| `html_ui\DualInput\bridge.js` | The panel bridge, our code in each cockpit screen | `src/sim-package/pages/bridge.ts` |
| `html_ui\DualInput\modules\` | What the bridge loads for one job, such as passing on clicks | Each `.ts` file directly in the `panel/` folder of a feature or a platform unit |
| `html_ui\DualInput\menu.js` | Our script in the sim's menu | `src/sim-package/pages/menu.ts` |
| `html_ui\Pages\VCockpit\Core\VCockpit.js` | The sim's own script for cockpit screens, [with two blocks of ours](how-does-our-vcockpit-js-load-the-panel-bridge.md) | `src/sim-package/stock/`, changed by the build |
| `cookedcomps\{8B92BB9A-…}.html` and `.json` | [BlurPage](../decisions/why-does-our-package-ship-a-copy-of-the-sims-blurpage.md), a small part of the sim's menu that brings `menu.js` in | `src/sim-package/stock/`. Only the `.html` is changed |
| `SimObjects\Misc\DUALINPUT_FIGURE_PILOT\` | The [figure](what-does-a-figure-look-like.md) | Compiled by the sim, and committed |
| `ProceduralAssets\Characters\…\FullBody\DualInput\` | The outfit [that hides the sim's own avatar](how-does-a-pilot-hide-the-sims-own-avatar.md), once for each gender | `src/features/avatars/outfit/`. Its model is compiled by the sim, and committed |
| `layout.json` | The path, size, and date of every file | Written last, by the build |
| `manifest.json` | The package's name, version, and place in the loading order | Written last, by the build |

One package is enough because we have one module, and everything else fits beside it. A second module would get a package of its own, since [we don't know whether two can share one](../findings/what-does-a-rust-module-for-the-sim-need.md#what-isnt-known).

### How the build lays it out

1. It bundles each script with esbuild, [for the older JavaScript the sim's browser runs](../decisions/why-is-our-code-in-the-sim-compiled-to-es2017.md), and makes the stylesheets.
2. It puts our blocks into the copies of the sim's files.
3. It runs `node --check` and [the Coherent GT check](what-does-the-coherent-gt-check-catch.md) on every script and stylesheet.
4. It empties the folder, so nothing is left from an earlier build, and copies everything in.
5. It writes `layout.json` and `manifest.json`.

`manifest.json` has two fields worth knowing:

- **The version** is Dual Input's own. The tray app copies the package in when [that version isn't its own](how-does-our-package-get-into-community.md).
- **`package_order_hint` is `PANEL_PATCH`,** which decides [when the sim loads it](../findings/in-what-order-does-the-sim-mount-packages.md) among other add-ons. We took it from FS Copilot's package, whose `VCockpit.js` already worked with it.

### Adding a file

- **A script for the cockpit's screens:** put a `.ts` file directly in the feature's `panel/` folder. The build finds it.
- **Any other page or script:** add it to `BUNDLES` in `tools/lib/pages.ts`.
- **Something that's copied as it is:** add it in `layOutPackage` in `tools/lib/package.ts`.

Leave the outfit's folder where it is. A pilot picks the outfit in the sim, and the sim remembers it by its path, so a new path [gives every pilot who picked it their normal avatar back](how-does-a-pilot-hide-the-sims-own-avatar.md) (measured 2026-12-15).

## The files only the sim can compile

There are three: the banner's `.spb`, the figure's model, and the outfit's model. The tool that compiles them, `fspackagetool`, comes with the sim's SDK. But all it does is start the sim and have it do the work, so it can't run on GitHub's PCs, which have no sim.

We could write those formats ourselves, and chose not to (user, 2026-10-18). We found no description of either: the `.spb` is binary, with its text encoded, and the model's shape is packed again in a layout of the sim's own. Any sim update could change them, and these files rarely change.

So the compiled files are in the repository, each beside its source:

| File | Its source | Compiled into |
| --- | --- | --- |
| The banner's panel | `src/sim-package/panel/InGamePanels/dualinput-banner.xml` | `src/sim-package/panel/compiled/` |
| The figure | `src/features/avatars/figure/source/`, which a script writes from `figure.json` and `model.ts` | `src/features/avatars/figure/compiled/` |
| The outfit | The same folder, written from `outfit.ts` | `src/features/avatars/outfit/` |

## Compiling them again

You need a PC with the sim. Close the sim in full first: `fspackagetool` hangs while it runs, and fails while a crashed one is still in memory. Another game may stay open (measured 2026-11-01).

**The banner's panel:**

1. Change `dualinput-banner.xml`.
2. Run `node tools/compile-panel.ts`.
3. Commit the source and the `compiled/` folder together.

**The figure or the outfit:**

1. Change `figure.json`, `model.ts`, or `outfit.ts`, in `src/features/avatars/figure/`.
2. Run `node tools/figure.ts generate`. It writes the sources, and prints how much each level of detail costs to draw against its budget.
3. Run `node tools/figure.ts recompile`. It compiles the figure and the outfit both.
4. Commit `figure.json`, `source/`, `compiled/`, `source.json`, and `src/features/avatars/outfit/` together, with the script you changed.

The figure's script needs the SDK installed by Microsoft's own installer, in the folder the `MSFS2024_SDK` variable names, or in `C:\MSFS 2024 SDK`. The banner's uses [the copy `tools/setup.ts` fetches](../decisions/why-does-the-build-use-one-pinned-sdk.md#how-its-fetched).

Commit nothing else `fspackagetool` leaves behind. Its `_PackageInt\` folder holds the full path of your home folder. Our scripts work in a folder apart, and copy only the finished files.

### What notices a forgotten one

Beside the compiled files, a `source.json` holds the SHA-256, a fingerprint, of each source as it was compiled. If a source has changed since, the two differ.

| Check | The banner's panel | The figure and the outfit |
| --- | --- | --- |
| `node tools/build.ts` | Stops | Doesn't look |
| `node tools/check.ts`, which GitHub runs on every pull request that changes code | Fails | Fails, and also when the sources aren't what the script writes |

So a figure you changed and didn't compile builds without a word, and the sim shows the old one. Run `node tools/figure.ts check` to be sure.

Neither check opens the compiled file. They can't tell whether the sim still takes it after an update.

## Getting a build into the sim

`node tools/build.ts install` copies the folder into Community, where the sim looks for add-ons, for each edition of the sim on the PC. The sim must be closed. The sim reads its add-ons only as it starts. `node tools/build.ts stage` and `switch` do it as part of [updating everything you fly with](how-is-dual-input-built.md#seeing-your-change-run).

It only happens when a developer asks (user, 2026-10-18). The tray app wouldn't do it: a rebuild has the same version as the build before, so it looks up to date, and a tray app that wasn't installed never writes there.

Quit an installed Dual Input first. It puts its own package back when the version in Community isn't its own.

## In the code

`layOutPackage` in `tools/lib/package.ts` lays the folder out, and `buildPages` in `tools/lib/pages.ts` makes the pages and scripts. `tools/lib/install.ts` copies the folder into Community, the same way [the tray app does](how-does-our-package-get-into-community.md#how-it-never-leaves-half-a-package). `tools/package.test.ts`, `pages.test.ts`, `panel.test.ts`, `figure.test.ts`, and `install.test.ts` test them.

## Where to check

`experiments/areas/build/results/2026-10-18-msfs-packages-and-sdk.txt` has what `fspackagetool` does and what comes out of it.

## History

- 2026-12-15: The package had no outfit. The figure was the only model the sim compiled for us.
