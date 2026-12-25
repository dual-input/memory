---
title: How does our package get into the Community folder?
about: [tray-app, sim/packages]
date: 2026-10-23
code: [src/apps/desktop/src/jobs/package.rs, src/apps/desktop/src/jobs.rs, src/apps/desktop/src/places.rs, src/platform/clients/src/panels.rs, src/platform/sim-service/src/announce.rs, tools/lib/package.ts, tools/lib/install.ts, tools/bench/scenarios/desktop-app.ts]
---

The tray app copies it there while the sim is closed, whenever it's missing or of another version than the tray app's own. The tray app is the small Dual Input program that runs from the pilot's login. Our package is the add-on that holds everything of Dual Input's that runs inside the sim, and Community is the folder the sim loads add-ons from.

The package is one folder, `dualinput`. It holds the EFB app, the banner, our compiled module, the scripts for the menu and the cockpit's displays, and the pilots' figures. Each release carries a finished copy beside the programs, so the tray app only copies files and builds nothing.

## When it's copied

The tray app looks at its own start, and each time the sim closes. If the package is missing, or the version in its `manifest.json` isn't the tray app's, it copies its own in. If the sim is running, it waits for the sim to close, since the sim reads packages only as it starts.

That one rule covers an install, an update, and a package the pilot or another program deleted, and the tray app keeps no record of what it copied. It doesn't watch the folder in between.

Only an installed tray app does this. A developer's rebuild keeps its version, so the rule would never copy it in, and `node tools/build.ts install` does it instead.

## How it never leaves half a package

1. It makes a new folder beside Community, named `dualinput-install-` and a suffix no other copy has.
2. It copies the whole package into that folder.
3. It checks once more that the sim isn't running. If the sim has started, it changes nothing, and tries again when the sim closes.
4. It moves the old package out of Community and the new one in, by renaming the two folders.
5. It deletes the old package and the new folder from step 1.

| If this goes wrong | Community has |
| --- | --- |
| The copy fails | The old package, untouched |
| The old package can't be moved | The old package, untouched |
| The new one can't be moved in, or the tray app is killed between the two renames | No package, until the tray app next starts or the sim next closes |

A few choices behind the steps:

- **Not a delete first.** Another tool of ours once deleted 349 of a folder's 355 files before it reached one that was in use (FS Copilot fork, `record/pointer-forwarding/docs/build/log.md`, 2026-09-19).
- **Beside Community, not inside it.** The sim lists every folder in Community by its name, so a copy in there would most likely load as a second package (unverified).
- **Beside the real folder.** A pilot can make Community a link to a folder on another drive. A rename can't cross drives, so the copy goes beside the folder the link leads to.
- **A new name each time.** That place can be anywhere, so a folder with a fixed name could be something of the pilot's.
- **Only the link, if our package's folder is a link itself.** Add-ons in Community can be links to folders elsewhere, and what the link leads to is left alone.

## How it finds the folder

From the sim's own file, `UserCfg.opt`, whose `InstalledPackagesPath` line names the folder that holds Community. The tray app reads it for both editions of the sim, and a PC with both gets our package in each:

