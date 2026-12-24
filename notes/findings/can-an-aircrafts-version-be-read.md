---
title: Can an aircraft's version be read?
about: [sim/packages]
date: 2026-10-16
evidence: read in files
seen_on: [MSFS 2024, as installed on 2026-10-16]
code: [src/platform/sim-service/src/aircraft.rs, src/platform/session/src/matching.rs, src/engines/messages/src/sim.rs, experiments/areas/aircraft/p16-package-versions.mjs]
---

Only for a copy that's installed: an installed [package](../../parts/sim/packages.md) gives its version as `package_version` in its `manifest.json`, while a streamed one keeps no version on disk, and no `manifest.json` at all. Nothing else we looked at names a version either.

So when two pilots compare their aircraft before a flight, Dual Input can compare versions only when both have the aircraft installed. A streamed copy against an installed one shows the warning "A streamed copy of the aircraft keeps no version Dual Input can read", and two streamed copies show nothing about the version.

## What we found

On 2026-10-16, with no sim running, p16 listed every package in each folder under the packages folder `UserCfg.opt` names, on our development machine:

| Folder | Packages | With a `manifest.json` and a `package_version` |
| --- | --- | --- |
| `Community` | 137 | 133 |
| `Community2024` | 5 | 5 |
| `Official2020` | 5 | 4 |
| `Official2024`, in its `Steam` folder | 4 | 3 |
| `StreamedPackages` | 1,221 | 0 |

- Every installed package with a `manifest.json` had a `package_version`.
- 1,219 streamed packages held only a `content` folder at their top. The other 2, the Microsoft A320neo's and Top Mach Studios' F-22A, also held an `on-demand.json`, whose one key is `content`.
- 297 streamed packages have "aircraft" and not "livery" in their names, among them iniBuilds' A380 and L-1011, FSReborn's Phenom 300E, and the stock Baron G58, so streamed aircraft are common.
- The sim's [`Content.xml`](how-does-the-sim-remember-which-add-ons-are-off.md) gives each package only a `name` and whether it's `active`.
- The world map's aircraft list carries each aircraft's `creator` and no version, as a probe captured it on 2026-10-05 (`experiments/areas/interface/results/p08-world-map-aircraft-2026-10-05-19-32-47.ndjson`).

## How Dual Input uses it

While a session is held, at each aircraft load, `src/platform/sim-service/src/aircraft.rs` looks in each packages folder for a package that holds the aircraft's folder under `SimObjects\Airplanes\`, and reads that package's `package_version`. Finding none, it counts the aircraft as streamed. `compare_version` in `src/platform/session/src/matching.rs` then gives the warning above, or an error when two installed copies' versions differ. The comments in these files cite the old record's entry, `record/areas/aircraft/log.md`, "2026-10-16: A streamed package keeps no version on disk, while every installed one with a manifest has its `package_version`", which this note replaces, and `src/engines/messages/src/sim.rs` cites it by its date alone.

The same search sees that the `Official` folders hold a folder for each store, with the packages one level further in.

## Where to check

p16's output is `experiments/areas/aircraft/results/p16-package-versions-2026-10-16-16-57-47.txt`.
