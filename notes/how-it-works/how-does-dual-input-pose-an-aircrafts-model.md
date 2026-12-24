---
title: How does Dual Input pose an aircraft's model?
about: [figures/aircraft-model]
date: 2026-10-17
code: [src/engines/aircraft-model/src/behavior.rs, src/engines/aircraft-model/src/model.rs, src/engines/aircraft-model/src/build.rs, src/engines/msfs-rpn/src, src/features/avatars/core/src/sim.rs, src/features/avatars/core/src/model.rs, src/features/avatars/core/src/mouse.rs]
---

By running the aircraft's own code. Each aircraft's behavior files, the XML that says how its parts move, hold small programs in the sim's calculator code: one gives how far an animation has played, such as how far the yoke has rolled, and another whether a part shows. Just before a click's ray is cast, Dual Input runs that code on the newest values of the sim variables it reads, so its copy of the model has its levers, switches, and yoke where the sim draws them, and hides what the sim hides. [The aircraft model](../../parts/figures/aircraft-model.md) is that copy, which a [figure](../../parts/figures.md)'s hand needs so it can go where its pilot clicked.

Only the aircraft's own code poses. A part the sim's own templates move, such as the Baron 58P's throttle and gear, and a part whose code keeps its own state from frame to frame, such as its wing flex, stay as the files store them. [Why is the model posed only from the aircraft's own code?](../decisions/why-is-the-model-posed-only-from-the-aircrafts-own-code.md) says why, and what it costs.

## Finding the code

When the model is built, `walk` in `src/engines/aircraft-model/src/behavior.rs` reads the behavior files as the sim's template language does ([model behaviors](../../parts/sim/model-behaviors.md)):

- **A template the aircraft's own files define** is walked, with the parameters its use gives, through its conditions, switches, loops, and saved parameters. Each `#NAME#` in it takes the value of the parameter in scope, and each `@Name` the aircraft's own macro of that name (`expand` in `src/engines/msfs-rpn/src/expand.rs`).
- **A template they don't define** is the sim's own, whose body stays out. From its use, the walk takes what the aircraft hands it: `ANIM_NAME`, the animation in the glTF it drives, with `ANIM_CODE`, its code, and `ANIM_LENGTH`, the frame the code counts up to, 100 unless given; or `VISIBILITY_CODE`, for the part `NODE_ID` names or the component's own. The 58P hands its animation code to the sim's `ASOBO_GT_Anim_Code`, `ASOBO_GT_Switch_Code`, and four more, and its visibility code to `ASOBO_GT_Visibility_Code` (read in bksq-aircraft-baronpro 0.1.1, its three behavior files). A use that names an animation but gives no code, as the 58P's gear does, poses nothing.

An animation is matched to the glTF's by name. Code that drives several animations is compiled once.

## Code that can't pose

`msfs-rpn`, our own engine for the sim's calculator code, compiles each piece of code, and the model leaves out any it refuses, so its part stays as the files store it rather than move wrongly (`Programs::add` in `build.rs`):

- **Code that doesn't compile:** a word `msfs-rpn` doesn't take, which leaves only the SDK's vector words and its `F:` functions, a parameter or macro left unexpanded, or a block left open.
- **Code that reads what posing has no value for:** a time, an input event's value, the mouse, or any variable that isn't an `A:` sim variable, an `L:` local one, or one the run keeps itself, a component's own `O:` or an `I:` or `G:` one.
- **Code that keeps its own state,** by writing a component's own `O:` variable, or an `I:` or `G:` one, which then carries from one run to the next, as the 58P's wing flex filters its own values from frame to frame.

Code that would send an event to the sim, a `K:` or `H:` event or an input event, never sends it, and `rand` gives 0.5, so a part that moves at random poses at its middle. A run stops after 100,000 steps, against code that loops forever.

At each load, the core logs how many animation and visibility codes the model found and how many it posed, with "avatars took the aircraft's model", and the model keeps why the first 12 that didn't pose were refused.

## The variables it watches

The model lists every `A:` and `L:` variable its posed code reads, each with its unit, across the cockpit and the outside. Once the core takes the model, the sim service, the core's part that talks to the sim, watches them and hears each change at the sim frame it happens (`model_built` in `src/features/avatars/core/src/lib.rs`), and the core hands each new value to the model (`values_read` in `src/features/avatars/core/src/sim.rs`). A component's own `O:` variables start at 0 and are kept by the run.

The yoke is the plainest case. The 58P plays its yoke's two animations from `(A:YOKE X POSITION WITH AP LINEAR, Percent)` and `(A:YOKE Y POSITION WITH AP, Percent)`, each halved and added to 50, and the Comanche from A2A's own `(L:YokeBank_Anim,number)` and `(L:YokePitch_Anim,number)`, negated, halved, and added to 50 ([read in bksq-aircraft-baronpro 0.1.1 and a2a-aircraft-pa24 2.1.3](../findings/how-do-aircraft-mark-and-move-their-yokes-and-sticks.md#what-moves-a-yoke) on 2026-10-03).

## When it runs

Only when it's needed (`pose` in `src/engines/aircraft-model/src/model.rs`): before each cast of a click, at a left press, at each move of a drag outside, where a fresh cast follows it, at a wheel notch, and at a right press's release, quick or not (`cast` in `src/features/avatars/core/src/mouse.rs`), and before a change made without a click picks which hand reaches, which goes by where the yoke's wheel is (`sent` in `lib.rs`). A drag inside glides on a plane and casts nothing, so it doesn't pose.

Each time, it runs only the code whose variables changed since the last pose. The first pose runs all of it.

- **An animation** plays at the frame its code gives, out of its `ANIM_LENGTH`, clamped to that range, as that share of the glTF animation's own length, as the SDK documents it. Whether the sim maps a frame to a time that way hasn't been measured. Each moving part takes its keys at that time, rotations turning smoothly between them.
- **A visibility code** that gives 0 hides its part, and everything that hangs from it.

Then every part's place is worked out again from the one it hangs from, along with each mesh's box, so the ray meets the model as it's posed. Nothing of the model's triangles is rebuilt.

In the 58P, a cast with its posing took 86µs at the 99th percentile, against a budget of 500µs (measured on our development machine with no sim running on 2026-11-04, by `src/engines/aircraft-model/tests/installed.rs`, with no raw result kept).

While the model is built, its yokes are found from a pose with every variable at 0, which centers the 58P's yoke. A figure's hand on a yoke doesn't use this posing: each PC moves the grip from its own yoke's variables, every frame, as [How does a figure's hand hold the yoke?](how-does-a-figures-hand-hold-the-yoke.md) says.

## How much of an aircraft poses

Our early test programs, which expanded no parameter or macro, posed 102 of the 58P cockpit's 499 animations from their code, among them both mixture levers. 346 were driven by the sim's templates and 44 kept their own state. Outside, 23 of its 51 animations posed, and its 55 visibility codes ran ([read in bksq-aircraft-baronpro 0.1.1, and seen in the sim](../findings/what-does-the-cursor-meet-during-a-drag.md#in-a-cockpit-posed-to-match-the-sim), parked, on 2026-10-03, with the outside's counts in `experiments/areas/avatars/results/p22-exterior-hand-2026-10-03-11-06-55.txt`, and the 346 and the 44 in no raw result that was kept). The engine poses more than they did, since it expands both, but no count from it was kept: the core's log line gives it at each load.
