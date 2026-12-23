---
title: Which versions does the C172 come in?
about: [aircraft/c172, sim/packages]
date: 2026-12-05
evidence: read in files
seen_on: ["MSFS 2024, version not recorded", streamed fs24-asobo-aircraft-c172sp-classic]
code: [src/engines/profile-engine/src/variants.rs, tools/test-profiles/aircraft/asobo-c172sp.yaml, experiments/areas/aircraft/p17-archive-presets.mjs]
---

Nineteen, in two folders. The sim's own Cessna 172 comes with three sets of instruments: the Classic, with round gauges; the G1000, with two large screens; and the IFD, a touchscreen navigator. Each comes as Passengers, Passengers Floats, Passengers Skis, Cargo, Skydive, and Aerial Advertising, and the G1000 also as Tow. The Classic's six and the IFD's six share the folder `asobo_c172sp`, and the G1000's seven have `asobo_c172sp_g1000` to themselves.

Each version is a preset, and the sim names the loaded one by its folder and preset, as `asobo_c172sp/presets/asobo/c172sp_classic_passengers` (see [packages](../../parts/sim/packages.md)). A profile, the file that tells Dual Input what to sync in an aircraft, tells the versions apart by those paths.

## The 19 presets

| Instruments | Folder | Presets, under `presets/` |
| --- | --- | --- |
| Classic | `asobo_c172sp` | `asobo/c172sp_classic_passengers`, `_passengers_floats`, `_passengers_skis`, `_cargo`, `_skydive`, `_aerialad` |
| IFD | `asobo_c172sp` | `workingtitle/c172sp_ifd_passengers`, `_passengers_floats`, `_passengers_skis`, `_cargo`, `_skydive`, `_aerialad` |
| G1000 | `asobo_c172sp_g1000` | `asobo/c172sp_avionics_passengers`, `_passengers_floats`, `_passengers_skis`, `_cargo`, `_skydive`, `_aerialad`, `_tow` |

The sim's aircraft store calls them "Basic", "G1000 Skis", "IFD Amphibious", and so on, while the aircraft's own title, `A:TITLE`, reads "C172SP Classic Passengers".

- **The Classic's and the IFD's** were read in the index of `minimal.fsarchive`, the one archive of the streamed package `fs24-asobo-aircraft-c172sp-classic` that isn't encrypted, on 2026-11-26.
- **The G1000's** come from the pictures in the sim's aircraft store, which sit in each preset's folder, since both archives of `fs24-asobo-aircraft-c172sp-as1000` are encrypted. Only one of them, the skis preset, was loaded to confirm its path. [Can the sim list an aircraft's versions before one loads?](can-the-sim-list-an-aircrafts-versions-before-one-loads.md) says why the pictures can be trusted here and not for every aircraft.
- **Three loads** on 2026-11-26 each reported exactly the path above: the Classic's passengers and skydive presets, and the G1000's skis.

## What a profile's author has to tell apart

Each of the 12 readable presets is built from parts listed in its `config\attached_objects.cfg`: a set of instruments, a gear (wheels, floats, or skis), and the parts of its role. Three things change what's in the cockpit:

- **The instruments.** The G1000 has a folder of its own. The IFD doesn't: its presets sit inside the Classic's folder, under `workingtitle`, so a variant that names the bare folder `asobo_c172sp` covers the IFD's presets as well as the Classic's.
- **The gear.** The floats presets add three levers to the cockpit: `Asobo_Lever_LandingGearFloats_Round`, `Asobo_Lever_LandingGearSafetyPump`, and `Asobo_Lever_WaterRudder`. The skis presets add one, `Asobo_Lever_LandingGearSkis_Box`.
- **The role.** The aerial advertising presets add `Asobo_Winch_Pole` in the cockpit and the banner hook outside. The cargo, skydive, and passengers presets add no cockpit control.

Whether the G1000's floats, skis, aerial advertising, and tow presets add the same controls isn't known, since their files are encrypted. A flight in each would settle it.

## How a profile's variants do it

A profile's `variants` give each version a short ID and the paths it covers, and each entry can name the variants it applies to. An aircraft carries every variant that covers it, not just the closest one (`carried` in `src/engines/profile-engine/src/variants.rs`):

- **A bare folder** covers every preset in it.
- **A preset's path** covers that preset.
- **A path with `*`** covers each preset it matches. A `*` stands for any text within one part of the path, and never crosses a `/`. Case doesn't matter.

A folder has to be named exactly, so a `*` comes only after the first `/`, and a layer that spans both folders lists one path for each. So the C172's variants can be layers: one for each folder, one for the IFD, and one for each gear or role that adds controls. The IFD's aerial advertising preset then carries the Classic folder's variant, the IFD's, and aerial advertising's together.

An entry's `variants` list applies where it names a variant the aircraft carries and leaves out none it carries, with `-` in front of a variant to leave it out. The Classic's GNS 530 navigator is imported for `[base, -ifd]`: every preset in the Classic's folder but the IFD's.

The trap is the bare folder. On 2026-11-26, a profile with `g1000: asobo_c172sp_g1000` loaded `g1000` in the G1000 Skis too, right for its screens but with nothing for the skis' lever, and nothing in the editor said so. The profile extension [now says](../how-it-works/how-does-the-extension-add-an-aircraft-to-a-profile.md) which variant covers the loaded aircraft, and whether through its folder, its preset, or a pattern, and its variant filter marks each variant the aircraft carries.

## The test copy

The copy in `tools/test-profiles/aircraft/asobo-c172sp.yaml` uses these layers, but three of its paths cover less than the table above:

- `floats` names only `asobo_c172sp/presets/workingtitle/c172sp_*_floats`, the IFD's floats preset. The Classic's and the G1000's floats presets don't carry it, so they get none of its floats entries, such as the water rudder.
- `skis` names the Classic's and the G1000's skis presets, under `asobo`, but not the IFD's, under `workingtitle`.
- `tow` lists `asobo_c172sp/presets/asobo/c172sp_avionics_tow`, a preset that isn't in that folder. Its other path, in the G1000's folder, is the real one.

The published profile, `aircraft/asobo-c172sp.yaml` in the profiles' own repository, doesn't have these gaps: on 2026-12-17, its `floats` and `skis` covered every floats and skis preset in both folders with patterns, and its `tow` named only the G1000's preset. The test copy changes only when a test needs it.

## Where to check

- The presets and their parts: `experiments/areas/aircraft/results/p17-archive-presets-2026-11-26-12-12-27.txt`.
- The store's 19 variations and their pictures: `experiments/areas/profiles/results/p06-aircraft-store-2026-11-26-12-12-35.txt`. The 19 titles the sim listed on 2026-10-01 are in the `livery` lines of a harness recording, `experiments/areas/aircraft/results/run-a2a-pa24-comanche-2026-10-01-17-59-48.ndjson`.
- The three loads, from the core's log: `experiments/areas/aircraft/results/2026-11-26-c172-and-pc-6-loads.txt`.

## History

- 2026-12-05: A core loaded only the most specific variant covering an aircraft, so a profile that told both instruments and gear apart needed a variant for each pair, nine for the C172, and had to name each of the IFD's six presets one by one. Entries said where they applied with `only`, which became `variants` on 2026-12-04. Patterns, and carrying every variant that covers an aircraft, came on 2026-12-05.
