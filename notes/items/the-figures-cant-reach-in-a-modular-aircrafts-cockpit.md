---
title: The figures can't reach in a modular aircraft's cockpit
about: [figures/aircraft-model]
date: 2026-11-04
type: feature
status: new
code: [src/engines/aircraft-model/src/files.rs, src/engines/aircraft-model/src/build.rs]
---

In a modular aircraft such as the iniBuilds A350 or Synaptic's A220, a click brings no hand, because the cockpit is a separate model the aircraft attaches, and Dual Input doesn't read attachments. Reading them would let the figures reach in these aircraft.

For a hand to go where a pilot clicks, Dual Input builds [the aircraft model](../../parts/figures/aircraft-model.md), its own copy of the aircraft's 3D model, from the aircraft's files ([How does Dual Input find an aircraft's model files?](../how-it-works/how-does-dual-input-find-an-aircrafts-model-files.md)). In the A350, the cockpit model the files name, through `common/model/interior.xml`, is a `Helper.gltf` with nothing in it, and each preset attaches the real cockpit in its `attached_objects.cfg` (read in inibuilds-aircraft-a350, in `A350-1000_Default_Cabin`: [aircraft that aren't like the 58P](../findings/what-are-an-aircrafts-model-files-made-of.md#aircraft-that-arent-like-this)). The A220 is modular the same way, though we read only the A350's files.

Since 2026-11-04, a cockpit with no triangles counts as a model that PC can't read (`build` in `src/engines/aircraft-model/src/build.rs`), so the pilot and the crew are told, and seats, heads, and located controls, which come from the aircraft's profile ([How does a profile place the figures?](../how-it-works/how-does-a-profile-place-the-figures.md)), still work ([What do the figures do when a PC can't read the aircraft's model?](../how-it-works/what-do-the-figures-do-when-a-pc-cant-read-the-aircrafts-model.md)). The note the pilot sees blames Marketplace aircraft, which is wrong for a Community A350.

## What it would take

- **Follow `attached_objects.cfg`** in the walk of the files (`walk` in `src/engines/aircraft-model/src/files.rs`), read each attached model as the cockpit's and the outside's are read, and place it where the aircraft attaches it. The same would reach instruments that are attachments in other aircraft, such as the A2A Comanche's GPS units, where a click now meets the panel behind them.
- **Keep the size down.** The A350's parts come to 4.3 GB of glTF and buffers, every level of detail included (read in its package on 2026-11-04). [Its cockpit is a small part of that](../findings/how-much-of-the-a350s-model-is-its-cockpit.md): about 94 MB once built, or 18 MB from a coarser level and only near the pilots, so read the cockpit's own models and leave the cabin's out. A model already stalls the core about 0.23ms a megabyte each time it loads, since the core's kernel and its recording each copy it whole: 136.8ms for the Bluebird 757-200's 582.9 MB, measured on our development machine with no sim running (same entry). So reading attachments may need that cost fixed first, or a way to read less of them.

A cast does work in the A350 once it has the files: one of our early test programs ran there on 2026-10-04, casting into three cockpit files it was pointed at by hand, which the aircraft model's walk of the files doesn't find. In the A350-900, the cockpit hangs at the interior model's node `AP_A359_Cockpit`, 1.418m up and 25.026m forward of the aircraft's reference point, and in the A350-1000 the node is `AP_A35K_Cockpit`. Placed there, the camera was 2.2cm from where the aircraft's files put the pilot's eye, and over seven runs every click and every look met the cockpit, 2,563,959 triangles in three models (`experiments/areas/avatars/results/p27-a350-figure-2026-10-04-16-05-53.txt`).

Both aircraft fly with sidesticks, and the hands have no rules for a stick, so even with the cockpit read, only a click would bring a hand, and no figure would hold the stick ([How does a figure's hand hold the yoke?](../how-it-works/how-does-a-figures-hand-hold-the-yoke.md#no-grips)).
