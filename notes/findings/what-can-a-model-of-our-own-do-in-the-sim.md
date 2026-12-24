---
title: What can a model of our own do in the sim?
about: [sim/objects, sim/model-behaviors]
date: 2026-10-03
evidence: measured
seen_on: [MSFS 2024 SunRise 12.2.282174.999, Cessna C152 Aerial Advertising, Black Square Baron 58P]
code: [src/features/avatars/figure/model.ts, tools/figure.ts, tools/lib/figure.ts, experiments/areas/avatars/figure/model.mjs, experiments/areas/avatars/figure/build.mjs, experiments/areas/avatars/wasm/tools/sphere.mjs]
---

It can move its parts, change size and color, and show or hide pieces, all from numbers a program writes while the sim runs, and each copy follows its own numbers. What the sim didn't do is stretch a part along its length, so a limb that changes length has to be built from fixed pieces.

We learned this on 2026-10-03, building the first of Dual Input's [figures](../../parts/figures.md), the simple people it draws where the other pilots are. A model is a glTF file, a common format for 3D shapes, with an XML file beside it that ties its animations to variables. A script of ours writes both, with no 3D editor, and the sim's own tool, `fspackagetool`, compiles them.

| What the model does | In the sim |
| --- | --- |
| Move and turn a part | Works, and smoothly |
| Grow or shrink a part evenly | Works |
| Show or hide a part | Works |
| Change color | Works, to any color in between too |
| Stretch a part along its length | Drawn at full length, whatever the number |
| Bend a surface over joints, a skin | Unclear: our one try crashed the sim |
| Carry a cockpit page or a painting | [No page of its own](which-objects-does-the-sim-run-an-html-gauge-on.md), and [no painting that shows](can-a-livery-painting-show-a-page-on-an-object-of-ours.md) |

## What works

**Each copy follows its own variables.** Our first model was a ball, in the C152. Its size followed `Z:CROSSCHECK_SCALE`, and its color `L:1:CROSSCHECK_COLOR`, two spellings of [a variable that belongs to one object](what-is-a-z-variable.md). A module inside the sim set both on that ball alone, with `fsVarsZVarSet`. In the XML, a line called `ANIM_CODE` turns a variable into the animation's frame, and `VISIBILITY_CODE` says when a part shows.

**A whole figure takes a pose.** In the parked Baron 58P, a figure with 27 joints turned its head, leaned, put its hands on two cockpit controls, and bent its legs to the pedals. By eye, its head, hands, and feet were where our own drawing of it in a browser put them.

**It moves smoothly between an animation's frames.** We moved the head a sixth of a frame at a time, where a whole frame is 1.67cm. In the screenshots it moved 1.3 to 1.8 pixels at every step, with no stall and no jump. So an animation needs few frames.

**Color can change on the same part.** The glTF extension `ASOBO_property_animation` can animate a material's `baseColorFactor`. The figure took each color we gave it, and halfway between red and blue it was violet. An Asobo developer wrote that the sim [plays it only linearly](https://devsupport.flightsimulator.com/t/animated-material-uv-offset-via-asobo-property-animation-blender-undocumented-export-requirements-interpolation-mode-ignored-both-at-export-and-at-runtime/18336). With HDR on, the colors looked paler than we meant, and with it off they matched.

## What doesn't

**Stretching along one axis.** Each arm was a stick 1m long, scaled along its length from 0 to 1.5. The compiled file had the animation as we wrote it, but every stick drew its full 1m, past its hand. Starting at 0.01 in place of 0 changed nothing. An animation that scales all three axes alike, from 0.5 to 5, had worked on the ball. Why is unknown: the sim may play only an even scale, or only one of the three numbers.

**A fixed scale on a node with no shape of its own.** The sim ignored it, so the knee's short pieces each drew 1m long. With the length on the node that has the shape, the knee curved.

**One shape shared at different uneven scales.** `fspackagetool` rewrote it with no warning. A stick of radius 1 and length 1, used at three sizes, came out with radius 0.044 and length 2.913, so every stick was too thin. A ball shared at even scales was left alone. With one shape for each size of stick, the sizes held.

