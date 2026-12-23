---
title: Move trying a profile in the sim
about: [project-memory, profile-extension]
date: 2026-12-17
type: upkeep
status: later
project: move-the-old-record
---

With the sim running, the extension shows live values, runs one entry, picks a display, inspects an instrument, and adds an aircraft.

Read `record/areas/profiles/04-the-extension-in-the-sim.md`, `07-adding-an-aircraft.md`, and the profiles log's entries on them.

Four notes landed on 2026-12-23: [Run](../how-it-works/how-does-run-try-one-entry-in-the-sim.md), [the display picker](../how-it-works/how-does-the-display-picker-work.md), [`sim-variables`](../how-it-works/how-does-sim-variables-share-watches-and-actions.md), and [why every cockpit panel stays connected](../decisions/why-do-all-cockpit-panels-stay-connected-while-authoring.md). The old pages stay until the rest has moved.

Still to write, with where those four name them in plain words, to link once they're here:

- How the extension reaches the sim: Run's second paragraph, and `sim-variables`' "the extension that profiles are written in", which links to the extension's part for now.
- The Dual Input panel: Run's "Starting it", and the picker's "Opening it".
- The instrument inspector: Run's "Following the cursor", the picker's "In the code", and the decision's "What else it gives us".
- Live values: the decision's "What else it gives us".
- How `O:` paths are checked: Run's "When it refuses".
- Adding an aircraft to a profile, and why the instrument inspector crashed the sim on the PMS50 GTN 750, which none of the four names.
