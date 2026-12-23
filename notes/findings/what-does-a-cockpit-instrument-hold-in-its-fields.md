---
title: What does a cockpit instrument hold in its fields?
about: [sim/pages, aircraft/c172]
date: 2026-11-28
evidence: measured
seen_on: ["MSFS 2024, version not recorded", "Asobo C172SP Classic, version not recorded"]
code: [experiments/areas/profiles/p09-instrument-fields.js, experiments/areas/profiles/p10-flat-rows.js, experiments/areas/profiles/p11-flat-list.js]
---

A simple gauge holds 5 to 14 values of its own, a modern GPS about 149,000, and every instrument carries some 64 more fields that say nothing about the gauge. We counted them in the six instruments of the sim's Cessna 172 with round gauges.

A cockpit instrument is a small web page program inside the sim, and its fields are the values its JavaScript object holds. This matters to anyone writing a profile, the file that tells Dual Input what to sync: when a gauge keeps a setting nowhere else, the profile reads the field itself with [`instrument()`](https://docs.dualinput.app/profile-authors/functions), by a dotted path such as `navComInstrument.navRadios.0.selected`. Each step of the path has to be a plain value the object holds itself.

## What each instrument holds

| Instrument | Fields | From the base classes | Values of its own | Among them |
| --- | --- | --- | --- | --- |
| KR87, the ADF receiver | 76 | 63 | 5 | `AntMode`, `BfoMode`, `RightDisplayMode`, `chronoStarted`, `chronoValue` |
| KT76C, the transponder | 73 | 63 | 7 | `newCode.0` to `newCode.3`, `currEdit`, `editTime` |
| M803, the clock | 74 | 64 | 8 | `topSelectorMode`, `bottomSelectorMode`, `chronoValue` |
| KAP140, the autopilot | 86 | 63 | 14 | `RollMode`, `PitchMode`, `BaroMode` |
| AS530, the larger GPS | 75 | 64 | 149,333 | `mainScreen._instance.cdiNavSource.gnsCdiMode.value` |
| AS430, the smaller GPS | 75 | 64 | over 20,000, where our count stopped | |

"Values of its own" leaves out functions and screen elements, and counts what's inside the instrument's objects too.

**The base classes' fields are the same everywhere.** Every instrument's class extends the sim's `BaseInstrument`, which extends `TemplateElement` and `UIElement`. The three assign 71 field names between them, such as `_frameCount` and `electricity`, and each instrument held 63 or 64 of those.

## Inside a modern GPS

The AS530 is Working Title's `WT530`, built on the sim's avionics framework. Its values run 41 levels deep. 145,703 of the 149,333 are inside arrays, and 139,793 belong to its screen pages, under `mainScreen._instance.pageContainer`. Reading them all once took 311ms in its panel, about 2µs each.

What a pilot sets is in there, in small objects:

- **A setting** keeps its value in `_value`: `settingSaveManager.entries.12.setting._value` read `"NorthUp"`.
- **A subject**, the framework's word for a value others can follow, keeps it in `value`: `mainScreen._instance.cdiNavSource.gnsCdiMode.value` read 1.
- **A radio** is an object in a list: `navComInstrument.navRadios.0.activeFrequency` read 110.5.

## A number in a path is a position

The 12 in `settingSaveManager.entries.12` is that setting's place among 59. Its name, `map_orientation`, sits beside it in `definition.name`, but a path can't choose by name. If an update adds a setting ahead of it, the same path reads another setting. It still gets a value, so nothing reports the mistake. After an aircraft or avionics update, check any path with a number in it.

## What no path reaches

- **The entries of a `Map` or a `Set`**, such as the topics of the avionics' event bus.
- **Anything behind a getter**, code that runs when the value is read, such as the text of a screen element.

Look for a variable before settling on a field deep in a gauge. The AS530's `cdiNavSource.cdiSimVar` read `"L:AS530_CDI_Source_1"`, which suggests it keeps its CDI source, GPS or VLOC, in that variable too. We haven't verified that: reading the variable while pressing CDI would settle it.

## How we know

We read each instrument on 2026-11-28 through the sim's own web inspector, changing nothing. The scripts are p09 (an instrument's fields and classes), p10 (the counts), and p11 (one AS530 list, with objects over 50 rows closed), and their output is in `experiments/areas/profiles/results/`, in the files that start with `p09-`, `p10-`, and `p11-`.

- p09 prints only the first 40 fields of an object, and wasn't run on the AS430.
- The readings of `settingSaveManager`, `gnsCdiMode`, `map_orientation`, and `cdiSimVar` were written down that day, but no results file holds them.
- MSFS went down twice while we read cockpit panels this way, once within a second of reading everything in the AS530. Nothing proves the reading did it. [Why did the instrument inspector crash the sim on the PMS50 GTN 750?](why-did-the-instrument-inspector-crash-the-sim-on-the-pms50-gtn-750.md) has a likely cause.

To see the fields of an instrument in your own cockpit, use the [instrument inspector](../how-it-works/how-does-the-instrument-inspector-work.md).
