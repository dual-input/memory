---
title: Does the A350's battery `_Set` preset set the value it's given?
about: [aircraft/a350, sim/input-events]
date: 2026-10-04
evidence: read in files
seen_on: [inibuilds-aircraft-a350 1.2.6]
---

No. By the aircraft's files, `B:AIRLINER_ELEC_BAT_1_Set`, the preset of the A350's battery 1 switch, flips the battery whatever value it's given, so a write of 1 to a battery that's on turns it off. A preset is an operation an [input event](../../parts/sim/input-events.md), one of the aircraft's own controls, offers, and one named `_Set` usually sets the value it's given.

So a profile entry for the A350's battery writes it with `toggle:`, which flips the switch only when the cockpit differs from the value wanted, rather than with the preset as a plain `write:`. [What does each form of write send?](../how-it-works/what-does-each-form-of-write-send.md) has both forms.

We read it in iniBuilds' `A350_Interior.behavior.xml`, in version 1.2.6 of the aircraft's package, and nobody has tried the preset in the sim. A Run of an entry that writes 1 to it twice, the profile extension's way of trying one entry's write, would settle it.
