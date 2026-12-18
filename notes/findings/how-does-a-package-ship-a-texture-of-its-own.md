---
title: How does a package ship a texture of its own?
about: [sim/packages, sim/dev-mode]
date: 2026-10-04
evidence: measured
seen_on: [MSFS 2024 SU6, SunRise 12.2.282174.999, MSFS 2024 SDK 1.7.3, Black Square Baron 58P]
code: [experiments/areas/interface/panel/build.mjs, experiments/areas/interface/panel/tools/png-to-dds.ps1, experiments/areas/interface/panel/tools/ktx2.mjs, experiments/areas/interface/panel/tools/drop-texture.mjs]
---

The way that worked for us skips the sim's texture conversion: an uncompressed 32-bit DDS, written under the file name the compiled model points at, which ends in `.PNG.KTX2`, and shipped by a `Copy` asset group with a `.KTX2.json` beside it. Neither of the sim's packagers took our PNG, and neither said why. How to have a packager convert a PNG properly, compressed and with mipmaps, is still unknown.

A texture is the picture a model's material shows. A package, the folder the sim loads an add-on from ([packages](../../parts/sim/packages.md)), is built from its sources by a packager: `fspackagetool` from the SDK, run with the sim closed, or the Project Editor's Build and Mount in Developer Mode, run with it open ([Developer Mode](../../parts/sim/dev-mode.md)). Each part of the sources is an asset group: a `SimObject` group compiles a model, and a `Copy` group copies its folder as it is.

We needed this on 2026-10-04 for a test of the banner, Dual Input's panel of notifications, as a picture on an object of ours held in front of the pilot's eye, with a card drawn in HTML and saved as a PNG (`experiments/areas/interface/panel/build.mjs`). That idea was dropped for an in-game panel ([why the banner is an in-game panel](../decisions/why-is-the-banner-an-in-game-panel.md)), and Dual Input's package ships no texture today.

## What both packagers did with a PNG

They left it out of the package, with no error:

- **Build and Mount,** with the PNG in `texture/` or beside the model, listed it in neither its inputs nor its errors, and the panel showed the sim's missing-texture checkerboard.
- **fspackagetool,** run with the sim closed, also left the PNG out of `texture/`, while it took a `texture.cfg` from the same folder.
- **A `.PNG.json` of flags beside the PNG,** in the form the built textures of ChasePlane carry (read in p42-util-chaseplane 2026.39.1.16, `P42_FLASHLIGHT_BODY_ALBEDO.PNG.KTX2.json`), with the flags for compression and mipmaps, didn't make either take it.

Either way, the compiled model points at `..\TEXTURE\CROSSCHECK_P02_CARD.PNG.KTX2`, whatever became of the PNG.

## What got a texture of ours to show

Files under that name, shipped through `Copy` asset groups listed after the `SimObject` groups, so they're written after the models are compiled into the same folders:

- **An uncompressed 32-bit DDS,** 1024 by 512, with alpha and one level (`experiments/areas/interface/panel/tools/png-to-dds.ps1`), showed the card on the panel: see-through, its text sharp, and the cockpit and the hangar visible through it (`experiments/areas/interface/results/p02-floating-panel-2026-10-04-08-19-38.txt` and its screenshot). The file is 2MB.
- **An uncompressed KTX2 we wrote,** sRGB RGBA8 with one level (`experiments/areas/interface/panel/tools/ktx2.mjs`), showed the checkerboard (`p02-floating-panel-2026-10-04-08-19-54.txt`). So the sim reads a texture by what's in it, not by its name's ending, and something in our KTX2 doesn't suit it. What, we didn't find.

## What validation asked for

Package validation refused both files with "Can't find associate json for ktx2 texture" until each had a `.KTX2.json` beside it. Ours read `{"Version":2,"SourceFileDate":…,"Flags":[],"HasTransp":true}`, the date as a Windows FILETIME number, with no flags since our files have neither compression nor mipmaps.

## A file dropped into the mounted package

The same DDS written straight into the package after Build and Mount had mounted it, under the right name and with an entry in its `layout.json` (`experiments/areas/interface/panel/tools/drop-texture.mjs`), still showed the checkerboard on a fresh spawn. Whether the sim puts a package's files back when it mounts it, or kept the texture it had already failed to find, is unknown. A file the sim already knows is another matter: writing over one does reach the sim, once ([does the sim read a texture file again after it changes?](does-the-sim-read-a-texture-file-again-after-it-changes.md)).

## Where the builder writes its errors

To `%APPDATA%\Microsoft Flight Simulator 2024\BuilderLogError.txt`, its errors but not its warnings. The validation errors above came from it.

The builder also watches the project's folder and tries to reload an asset group for every file that changes in it, so `build.mjs` keeps its scratch files, the card's HTML and PNG, outside that folder.

## Still unknown

- How to have a packager take a PNG and convert it, compressed and with mipmaps, which a shipped texture would want: our uncompressed one is 2MB.
- What the sim wants of a KTX2 that ours lacks.
- Whether the sim resets a mounted package's files when it mounts it.
