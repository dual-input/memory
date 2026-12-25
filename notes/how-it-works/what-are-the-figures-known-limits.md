---
title: What are the figures' known limits?
about: [figures]
date: 2026-12-15
code: [src/features/avatars, src/engines/aircraft-model]
---

Most of all, the figures don't look or move well enough yet, so they're off unless a pilot turns them on. Beyond that, a hand can't reach for what Dual Input can't read in the aircraft's files, or tell apart from a click in the cockpit. A pilot's own figure has faults of its own, since its head sits at their camera. And reading an aircraft's model costs the core a stall at each load. [Figures](../../parts/figures.md) are the simple ball-and-stick people that show each pilot to the rest of the crew. Each limit below says why it holds, and links to where there's more.

## How they look and move

- **They're off by default.** The four switches in the Figures tab of Dual Input's app start off, and the tab warns that the figures are "a work in progress and quite broken right now", since they looked too broken to show everyone. [Turn the figures back on](../items/turn-the-figures-back-on.md) comes once the rest of [Better figures](../projects/better-figures.md) is done.
- **Walking, running, and crouching look wrong.** We accepted them with their faults on 2026-11-05, to finish the figures' first build, and left them for a later pass. Nobody has written down exactly what's wrong yet: [Go over the figures in the sim](../items/go-over-the-figures-in-the-sim.md) does that first, and [The figures' animations go wrong](../items/the-figures-animations-go-wrong.md) fixes them.
- **In flight they shake forward and back by centimeters** on the PC of the pilot flying, unless the sim's frame rate is locked. [The figures shake in flight unless the frame rate is locked](../items/the-figures-shake-in-flight.md).
- **The head turns with no slow start,** most of a turn in about a third of a second, since it closes a share of the gap each frame from the first. The same item may soften it.
- **A reach for a control looks janky.** The arm is a straight stick from shoulder to hand that changes length, with no elbow. [Reaches for the controls look janky](../items/reaches-for-the-controls-look-janky.md).
- **The feet don't move with the pedals.** A seated figure's feet stay where the profile puts them, though an aircraft such as the Baron 58P moves its pedals. We left it out because a leg that stretches to a pedal looks uncanny, where an arm that stretches looks playful, and because an author can place a seat's feet, but not the path of a foot on a pedal.
- **The figure has no eyes,** only a nose to show where it looks. [The figure's model needs work](../items/the-figures-model-needs-work.md).

## A pilot's own figure

Each PC also draws its own pilot's figure, so they can see where the crew sees them. Its head sits at their camera, which brings faults no other figure has. [What does a figure look like?](what-does-a-figure-look-like.md#what-a-pilot-sees-of-their-own-figure) has the rest.

- **Its arms cover what's behind them.** A click still passes through them to the switch, as we saw in the Baron 58P on 2026-11-05. We want them see-through, or hidden.
- **Its hands are hidden,** where we meant them to show faded, since nothing has shown that the sim can draw the figure see-through.
- **Looking down on foot, the camera cuts into its chest,** which shows as a large arch across the lower half of the view. We saw it on MSFS 2024 in the Baron 58P on 2026-11-05, with no raw result kept. Those three are in [The figures' animations go wrong](../items/the-figures-animations-go-wrong.md).
- **From outside it, such as in a chase view, it has no head,** since what shows goes by whose figure it is, not by where the camera is.
- **On foot it runs a frame behind them,** 30ms and about 5cm at a walk. Leading it by a frame closed the gap, but it stepped 5cm to 8cm past the avatar at each of 11 stops and snapped back, since the avatar stops dead within a frame, [measured on MSFS 2024 in the Baron 58P at about 30 fps on 2026-11-05](../findings/how-well-does-a-figure-on-foot-keep-to-its-pilot.md#a-pilots-own-figure). [How does a figure move on foot?](how-does-a-figure-move-on-foot.md#a-pilots-own-figure)

## Where a click brings no hand

A hand goes where a line from the pilot's camera through the cursor meets Dual Input's own copy of the aircraft's 3D model ([How does Dual Input find the spot a pilot clicked?](how-does-dual-input-find-the-spot-a-pilot-clicked.md)). Where that copy is missing or wrong, the click brings no hand, or the wrong one.

- **Aircraft whose model can't be read.** Encrypted Marketplace aircraft such as the iniBuilds A380, and modular aircraft whose cockpit is attached from another model, such as the iniBuilds A350 and Synaptic's A220, since the aircraft model reads no attachments. The PMDG 777-300ER's model fails too, for a reason we haven't looked into. On that PC, a click brings no hand and no figure's hand holds a yoke, and the pilot and the crew are told. [What do the figures do when a PC can't read the aircraft's model?](what-do-the-figures-do-when-a-pc-cant-read-the-aircrafts-model.md), and for modular aircraft, [The figures can't reach in a modular aircraft's cockpit](../items/the-figures-cant-reach-in-a-modular-aircrafts-cockpit.md).
- **Aircraft the sim streams,** such as its C172, behave the same, but nobody is told, since a streamed copy has no package folder, so the core never starts reading its model, and so it never fails. Same note.
- **Instruments with models of their own,** such as the PA-24 Comanche's GPS units, aren't read, so a click on one meets the panel behind it ([where it goes wrong](how-does-dual-input-find-the-spot-a-pilot-clicked.md#where-it-goes-wrong)).
- **Parts the sim's own templates move** stay where the aircraft's files store them, since Dual Input poses its copy only from code in the aircraft's own files. The Baron 58P's throttle, prop levers, and gear are such parts. Its file stores the nose gear stowed, so a click on the nose wheel on a walkaround meets nothing, as [we found in the 58P](../findings/what-moves-the-58ps-landing-gear.md) on 2026-11-17. Posing the gear would take [two rules](../decisions/why-is-the-model-posed-only-from-the-aircrafts-own-code.md#posing-the-gear-put-off) in the aircraft model's reading of [the sim's templates](../findings/what-moves-the-58ps-landing-gear.md#which-template-moves-what). We put it off on 2026-11-18, since the gear isn't a control, and a click there brings no hand rather than a wrong one. [A click on the 58P's nose gear brings no hand](../items/a-click-on-the-58ps-nose-gear-brings-no-hand.md)
- **Sidesticks and center sticks** have no rules, and the model finds no grip on them, so on such an aircraft no figure holds a stick and the pilot flying's figure rests both hands. [How does a figure's hand hold the yoke?](how-does-a-figures-hand-hold-the-yoke.md#no-grips), and [Which hand reaches, and when does it go back?](which-hand-reaches-and-when-does-it-go-back.md#left-out).
- **A yoke the model can't play,** with more than two moving parts or code it can't follow, keeps its grips but not its motion, so the hand floats where the horn would be with the yoke centered. A profile has no field for a grip, so an author can't add one where an aircraft marks none. No figure has held the L-1011's second yoke yet. [How does a figure's hand hold the yoke?](how-does-a-figures-hand-hold-the-yoke.md#a-yoke-the-model-cant-play)

## Clicks that aren't in the cockpit

The core helper, which reads the mouse for the core, can only tell whether the sim's main window is in front ([Which presses bring a figure's hand?](which-presses-bring-a-figures-hand.md#a-press-the-sims-window-didnt-get)).

- **A click on the sim's own menus** brings a hand toward whatever is behind the menu, for as long as the click, since the helper can't tell a menu from the view.
- **A click on another program's window, or on a popped-out display, lying over the sim's view** brings a hand for as long as the click, since the sim is still in front at the press. A check of the window under the cursor would stop it, and nothing builds it yet. It wouldn't take clicks from a pilot with Steam's overlay open, since Steam draws it inside the sim's own window, as [the first of two sessions in the sim showed](../findings/which-window-is-under-the-cursor.md#with-steams-overlay-open) on 2026-11-11. [A click on a window over the sim brings a hand](../items/a-click-on-a-window-over-the-sim-brings-a-hand.md)
- **VR.** Dual Input can't tell that a pilot is in VR, so a VR pilot's click may send the hand to the wrong place. We kept it a known limit on 2026-10-25, with no headset at hand to settle it. [The figures don't know when a pilot is in VR](../items/the-figures-dont-know-when-a-pilot-is-in-vr.md)
- **With the core helper down,** no press brings a hand until the core starts it again. [Why does a pilot's own core work out their figure?](../decisions/why-does-a-pilots-own-core-work-out-their-figure.md#what-it-costs-when-the-core-helper-is-down)
- **With Dual Input's module in the sim missing or stopped,** the camera isn't read, so the pilot's figure stops following them, and that PC draws no figures. The flight can't run without the module anyway. [The sim's camera](../../parts/sim/camera.md) says why the camera is read there.

## Changes made without a click

A control moved by hardware or a key brings the hand when the profile gives it a `location` ([When does a change without a click bring the hand?](when-does-a-change-without-a-click-bring-the-hand.md)).

- **A slow move isn't one reach.** A change under the entry's `deadband` doesn't hold the hand on the spot, so a slow enough move sends it home and back: with a `deadband` of 2, under about 3 units a second, found on the bench, off the sim, on 2026-11-04, with no raw result kept. We left it to tune in the sim, and nobody has yet.
- **An entry's first change always brings the hand,** whatever its size, since there's nothing to measure it from.
- **Two controls moved at once bring no hand,** even when a pilot really did move both, since one hand can't reach for two.
- **A control from a module, imported by the profile, brings the hand only by a click,** since a module is shared between cockpits that put it in different places.

[Why does a change without a click bring the hand only after 100ms?](../decisions/why-does-a-change-without-a-click-bring-the-hand-only-after-100ms.md#what-it-costs) has why.

## Seats and places

- **With no profile, there are no figures,** and with a profile that has no seats, pilots inside the aircraft are floating heads. On a PC that also can't read the model, a pilot is a head at their camera in an outside view too, since nothing tells inside from out. [How does a profile place the figures?](how-does-a-profile-place-the-figures.md), and [with a profile that has no seats](what-do-the-figures-do-when-a-pc-cant-read-the-aircrafts-model.md#with-a-profile-that-has-no-seats).
- **A pilot walking alongside a moving aircraft** shows on another PC behind where they are, by 400ms of the aircraft's travel, about 1m at 5 kt ground speed, since each PC draws the moving aircraft at a different moment. [How does a figure move on foot?](how-does-a-figure-move-on-foot.md#known-limits)
- **A crew of more than eight** doesn't all show: the block of memory the core shares with the module holds eight figures, and in a crew of nine one of the others is left out. [How does each PC draw the figures?](how-does-each-pc-draw-the-figures.md#what-figure-is-fed) [Showing more](../items/show-more-than-eight-figures.md) is for later.

## What they cost

- **Reading the model stalls the core once at each load,** in proportion to the model's size, since the core's kernel and its recording each copy the built model whole as the core takes it. For the Baron 58P's 29.2 MB, that came to about 5.6ms against the 1ms a step of the core may take, and for the Bluebird 757-200's 582.9 MB, to 136.8ms, with up to three copies held while it's handed over, about 1.7 GB by arithmetic. Both were [measured on our development machine](../findings/how-long-does-an-aircrafts-model-take-to-read.md) with no sim running, on 2026-11-04. We accepted it that day: getting under 1ms would mean sharing the bytes between the kernel, the recording, and the step that takes them, which every input goes through. [The aircraft model](../../parts/figures/aircraft-model.md)
- **The figures take more of the sim's frame than we first set aside.** Dual Input's module took 127µs to 146µs a frame at the 99th percentile with two figures, against 100µs, and each figure in view 35µs to 64µs still and 63µs to 105µs moving, the more the closer it is, measured on MSFS 2024 in the Baron 58P on 2026-11-05 (the module's in `experiments/areas/avatars/results/p29-update-times-2026-11-05-17-45-50.ndjson`, and each figure's in [what each level of detail saves](../findings/how-does-the-sim-pick-a-models-level-of-detail.md#what-each-level-saves)). We accepted both that day. [Why does each PC draw every figure itself?](../decisions/why-does-each-pc-draw-every-figure-itself.md#how-it-turned-out)

## Hiding the sim's own avatar

- **A pilot in Dual Input's invisible uniform sees no body of their own flying alone,** or with the figures off, since only their figure stands in for the avatar. Its copy for a female avatar has never been tried in the sim. [How does a pilot hide the sim's own avatar?](how-does-a-pilot-hide-the-sims-own-avatar.md#what-to-know)

## Not yet checked

- **Whether a still figure keeps its pose across a reset of the sim's variables.** The module writes a value again only when it changes. Two flight restarts in the 58P on 2026-11-05 left the figure posed, but a reset of the variables is unchecked. [Why does each PC draw every figure itself?](../decisions/why-does-each-pc-draw-every-figure-itself.md#what-it-leaves-open), and [Do a figure's variables survive a reset of the sim's?](../items/do-a-figures-variables-survive-a-reset-of-the-sims.md)
- **Three fixes of 2026-12-06,** which need a second pilot in the sim: a pilot back from a walkaround as a head where there's no model and no seats, a figure at a wheel's chock showing there on both PCs, and a pilot on foot staying put while the other taxis away. [Go over the figures in the sim](../items/go-over-the-figures-in-the-sim.md)

## History

- 2026-12-15: A pilot had no way to hide the sim's own avatar, so on foot they saw it with their own figure standing on it.
- 2026-12-06: A figure on foot stood in the aircraft's frame, so a pilot who stayed out while the other took off slid along with the aircraft on another PC. With no model and no seats, a pilot back from a walkaround stayed a figure on foot for the rest of the flight.
- 2026-11-17: On a PC following the pilot flying, the camera read one frame of the aircraft's travel behind the pilot's eye, so in flight they lost their seat and showed as a head in the cabin.
- 2026-11-05: A click that took the focus from the sim left its hand out until the next click.
- 2026-11-04: A modular cockpit read as an empty model counted as read, so nobody was told why clicks brought no hand.
