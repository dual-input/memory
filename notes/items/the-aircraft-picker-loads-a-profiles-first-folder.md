---
title: The aircraft picker loads a profile's first folder, never a variant
about: [efb-app, profiles/variants]
date: 2026-12-18
type: feature
status: new
code: [src/platform/profile-loader/src/lib.rs]
---

The EFB app's aircraft picker shows one tile for each published profile, by its `maker` and `name`. A pick loads the first folder the profile covers that a package on disk holds, or else its first folder, and names no version, so the sim opens that folder's default one (`pick` in `src/platform/profile-loader/src/lib.rs`). A version that's a preset inside a folder, such as the C172's IFD or its skis, can't be loaded from the picker.

On 2026-11-21 we decided what the picker should do once a profile has a second variant: ask which one to load, naming each by its own `aircraft.cfg`'s `ui_type`, such as "Baron 58TC Professional". It waited, since the 58P was v1's only aircraft. That was before [an aircraft could carry several variants](../decisions/why-can-an-aircraft-carry-several-variants.md), and a variant can now be a pattern that covers many presets, so what the picker lists needs deciding again.
