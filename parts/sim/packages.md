---
name: Packages
also: [Community, Community2024, Official, Marketplace, StreamedPackages, streamed, manifest.json, package_version, package_order_hint, UserCfg.opt, InstalledPackagesPath, aircraft folder, preset, SimObjects, fsarchive]
date: 2026-12-17
code: [src/platform/sim-service/src/aircraft.rs, tools/lib/package.ts]
---

Everything the sim runs, its own aircraft and scenery included, comes in packages: folders that each hold one piece of content, such as an aircraft, a livery, or an add-on's code. Dual Input installs one of its own, `dualinput`, and reads the loaded aircraft's package to tell whether two pilots have the same aircraft.

## Where they are

The sim's `UserCfg.opt` names its packages folder, in the line `InstalledPackagesPath`. The folders in it each hold packages of one kind:

- **`Community` and `Community2024`**: add-ons a pilot installs themselves, and Dual Input's package. A package found in both is taken from `Community2024`.
- **`Official2020` and `Official2024`**: what the sim installs, Marketplace purchases among them, with a folder for each store, such as `Steam`, and the packages inside it.
- **`StreamedPackages`**: what the sim streams instead of installing. A streamed package keeps a `content` folder at its top and little else, no `manifest.json`, and no files of the aircraft's that Dual Input can read.

An installed package has a `manifest.json` at its top, which gives its `package_version`, and its `package_order_hint`, which decides when the sim mounts it among the others. Its files may be loose or in `.fsarchive` archives, some of them encrypted. Some packages, such as the Phenom 300E's from the Marketplace and the sim's own C172 Classic's, keep a readable index in `minimal.fsarchive` beside the encrypted ones.

## An aircraft's folder and its presets

An aircraft package holds one or more aircraft folders under `SimObjects\Airplanes\`. A folder can hold several presets, versions of one aircraft that share its files, each in its own folder under `presets`. The sim names the loaded aircraft by its folder and preset, such as `asobo_c172sp/presets/asobo/c172sp_classic_passengers`, and Dual Input matches an aircraft to its profile by that path. One package can hold several aircraft folders: Black Square's `bksq-aircraft-baronpro` holds the [Baron 58P](../aircraft/baron-58p.md)'s `bksq-aircraft-baronpropress` among others.

## What we've learned

- [Can an aircraft's version be read?](../../notes/findings/can-an-aircrafts-version-be-read.md) From an installed package's manifest, but not from a streamed one.
- [How does the sim remember which add-ons are off?](../../notes/findings/how-does-the-sim-remember-which-add-ons-are-off.md) In a file of the pilot's profile.
- [In what order does the sim mount packages?](../../notes/findings/in-what-order-does-the-sim-mount-packages.md) By their order hint, then by name, and of two with the same file, the last one's wins.
- [Which versions does the C172 come in?](../../notes/findings/which-versions-does-the-c172-come-in.md)
- [Can the sim list an aircraft's versions before one loads?](../../notes/findings/can-the-sim-list-an-aircrafts-versions-before-one-loads.md)
- [Can a package add a camera view to an aircraft?](../../notes/findings/can-a-package-add-a-camera-view-to-an-aircraft.md)
- [How does a package ship a texture of its own?](../../notes/findings/how-does-a-package-ship-a-texture-of-its-own.md) As an uncompressed DDS, past the sim's conversion.
- [Does the sim read a texture file again after it changes?](../../notes/findings/does-the-sim-read-a-texture-file-again-after-it-changes.md) Not while it holds the texture.
- [How does a package get a script into the sim's menu?](../../notes/findings/how-does-a-package-get-a-script-into-the-sims-menu.md) By shipping its own copy of one of the menu's components.

What Dual Input ships, and what it won't change:

- [Why does our package ship a copy of the sim's BlurPage?](../../notes/decisions/why-does-our-package-ship-a-copy-of-the-sims-blurpage.md)
- [How does our package get into the Community folder?](../../notes/how-it-works/how-does-our-package-get-into-community.md)
- [Does Dual Input ever change another developer's package?](../../notes/decisions/does-dual-input-ever-change-another-developers-package.md) Not from its own features, and only ever on the pilot's PC.

[How the core knows which aircraft is loaded](../../notes/how-it-works/how-does-the-core-know-which-aircraft-is-loaded.md) says how Dual Input finds the loaded aircraft's package, and `tools/lib/package.ts` lays out Dual Input's own. The other notes on how the sim behaves are under [the sim](../sim.md).
