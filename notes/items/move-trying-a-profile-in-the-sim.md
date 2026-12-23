---
title: Move trying a profile in the sim
about: [project-memory, profile-extension]
date: 2026-12-23
type: upkeep
status: done
project: move-the-old-record
led_to: [how-does-the-extension-reach-the-sim, how-does-the-dual-input-panel-work, how-does-the-extension-show-live-values, how-does-run-try-one-entry-in-the-sim, how-does-the-display-picker-work, how-does-the-instrument-inspector-work, how-does-the-extension-add-an-aircraft-to-a-profile, how-does-authoring-check-o-paths, how-does-sim-variables-share-watches-and-actions, why-do-all-cockpit-panels-stay-connected-while-authoring, what-does-a-cockpit-instrument-hold-in-its-fields, why-did-the-instrument-inspector-crash-the-sim-on-the-pms50-gtn-750, show-the-sims-errors-as-underlines, add-says-folder-when-a-pattern-covers-the-aircraft]
---

With the sim running, the extension shows live values, runs one entry, picks a display, inspects an instrument, and adds an aircraft.

The notes are under the [profile extension](../../parts/profile-extension.md), and [how sim-variables shares watches and actions](../how-it-works/how-does-sim-variables-share-watches-and-actions.md) is under [the core](../../parts/architecture/core.md). Two findings came with them: [what a cockpit instrument holds in its fields](../findings/what-does-a-cockpit-instrument-hold-in-its-fields.md), and [why the instrument inspector crashed the sim](../findings/why-did-the-instrument-inspector-crash-the-sim-on-the-pms50-gtn-750.md).

`record/areas/profiles/04-the-extension-in-the-sim.md` and `07-adding-an-aircraft.md` are gone, and the profiles log lost its 20 entries on them. Three raw results moved to `experiments/areas/profiles/results/`. The code's comments lost their links to the pages and to those entries, and six docs pages name the notes in their sources.

Before the pages went, an agent compared them with the notes, and found seven things no note had, which the notes say now. The ones that matter most: a second listen for one key event silently replaces the first, in the [sim-variables](../how-it-works/how-does-sim-variables-share-watches-and-actions.md) note, and [the user's wish for errors as underlines](show-the-sims-errors-as-underlines.md), which no item held.
