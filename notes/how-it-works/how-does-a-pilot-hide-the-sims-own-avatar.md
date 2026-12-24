---
title: How does a pilot hide the sim's own avatar?
about: [figures]
date: 2026-12-15
code: [src/features/avatars/figure/outfit.ts, src/features/avatars/outfit, src/features/avatars/efb/part.tsx, tools/lib/package.ts, docs/pilots/figures.mdx]
---

They dress it in Dual Input's invisible uniform, which they pick once in the sim's Customize Identity. From then on they walk around outside the aircraft as before, but nothing of the sim's avatar shows, so on a walkaround they see only their own figure. The avatar is the sim's own character for a pilot on foot. Dual Input's [figure](../../parts/figures.md) for a pilot on foot stands right on it ([How does a figure move on foot?](how-does-a-figure-move-on-foot.md)), so without the uniform the two overlap.

## What a pilot does

1. In the sim's main menu, select your name at the top right.
2. Select **Customize Identity**.
3. Under **Apparel**, select **Uniforms**.
4. Pick the uniform shown as a dashed outline of a person.

The Figures tab in Dual Input's app gives these steps, under "How to hide the sim's default avatar", and so does the pilots' page on the figures, `docs/pilots/figures.mdx`.

Uninstalling Dual Input brings the sim's avatar back: once the uniform is gone, the sim gives the pilot a normal avatar again, as we saw on 2026-12-15 (below).

## What Dual Input adds to the sim

An outfit, `DUALINPUT_FIGURE_INVISIBLE`. The sim puts each avatar together from parts, each naming a model and the sections of the body it covers. Ours is one such part, a full-body uniform, that covers all 24 sections, from the head and hair to the feet, glasses, headset, and watch (`DUALINPUT_FIGURE_INVISIBLE.part.cfg` in `src/features/avatars/outfit/`). So the sim draws our model in place of every part of its own, and a section left out would show the sim's own part there.

Our model is too small to see: a few triangles 10 microns wide, at the corners of a standing person's box, held to the sim's own skeleton by its hips (`outfitGltf` in `src/features/avatars/figure/outfit.ts`).

## Why it's made that way

**An outfit, not no avatar at all.** A pilot on foot walks as the avatar: their core reads the avatar's place to put their figure there for the crew, and Dual Input's module in the sim reads it to stand their own figure on it. So the avatar has to stay, and only its look can go.

**A real model, held to the sim's skeleton.** We [tried several in the sim](../findings/what-hides-the-sims-own-avatar.md#which-models-work) on MSFS 2024 1.9.36.0, on 2026-12-15, from a cold and dark start at a stand and from a runway start; which aircraft it was wasn't written down:

| The model | In Customize Identity | On a walkaround |
| --- | --- | --- |
| No mesh at all, as the sim's own "no glasses" part has | Loaded forever | Not tried |
| One loose triangle | Loaded forever, though the pick held | No avatar, but sunk into the ground from a runway start, twice |
| Tiny triangles held to the sim's skeleton | Loaded, and could be picked | No avatar, at normal height from both starts |

We ship the last, with one level of detail, the smallest that stood at its height.

**A uniform, not a ready-made avatar.** Our own list in place of the sim's list of ready-made avatars added nothing to them. A part of ours among the sim's full-body parts showed under Uniforms, and replaces no file of the sim's.

**No "None".** The sim offers a "None" for the copilot's avatar, but nothing like it for the pilot's. Its menu only sends the sim which tab and which tile was picked, and the sim makes each tab's list itself ([read in the sim's `fs-base-ui` package](../findings/what-hides-the-sims-own-avatar.md#what-didnt-work)).

## How it reaches the sim

The outfit ships in Dual Input's own package, `dualinput`, which the desktop app installs in the sim's Community folder ([packages](../../parts/sim/packages.md)). Its place there is `ProceduralAssets/Characters/ProceduralPart/FullBody/DualInput/`, among the sim's full-body parts (`OUTFIT_TO` in `tools/lib/package.ts`):

- **One copy for each gender,** `Adult_Male` and `Adult_Female`, since the sim offers a pilot only the parts for their avatar's gender.
- **A `texture/texture.cfg` beside each,** though the outfit has no texture. Without one, the sim listed the part with no name and no picture, as a crossed-out circle, and picking it did nothing, whichever model it named ([seen in the same tests](../findings/what-hides-the-sims-own-avatar.md#how-an-outfit-takes-the-bodys-place)).
- **The place can't move.** A pilot whose picked outfit is gone gets a normal avatar back, so a new path in the package would undo every pilot's pick.

The model is generated from `outfit.ts` and compiled with the sim's own tools beside the figure's, by `tools/figure.ts`, and the compiled files are committed in `src/features/avatars/outfit/`. [What does a figure look like?](what-does-a-figure-look-like.md) has the figure itself.

## What to know

- **Flying alone, a pilot in the uniform sees no body at all.** Figures show only in a session, and only with the Figures tab's switches on, which they all start off for now ([Turn the figures back on](../items/turn-the-figures-back-on.md)). So with the figures off, the uniform hides the pilot entirely.
- **A female avatar's copy has never been tried in the sim.** It's the same part, with only its gender changed.
- **The runway start wasn't tried with the sim's own avatar,** so whether it too sinks there, as the loose triangle did, is unknown.
