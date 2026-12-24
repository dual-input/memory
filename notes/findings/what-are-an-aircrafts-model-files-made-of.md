---
title: What are an aircraft's model files made of?
about: [figures/aircraft-model, sim/packages]
date: 2026-11-04
evidence: read in files
seen_on: [bksq-aircraft-baronpro 0.1.1, a2a-aircraft-pa24 2.1.3, "inibuilds-aircraft-a350, version not noted", "inibuilds-aircraft-a380, version not noted"]
code: [src/engines/msfs-gltf, src/engines/aircraft-model/src/files.rs, src/engines/aircraft-model/src/xml.rs, experiments/areas/avatars/lib/cockpit-files.mjs]
---

Plain files that a program can read, unless the aircraft is encrypted. Each 3D model is a glTF, a common format for 3D models, with one file of raw numbers beside it, and XML files say how its parts move. Nothing we read was compressed. But the sim stores some of the numbers in ways the glTF standard doesn't allow, so an ordinary glTF reader can refuse the file or crash on it.

Dual Input reads these files so that a [figure](../../parts/figures.md)'s hand can go to the spot its pilot clicked ([the aircraft model](../../parts/figures/aircraft-model.md)). On 2026-10-17 we read the Black Square Baron 58P's and the A2A Comanche's, with no sim running. [How does Dual Input find an aircraft's model files?](../how-it-works/how-does-dual-input-find-an-aircrafts-model-files.md) says where they are.

## The four models

These are the most detailed version of each, the one the sim draws up close:

| Model | `.gltf` | `.bin` | Triangles stored | Triangles drawn | Of those, skinned |
| --- | --- | --- | --- | --- | --- |
| 58P, outside | 0.8 MB | 13.9 MB | 394,380 | 440,174 | 0 |
| 58P, cockpit | 2.6 MB | 14.5 MB | 408,861 | 467,188 | 0 |
| Comanche, outside | 0.9 MB | 25.0 MB | 772,459 | 772,459 | 76,066 |
| Comanche, cockpit | 1.7 MB | 19.0 MB | 630,960 | 630,960 | 32,786 |

The 58P draws more than it stores because several parts share one mesh. Skinned triangles bend with a skeleton.

## What's standard, and what isn't

| What | How it's stored | Allowed by the glTF standard? |
| --- | --- | --- |
| Positions | Floats | Yes |
| Which points make each triangle | Unsigned shorts | Yes |
| Animation keys | Floats, with straight lines between them | Yes |
| Normals and tangents | Four signed bytes | No |
| Texture coordinates | Two signed shorts | No |
| Colors | Four unsigned shorts, or four signed bytes on the Comanche's skinned parts | No |

- **The last three rows** aren't declared anywhere. The standard has an extension for smaller numbers like these, `KHR_mesh_quantization`, and the files don't name it.
- **The textures** are `.ktx2` files, named only through the extension `MSFT_texture_dds`. It's the only extension the files say a reader must know.
- **There's no compression:** no Draco, no `EXT_meshopt_compression`, and no sparse data.

A ray needs only the first two rows, and posing the model only the third, so nothing Dual Input uses is out of the ordinary.

## How its parts move

The behavior files are XML ([model behaviors](../../parts/sim/model-behaviors.md)), with small programs in the sim's [calculator code](../../parts/sim/calculator-code.md).

- **Not all of it is valid XML.** Of the 204 such files in our development PC's `Community` folder, 4 aren't. Two put a template's parameter inside an element's name, such as `<BINDING_INC_#FIRST_AVAILABLE_INC_BINDING#>`, one of them the Comanche's `A2A_Templates.xml`. The other two, from the Bonanza Pro, have several root elements.
- **The code needs filling in first.** Our early test program ran 310 of the 58P's 406 codes that move or hide a part, and 480 of the Comanche's 498. Most of the rest held template parameters or `@` macros that it didn't fill in.

## What the Rust libraries make of them

- **`gltf` 1.4.1,** by its source, refuses every one of these files unless its feature `allow_empty_texture` is on. Even then, its readers end in `unreachable!()`, which stops the program, on these texture coordinates and on the Comanche's signed-byte colors.
- **`roxmltree`** refuses all four of the broken XML files. **`quick-xml`** 0.42 reads them.
- **None runs the sim's calculator code.**

So Dual Input reads them with small readers of its own: [Why is the aircraft model four engines of our own?](../decisions/why-is-the-aircraft-model-four-engines-of-our-own.md)

## Aircraft that aren't like this

We read these on 2026-11-04:

- **Encrypted ones.** The iniBuilds A380 from the Marketplace ships as `.fsc` files, so not even its `aircraft.cfg` is on the disk.
- **Modular ones.** In the iniBuilds A350, the cockpit model that `common/model/interior.xml` names is `Helper.gltf`, with nothing in it. Each preset attaches the real cockpit through its `attached_objects.cfg`. All its parts together, at every level of detail, come to 4.3 GB, and [its cockpit is a small part of that](how-much-of-the-a350s-model-is-its-cockpit.md).
- **The PMDG 777-300ER.** Dual Input found no glTF named in its files. We haven't looked into why.

[What do the figures do when a PC can't read the aircraft's model?](../how-it-works/what-do-the-figures-do-when-a-pc-cant-read-the-aircrafts-model.md) says what a pilot sees then.

## Where to check

`experiments/areas/avatars/results/2026-10-17-aircraft-model-research.txt` has all of 2026-10-17's reading, with more on the layouts and the libraries. Its corrections are at the end. What we read on 2026-11-04 left no file.
