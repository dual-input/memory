---
title: What hides the sim's own avatar?
about: [sim/avatar, sim/packages]
date: 2026-12-15
evidence: measured
seen_on: [MSFS 2024 1.9.36.0]
code: [experiments/areas/avatars/p47-invisible-avatar, src/features/avatars/figure/outfit.ts, src/features/avatars/outfit]
---

An outfit that covers the whole body with a model too small to see, once the pilot picks it in the sim's Customize Identity menu. The model has to be held to the sim's own skeleton, or the avatar, the character a pilot walks around as, can sink into the ground.

The menu has no choice of its own that hides a pilot's avatar. Dual Input ships such an outfit, so that only its own figure of the pilot shows: [How does a pilot hide the sim's own avatar?](../how-it-works/how-does-a-pilot-hide-the-sims-own-avatar.md)

We tried this on 2026-12-15. What showed in the sim is by the word of the pilot who sat in it, and which aircraft they used wasn't written down.

## How an outfit takes the body's place

The sim puts an avatar together from parts. Each is a `.part.cfg` file that names a model and the sections of the body it covers (read in `fs24-asobo-proceduralgeneration-character-pilot`). On a section that a part covers, the sim draws nothing else, so a part that names all 24 leaves nothing of the sim's.

- **Where it goes.** In a [package](../../parts/sim/packages.md) of one's own, under `ProceduralAssets\Characters\ProceduralPart\FullBody\`, with `partgroup="FullBody"`. It then shows in the menu under Apparel, Uniforms, and replaces no file of the sim's.
- **It needs a `texture\texture.cfg` beside it,** even with no texture. Without that file, the menu showed a crossed-out circle with no name, and picking it did nothing, with each of three models. With it, all five models we tried in the same run got a picture.

## Which models work

| Model | In the menu | On a walkaround |
| --- | --- | --- |
| No mesh at all, as in the sim's own "no glasses" part | Loaded forever | Not tried |
| One loose triangle | Loaded forever, but the pick held | No avatar. At normal height from a parked start, but sunk into the ground from a runway start, both times |
| Tiny loose triangles, 6 levels of detail | Loaded, could be picked | Not tried |
| Tiny triangles held to the skeleton, 6 levels of detail, made two ways | Loaded, could be picked | Not tried |
| Tiny triangles held to the skeleton, 1 level of detail | Loaded, could be picked | No avatar, at normal height from both starts |

The last is the one that works. Its triangles are 10 microns wide, and sit at the corners of a box the size of a standing person, 0.6m by 1.75m by 0.3m. They're held to the skeleton's `Hips` bone, and the sim matches the bones by their `ASOBO_unique_id`. We compiled the model as an ordinary object with the SDK's `fspackagetool`, then moved it into the part's folder.

## What stays

- **The avatar itself.** Only its look goes. The pilot walks as before, and [a program can still read where they are](what-does-the-sim-report-of-the-pilots-avatar.md).
- **The way back.** With the package removed, the pilot got a normal avatar again.

## What didn't work

- **A ready-made avatar of our own.** The sim's list of them is `defaultavatar.spb`, and a list of ours in its place added nothing to the menu. We tried it because the add-on Otto the Pilot replaces the copilot's list, `defaultcopilot.spb`, that way (documented).
- **"None", as the copilot has.** The menu offers it for the copilot only. It sends the sim just the tab and the number of the tile, and the sim makes each tab's list itself (read in `fs-base-ui`, `html_ui\Global\pkg\base.bundle.js`), so a page can't add one.

## Not known

- Whether the sim's own avatar also sinks from a runway start, which we didn't compare.
- How the outfit does on a female avatar. A part is for one gender, so it takes a second copy, and that one hasn't been tried in the sim.

## Where to check

`build.mjs` and `variants.mjs` in `experiments/areas/avatars/p47-invisible-avatar/` make the package and the models in the table. No result file was kept.
