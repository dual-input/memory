---
title: How does Dual Input find an aircraft's model files?
about: [figures/aircraft-model]
date: 2026-11-04
code: [src/engines/aircraft-model/src/files.rs, src/engines/aircraft-model/src/lib.rs, src/engines/aircraft-model/src/build.rs, src/features/avatars/core/src/model.rs, src/features/avatars/core/src/lib.rs, src/apps/core/src/edges/jobs.rs]
---

It follows the aircraft's own files on the pilot's PC, one leading to the next: the aircraft's `aircraft.cfg` names its model folder, that folder's `model.cfg` names the cockpit and the outside, each of those names its most detailed 3D model, and that model names the files holding its data. The core, Dual Input's main program, reads them in a job off its main loop each time an aircraft's profile loads. It builds [the aircraft model](../../parts/figures/aircraft-model.md), its own copy of the aircraft's 3D model, and hands it to the loop as one block of bytes. A [figure](../../parts/figures.md)'s hand needs that copy to go where its pilot clicks, which [How does Dual Input find the spot a pilot clicked?](how-does-dual-input-find-the-spot-a-pilot-clicked.md) describes.

## When the job starts

The job needs two things, and nothing decides which comes first (`start_model` in `src/features/avatars/core/src/lib.rs`):

- **The aircraft's profile has loaded.** The profile is the file that tells Dual Input what to sync in an aircraft, and its seats go into the job, since a yoke's grips are found along the line from a seat's eye ([How does a figure's hand hold the yoke?](how-does-a-figures-hand-hold-the-yoke.md)). [How does a profile place the figures?](how-does-a-profile-place-the-figures.md) says where the seats come from.
- **The sim service knows the aircraft's package folder.** The sim service is the part of the core that keeps track of the sim. It finds the folder of the [package](../../parts/sim/packages.md) holding the loaded aircraft, such as `Community\bksq-aircraft-baronpro`, and knows the aircraft's path below `SimObjects\Airplanes\`, its folder and then its preset, such as `pa24-250/presets/a2a/pa24-250`, and its title.

The job starts once both hold, at the profile's load or when the aircraft changes, whichever comes second. It starts again when the aircraft, its path, its title, or the profile's seats change, and a job still running for the old one is cancelled. With nothing changed, no new job starts.

An aircraft the sim streams has no package folder on the PC, so its job never starts, and so never fails. [What do the figures do when a PC can't read the aircraft's model?](what-do-the-figures-do-when-a-pc-cant-read-the-aircrafts-model.md) has what that costs.

## Which files, in what order

The walk starts at the aircraft's folder, `<package>\SimObjects\Airplanes\<path>` (`walk` in `src/engines/aircraft-model/src/files.rs`), and follows the steps our early test programs found (read in `experiments/areas/avatars/lib/cockpit-files.mjs`):

1. **`aircraft.cfg`**, in the preset's folder, or in its `config` folder, where a modular aircraft keeps it. Of its `[FLTSIM.n]` sections, the one whose `title` is the aircraft's title, or the first when none is, gives `model`, which names the model folder: `model.<name>`, or just `model` when it's empty.
2. **`model.cfg`**, looked for in that model folder beside the `aircraft.cfg`, then in the preset's folder, then in the aircraft's own folder, and last in `common\model\model.cfg`. Its `[models]` section names the interior, the cockpit and cabin, and the exterior, under `exterior` or the older `normal`.
3. **Each model's behavior file**, the XML that says how its parts move ([model behaviors](../../parts/sim/model-behaviors.md)), and every file it includes from the aircraft's own package, through `<IncludeBase RelativeFile>`, `<Include RelativeFile>`, or `<Include File>`, each relative to the file that includes it, in the order they include each other, and each once. Our test programs followed only `<IncludeBase>`, and the A2A Comanche's cockpit also includes `A2A_Templates.xml` through `<Include File>` (read in a2a-aircraft-pa24 2.1.3, `PA24_250_INTERIOR.xml`), so the walk follows all three. An included file that isn't there is skipped.
4. **The most detailed glTF**, the 3D model of the `<LOD>` with the largest `minSize`, which the sim draws closest. Only the model's own behavior file picks it, since a file it includes names the levels of detail of the aircraft it came from.
5. **That glTF's buffers**, the `.bin` files of positions, triangles, and animation keys it names.

It does this for the interior, then the exterior.

The aircraft model reads no file itself. Given what's been read so far, the walk says what it needs next, and the core's edge, the part of the core that does the reading and writing the loop may not, reads it and asks again, round after round, until nothing new is named (`gather` in `src/apps/core/src/edges/jobs.rs`). Then it builds the model from those files. Dual Input's tool for writing profiles, `tools/profile-author`, runs the same walk and reads the files itself.

## When it fails

The job fails, and the core logs why with "avatars couldn't read the aircraft's model", when:

- no `aircraft.cfg` or no `model.cfg` is at any of the places above, as happens when an aircraft's files are encrypted and only `.fsc` is on disk, as in the iniBuilds A380 ([read in its package](../findings/what-are-an-aircrafts-model-files-made-of.md#aircraft-that-arent-like-this) on 2026-11-04);
- `model.cfg` names neither an interior nor an exterior;
- a model names no glTF, as the PMDG 777-300ER's job reported on 2026-11-04, for a reason we haven't looked into;
- a glTF or a buffer it names isn't there, or the glTF's reader refuses it ([Why is the aircraft model four engines of our own?](../decisions/why-is-the-aircraft-model-four-engines-of-our-own.md));
- the cockpit holds no triangles, as in a modular aircraft whose cockpit is an attachment (`build` in `src/engines/aircraft-model/src/build.rs`).

A failed job counts as a model that PC can't read, which tells the pilot and the crew.

## How the model reaches the loop

The core runs as one loop that handles every input in turn, which is what lets a recording replay a run exactly, so the slow work of building the model happens in the job, off the loop. The job hands up one block of bytes, laid out so the loop can use it where it lies rather than decode it (`src/engines/aircraft-model/src/model.rs`):

- **A header**, which marks it as an aircraft model and gives its layout's version, so a model built by another layout fails rather than being misread.
- **A small part, decoded on taking:** which code moves which part and which hides it, that code compiled, the variables it reads, the yokes, and a count of what could be posed.
- **A large part, read where it lies:** each model's parts and their names, each mesh's positions, triangles, and the tree of boxes a ray is cast through ([How does a ray meet the aircraft model?](how-does-a-ray-meet-the-aircraft-model.md)), and each animation's keys.

The loop takes it with `Model::take`, then watches the variables the model's code reads ([How does Dual Input pose an aircraft's model?](how-does-dual-input-pose-an-aircrafts-model.md)) and tells the match check the model was read. The model stays in memory for the rest of the flight.

For the Black Square Baron 58P, the job built a model of 29.2 MB in 0.18s to 0.28s, against a budget of 2s, and taking it took 0.43ms. But the core's kernel copies a job's result as it hands it over, and the recording keeps a copy too, so each load costs the loop about 5.6ms in all, against a budget of 1ms ([measured on our development machine](../findings/how-long-does-an-aircrafts-model-take-to-read.md) with no sim running, on 2026-11-04). The cost grows with the model: the Bluebird 757-200's is 582.9 MB, built in 4.07s, and costs the loop 136.8ms at its load, and while it's handed over the core holds up to three copies, about 1.7 GB ([measured the same way](../findings/how-long-does-an-aircrafts-model-take-to-read.md#what-was-measured), and [arithmetic](../findings/how-long-does-an-aircrafts-model-take-to-read.md#where-the-loops-time-goes), on 2026-11-04). We accepted the stall at each load as a known limit on 2026-11-04. Getting under 1ms would take sharing an input's bytes between the kernel, the recording, and the handler, which every input goes through.

## What it doesn't read

- **Attachments.** Models an aircraft mounts from its `attached_objects.cfg`, such as the Comanche's GPS units, or the whole cockpit of the iniBuilds A350 and Synaptic's A220, aren't read, so a ray meets whatever is behind them, or the job fails for a cockpit with no triangles.
- **The sim's own template library.** An `<Include ModelBehaviorFile>` or `<Include Path>` names it, and it stays out, so the parts it moves stay as the files store them ([Why is the model posed only from the aircraft's own code?](../decisions/why-is-the-model-posed-only-from-the-aircrafts-own-code.md)).
- **Any other level of detail,** and the textures, since a ray needs only positions and triangles.
- **Anything encrypted,** such as a Marketplace aircraft's `.fsc` files.

## History

- 2026-11-04: A cockpit with no triangles counted as a model that was read, so in the A350 and the A220 the job built a model of 0 triangles, no click brought a hand, and nothing said why.
