---
title: Move the profile format
about: [project-memory, profiles]
date: 2026-12-18
type: upkeep
status: done
project: move-the-old-record
led_to: [why-is-a-profile-yaml-with-javascript-in-it, why-do-names-only-name, why-must-every-entry-say-how-it-writes, why-do-state-and-event-entries-share-one-block, what-fails-a-profiles-load, why-does-any-mistake-fail-a-profiles-load, why-does-every-profile-have-one-layout, what-cant-a-profile-sync, why-doesnt-the-extension-write-entries-from-a-click, which-variants-does-an-aircraft-carry, why-can-an-aircraft-carry-several-variants, why-does-a-variant-name-a-folder-or-a-preset, how-is-a-profile-checked-across-its-variants, what-does-importing-a-module-bring, why-does-the-importing-profile-say-where-a-module-applies, what-do-the-fuel-and-payload-modules-sync, what-can-a-profile-name, why-does-a-always-take-a-unit, why-can-an-instrument-read-take-a-fallback, which-displays-does-a-profile-sync, how-does-a-profile-place-the-figures, what-does-a-profile-tell-pilots, does-the-a350s-battery-set-preset-set-its-value, the-aircraft-picker-loads-a-profiles-first-folder]
---

The format is what a profile's author writes: entries, names, write functions, variants, imports, displays, and seats. The docs teach it, and these notes say why it's that way and what happens underneath.

It's a part of its own now, [Profiles](../../parts/profiles.md), with [variants](../../parts/profiles/variants.md) and [modules](../../parts/profiles/modules.md) inside it, and the notes on how the sync engine runs an entry stay under [the sync engine](../../parts/sync/engine.md), where they were. Sync's page on profile entries, `record/areas/sync/01-profile-entries.md`, is gone, and so is decision 045. `record/areas/profiles/01-format-and-delivery.md` lost everything from "A profile" to "What fails a load", and keeps the sandbox, the repository, delivery, and levels for the next piece, with a line at its top saying where the rest went. The profiles log lost its 16 entries on the format, and their four raw results moved to `experiments/areas/profiles/results/`. Two comments in the code lost their links, and four docs pages and the glossary name the notes in their place.

Before the pages went, an agent compared them with the notes. It found three things no note had: that altimeter 2's form of `K:KOHLSMAN_SET` was measured on the Baron 58P before Dual Input, which is a sentence in [what can a profile name?](../how-it-works/what-can-a-profile-name.md) now; that the A350's battery preset flips whatever it's given, which is [a finding](../findings/does-the-a350s-battery-set-preset-set-its-value.md); and that the aircraft picker can't load a variant, though we decided how it should, which is [an item](the-aircraft-picker-loads-a-profiles-first-folder.md).
