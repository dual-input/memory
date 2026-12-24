---
title: Why is the aircraft model four engines of our own?
about: [figures/aircraft-model]
date: 2026-10-17
rests_on: []
code: [src/engines/aircraft-model, src/engines/msfs-gltf, src/engines/msfs-rpn, src/engines/ray-cast]
---

Because no Rust library reads an aircraft's files and runs their code the way the core needs, and the ones that came nearest would either crash on the sim's files or break the rules the core's loop keeps. So [the aircraft model](../../parts/figures/aircraft-model.md), Dual Input's own copy of an aircraft's 3D model, is four small engines of ours, on two outside libraries: `serde_json` for the 3D models' text and `quick-xml` for the behavior files. An engine is a library of Dual Input's that knows nothing of the app, so the core, Dual Input's main program, and our tool for writing profiles both use it.

We decided this on 2026-10-17, from research into the files of the Black Square Baron 58P and the A2A Comanche, and into the Rust libraries for each job. A research agent read the installed packages and the libraries' source code, and no sim ran. Its report, fact-checked the same day, is `experiments/areas/avatars/results/2026-10-17-aircraft-model-research.txt`.

## The loop's rules

The core runs as one loop that handles every input in turn, and the code on it reads no clock and draws no random number from the operating system, and what it does mustn't hang on threads or on an order that changes from run to run, so replaying a recording repeats the run exactly ([Why does the sync engine do no I/O?](why-does-the-sync-engine-do-no-io.md) has the rule). Posing the model and casting into it run on the loop. Clippy, the Rust checker that holds our code to those rules on every pull request, sees only our own crates, so a library that broke them would pass unseen.

## The four

| Engine | What it does | Chosen over | Why |
| --- | --- | --- | --- |
| `msfs-gltf`, on `serde_json` | Reads the sim's 3D models, its own kind of glTF: each part's place and tree, the positions and triangles of each distinct mesh, the materials that hide what they cover, and the animations. It refuses any layout of those, and any extension a file requires, that it doesn't name, rather than misread a file | `gltf` 1.4.1, Rust's standard glTF library | `gltf` refuses every one of these files, since each requires `MSFT_texture_dds`, the sim's textures, unless a feature is turned on. And its readers for texture coordinates and colors end in `unreachable!()` for the signed bytes and shorts the sim stores them in, which would end the core |
| `msfs-rpn` | Expands an aircraft's own template parameters and macros in its calculator code, then compiles and runs it on given values | Nothing: no Rust library runs it | The nearest is `fsrpn`, a Python one. Our early test programs' own set of words ran 310 of the 58P's 406 animation and visibility codes and 480 of the Comanche's 498, and most of the rest failed on parameters left unexpanded, such as `#POWER_CODE#` 86 times, on `@` macros, and on `rng` 9 times. So it expands both, and takes every word the SDK documents but its vector words and `F:` functions, which no posing code we read uses |
| `ray-cast` | One tree of boxes for each distinct mesh, in the mesh's own space, and a cast that turns the ray into each part's frame, so posing moves parts and rebuilds nothing | `bvh` 0.13, `obvhs` 0.4, `parry3d` 0.31 | `bvh` turns on rayon, which runs work on threads of its own, by default, and comes to about 415 MB at 2.6 million triangles. `obvhs` reads the clock in one of its builders. `parry3d` brings about 10 more crates, and whether it walks a `HashMap`, whose order changes from run to run, was unchecked |
| `aircraft-model`, on the three and `quick-xml` 0.42 with its default features off | Finds the files, walks the behavior files' components, builds and poses the model, casts into it, and finds the yokes' grips | `roxmltree` | `roxmltree` refuses `A2A_Templates.xml`, which the Comanche's cockpit includes, for a `#` in its element names, and two of the Bonanza Pro's template files for having several root elements. `quick-xml` reads both |

The files they read are plain enough for small readers. In all four of the two aircraft's most detailed models, the only extension required is `MSFT_texture_dds`, nothing is compressed, positions are plain floats, triangles index them by 16-bit numbers, and every animation is in floats and linear. The normals, texture coordinates, and colors are bytes and shorts in the sim's own layouts, signed bytes for normals and signed shorts for texture coordinates, which core glTF doesn't allow, and a ray needs none of them. The 58P's two models draw 467,188 and 440,174 triangles, and none is skinned. Of the 204 behavior files in our development machine's Community folder, 4 aren't well-formed XML.

## Why they're apart

- **Each does one job its own tests check.** `msfs-gltf`, `msfs-rpn`, and `ray-cast` depend on nothing of ours and on none of each other, which the graph of crates shows, and only `aircraft-model` uses all three.
- **The model is built once, off the loop.** A job builds it and hands it up as one block of bytes, which the loop uses where it lies rather than decoding it, as [How does Dual Input find an aircraft's model files?](../how-it-works/how-does-dual-input-find-an-aircrafts-model-files.md#how-the-model-reaches-the-loop) describes.

## What it costs

- **We keep four readers of files we don't write.** A layout the sim starts using, or a new kind of code, needs a change of ours, and a file our readers refuse is a model that PC can't read ([What do the figures do when a PC can't read the aircraft's model?](../how-it-works/what-do-the-figures-do-when-a-pc-cant-read-the-aircrafts-model.md)).
- **A broken file could take the core down.** A code review of the figures' whole build stage on 2026-11-04 found ways an aircraft's file could end or hang the core: posing code asking for a huge `case`, a string a loop doubles, a glTF's count of entries, parts that are their own ancestors, very deep XML, and templates and macros that fan out. Each now ends in an error or a limit, with a test ([the old figures' log](https://github.com/dual-input/dualinput/blob/c951b9399852500567c4f0ed37d398c568bbe72b/record/areas/avatars/log.md), 2026-11-04).
- **The research's guess at the size held.** It put the 58P's model at about 28 MB to 37 MB, by arithmetic, and the built model is 29.2 MB. Taking it on the loop was meant to fit inside a handler's 1ms, and costs about 5.6ms at each load, mostly in copies the core and its recording make, which we accepted on 2026-11-04 ([measured](../findings/how-long-does-an-aircrafts-model-take-to-read.md) on our development machine with no sim running).
- **What the files don't hold stays out:** the sim's own templates, attachments, and skinned parts. [Why is the model posed only from the aircraft's own code?](why-is-the-model-posed-only-from-the-aircrafts-own-code.md) has the first.