| Edition | Its `UserCfg.opt` |
| --- | --- |
| Steam | `%APPDATA%\Microsoft Flight Simulator 2024\` |
| Microsoft Store | `%LOCALAPPDATA%\Packages\Microsoft.Limitless_8wekyb3d8bbwe\LocalCache\` |

- **It never asks the pilot for a folder.** The sim goes only by that file (documented, [Virtual File System Information](https://docs.flightsimulator.com/msfs2024/retail/devmode/menus/tools_info/virtual-file-system/virtual-file-system-information/)), so a folder the pilot picked might not be the sim's.
- **It uses `Community`, not `Community2024`,** the folder the sim's SDK names for add-ons that only MSFS 2024 runs. FS Copilot and FlyByWire put theirs in `Community` too (read 2026-10-18, `experiments/areas/install/results/2026-10-18-prior-installers.txt` and `2026-10-18-installer-frameworks.txt`).
- **It matches the line's name with the space after it,** since a longer name, `InstalledPackagesPathNextBoot`, starts with the same letters.

If Dual Input is installed before the sim has ever run, there's no such file yet. Our package then goes in when the sim's first run closes, if that run writes the file (unverified).

## When another add-on has the same file

Our package replaces three of the sim's own files: `VCockpit.js`, [the script that runs in every cockpit display](how-does-our-vcockpit-js-load-the-panel-bridge.md), and the two files of BlurPage, [a small part of the menu](../decisions/why-does-our-package-ship-a-copy-of-the-sims-blurpage.md). If another add-on replaces one of them too, the sim uses only one of the copies, by [the order it loads packages in](../findings/in-what-order-does-the-sim-mount-packages.md#dual-inputs-own-package). Other shared-cockpit add-ons, such as FS Copilot, replace `VCockpit.js`.

Dual Input doesn't look through the pilot's other add-ons for this, and never turns one off. Which add-ons to keep is the pilot's choice. An offer to turn one off was planned, put off on 2026-10-18, and [dropped since](../items/turn-off-another-add-on-that-overrides-our-files.md): it needed a folder and settings of its own, and we didn't know how the sim would treat an add-on turned off that way. The docs ask them to turn off any with its own `VCockpit.js`, and give a command that finds them ([What runs on your PC](https://docs.dualinput.app/pilots/what-runs-on-your-pc#other-add-ons-that-replace-vcockpitjs)).

## What tells the pilot

| What's wrong | What they see |
| --- | --- |
| Another add-on's `VCockpit.js` won | "Cockpit screens aren't syncing", with "Another add-on that replaces VCockpit.js is the likeliest cause.", when no cockpit display has reached Dual Input within 10 seconds of the aircraft's profile loading. Only if that profile needs one |
| Another add-on's BlurPage won | [Join is disabled](../decisions/why-does-our-package-ship-a-copy-of-the-sims-blurpage.md#with-no-copy) |
| The package is from another version | The EFB app's ["Add-on version mismatch"](../decisions/what-does-the-efb-app-show-without-the-core.md#another-version-asks-to-restart-the-sim), with a button that restarts the sim |
| Our module didn't load, or is from another build | ["Dual Input's WASM module is missing"](what-happens-when-our-module-stops.md#what-the-pilot-sees), once a flight needs it |
| The package isn't there at all | Nothing says so: Dual Input just isn't among the EFB's apps. The docs tell the pilot to close the sim, open Dual Input from the Start menu, and start the sim again, which copies it in |
| The copy failed | Nothing but a line in the tray app's log, `%APPDATA%\DualInput\app\desktop.log`: "our package wasn't written into …" |

## What it doesn't catch

- **A damaged package of the right version.** Only the version in `manifest.json` is compared, so a package with a file missing or changed stays as it is. Running Setup.exe again over the same version doesn't mend it either, though the message about the module says to reinstall. Uninstalling first does. So does deleting the `dualinput` folder with the sim closed, then quitting the tray app and opening Dual Input again, since the tray app looks only as it starts and as the sim closes (from the code, not tried). It's [an open item](../items/reinstalling-doesnt-mend-a-damaged-package.md).
- **A sim started in the few seconds an update takes.** It loads the old package beside the new programs, and the EFB app shows the version mismatch until the sim restarts. Nothing guards against it.
- **A leftover folder.** If the tray app is killed during the copy, its `dualinput-install-…` folder stays beside Community, and nothing cleans it up. An update waits for the copy to finish, so it can't cause this.

## What isn't known

- **The Microsoft Store edition.** Its path is the one other add-ons, FlyByWire's installer among them, look in. We haven't seen a PC that has it.
- **Whether the sim's first run writes `UserCfg.opt`.** A fresh install of the sim would tell.

## In the code

`write` in `jobs/package.rs` copies into one packages folder, and `tick` in `jobs.rs` decides when. `packages_folders` in `places.rs` reads `UserCfg.opt`, as do `src/platform/sim-service/src/aircraft.rs`, `tools/lib/install.ts`, and `tools/profile-author/src/cockpit.rs`. Change all four together. `copyInto` in `tools/lib/install.ts` copies a developer's build the same way. `node tools/bench.ts desktop-app` tests when it's copied, with a stand-in for the sim.

## History

- 2026-10-23: The core was to look through every other add-on for files that replace ours and warn the pilot by the add-on's name, and to check our own package on disk. We dropped both before they were built. The day before, our `VCockpit.js` had won over FS Copilot's against the order such a warning would have gone by, and the messages above cover our own package.
- 2026-10-21: The copy was to go through a folder with a fixed name, `DualInput`, beside Community. If Community were a link to `%APPDATA%\Community`, that would have been the pilot's own data folder, and the copy would have deleted it.