**A skin, on our one try.** Building it inside the running sim took the sim down, with only the XML file copied. Whether the skin was the cause is unknown. Ours was unusual, with six skins of two joints each. Skins do work in the sim: GSX's people have them, and so do [the sim's own](can-our-figures-be-made-of-the-sims-own-people.md). Dual Input's invisible uniform, a few tiny triangles held to the sim's own skeleton, compiled and loaded in December ([what hides the sim's own avatar?](what-hides-the-sims-own-avatar.md)).

## A limb that changes length

It works like a telescope. Each stick is several pairs of fixed pieces. One piece of a pair starts at the shoulder and points to the hand, and the other starts at the hand and points back. A pair of 32cm pieces covers any length from 32cm to 64cm, and past that the next pair shows. The second piece is 1% thinner, so that where they overlap, one surface is always in front.

The test figure had 7 pairs in each arm, thigh, and shin, from 2cm to 1.28m: 84 pieces, with 12 showing at a time. In the parked Baron, with the hands at rest and on the panel and the feet on the pedals, every stick ended at its hand, knee, or foot.

**It may be why part of the figure sometimes missed a frame.** In flight, our test pilot saw some part of it do that now and then, and couldn't tell which. If the sim changed which pair shows in one frame and the limb's length in the next, the limb would look wrong for a frame each time it switched pairs. That's a guess nobody has tested, and today's figure is built the same way. A late write from outside the sim would look the same, but today's figure [is written from inside it](../decisions/why-does-each-pc-draw-every-figure-itself.md).

The hidden pieces still count when the sim measures the model, which decides [how finely it's drawn](how-does-the-sim-pick-a-models-level-of-detail.md).

## Building one

- **With the sim running,** Build and Mount in the sim's Developer Mode, then a fresh copy of the object, shows a changed model in about a minute ([what does Build and Mount reload without a restart?](what-does-build-and-mount-reload-without-a-restart.md)). We tested that with a nose 30cm long. A plain build, without the mount, left the old model.
- **With `fspackagetool`,** the sim has to be closed, since the tool hangs while it runs. After the crash it also failed twice, each time after 121 seconds with an empty error file, until our test pilot closed something the crashed sim had left running. Then it built in 16 seconds. Which process that was is unknown.
- **A texture** needs [a way of its own](how-does-a-package-ship-a-texture-of-its-own.md).

## What Dual Input does

`src/features/avatars/figure/model.ts` builds today's figure, `DUALINPUT_FIGURE_PILOT`, with all of this in it:

- **Its limbs are telescopes,** each size of stick is a shape of its own, and only balls are scaled, evenly.
- **Each moving node has one animation,** of 120 frames. One that turns has a key every 30°, because glTF turns the short way between two keys.
- **Every joint, the color, and which parts show** come from `Z:` variables of the figure's own object. The test figure in the Baron used `L:` variables, which the whole sim shares, so every copy would have taken the same pose. Many figures at once, each with its own pose, were seen on 2026-10-05 ([what do many figures cost the frame rate?](what-do-many-figures-cost-the-frame-rate.md)).
- **Nothing on it fades.** We haven't shown that the sim can draw our material see-through, so parts meant to fade are hidden.

To change the figure, edit `figure.json` or `model.ts`, run `node tools/figure.ts generate`, close the sim in full, and run `node tools/figure.ts recompile`. The steps are at the top of `tools/figure.ts`, and [what does a figure look like?](../how-it-works/what-does-a-figure-look-like.md) has the result.

## Where to check

The runs are in `experiments/areas/avatars/results/`, and the write-ups in [the old figures' log](https://github.com/dual-input/dualinput/blob/c951b9399852500567c4f0ed37d398c568bbe72b/record/areas/avatars/log.md), under 2026-10-03.

| What | Run |
| --- | --- |
| The ball | `p17-hand-2026-10-03-07-27-25.txt` |
| The figure's pose, smoothness, and color | `p24-figure-2026-10-03-11-42-56.txt`, `-11-58-55.txt`, and `-12-18-15.txt` |
| The stretched sticks, starting from 0 and from 0.01 | `p24-figure-2026-10-03-12-18-15.txt` and `-12-25-37.txt` |
| The rewritten shape | `p24-figure-2026-10-03-11-58-55.txt`, with the compiled files read afterward |
| The telescope | `p24-figure-2026-10-03-12-44-14.txt` |
| A plain build, and Build and Mount | `p24-figure-2026-10-03-11-50-36.txt` and `-12-07-09.txt` |

The crash with the skin left no run file.
