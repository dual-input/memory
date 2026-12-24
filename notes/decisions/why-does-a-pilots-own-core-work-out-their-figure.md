---
title: Why does a pilot's own core work out their figure?
about: [figures]
date: 2026-10-25
rests_on: []
code: [src/features/avatars/core/src/lib.rs, src/features/avatars/core/src/crew.rs, src/engines/messages/src/avatars.rs]
---

Because only the pilot's own PC has their camera and their mouse, and the core, Dual Input's main program, is the part of it that always runs while the sim does. So each pilot's core decides their [figure](../../parts/figures.md): which seat it's in, where it looks, and where each hand goes and when. It sends all of that to the crew as a pose, which [What does a pilot's PC send for their figure?](../how-it-works/what-does-a-pilots-pc-send-for-their-figure.md) describes. Every PC then draws every figure itself, with the routine `Figure` in Dual Input's module inside the sim, and holds a hand on a yoke where its own yoke is.

We decided that the core, and not the desktop app, works out where a hand goes on 2026-10-07. On 2026-10-17 we settled the rest: the whole figure is worked out on its pilot's own PC, and every PC draws it from the pose. On 2026-10-25 we kept the seat in the pose.

## Why the core, and not the desktop app

To find where a hand goes, something on the clicking pilot's PC has to read the aircraft's 3D model, the camera, and the cursor. It casts a line from the camera through the cursor into the model, and the hand goes where the line meets it.

**The desktop app** was our first answer. It's a window outside the sim, so it can read the mouse. But Dual Input's apps only show its state and send it commands, and decide nothing. And the desktop app is optional: a hand worked out there would stop whenever the pilot closed it.

**The core** runs with every run of the sim, whether or not the desktop app is open, so the hands don't stop when a window closes. It can read the mouse from outside the sim too. Our early test programs did, through Windows' Raw Input in a mode that only listens, so it sits in nobody's input path and takes nothing from the sim. In the core, the core helper reads it, a program of the core's own that does Dual Input's Windows input and audio work.

## Why the pilot's own PC

**The other PCs casting the ray themselves** would need the clicking pilot's camera and cursor, and every PC has the same aircraft package, so a point on the aircraft means the same on all of them. Working it out once, where the click happened, and sending the point, leaves the other PCs only drawing.

**The yoke is the exception.** A PC that follows the pilot flying draws the aircraft 400ms behind, yoke included ([How does a following PC draw the aircraft?](../how-it-works/how-does-a-following-pc-draw-the-aircraft.md)), while a pose arrives after the network's delay alone. A hand placed at a point sent from the pilot flying's PC would move about 0.4s ahead of the yoke it holds. A 30° roll moves the Baron 58P's grip about 7cm, its two grips sitting 25.6cm apart ([read in the 58P's model](../findings/how-do-aircraft-mark-and-move-their-yokes-and-sticks.md) on 2026-10-03, and arithmetic). So the pose says only which hand holds which side's yoke, and each PC finds the grip on its own copy of the model and places it where its own yoke is that frame. Every PC loads the model anyway, for its own pilot's clicks.

## Why every PC draws every figure each frame

The pilot's core decides every target, the moment two hands overlap on a yoke included, so `Figure` follows no rules of its own: it eases each part toward its newest target, works out the figure's joints, and places it in the moving cockpit, inside each of the sim's frames.

- **Inside the frame.** Our early test figures had every joint worked out in a program outside the sim and written every 33ms, while the module placed only the figure's position. Our test pilot saw some part of the figure miss a frame now and then (seen in the Baron 58P, parked and in flight, on 2026-10-03). Which part is unknown. The outside writes are one candidate, and [how its limbs change length](../findings/what-can-a-model-of-our-own-do-in-the-sim.md#a-limb-that-changes-length) is another.
- **On arrival, with no delay.** A delay to smooth the figure would add to every hand. Drawn as it arrives, a hand lands about its reach time after the switch it reached for moved: 0.15s, as our test figure in the iniBuilds A350 reached on 2026-10-04. The switch doesn't wait for the hand either: holding a change to the cockpit until the hand got there would make syncing the cockpit wait on the figures, where removing any one feature of Dual Input's must leave the others whole.

## Why the seat rides the pose

The seat a pilot holds goes in every pose, and no session key holds it. Session keys are the shared values that every member's core agrees on, such as who's flying. The network's first design put seat claims among them.

- **A seat lasts only as long as the camera that took it,** and a pose goes out at least every second, so the seat in it is never more than a second old on any PC. A key would outlive the camera, and every write of one is a request the session has to decide.
- **The first reason has gone.** The seat went into the pose while the figure feature was to be recorded only in part, and such a feature can't make a request the session decides. The core now records every input, so on 2026-10-25 we looked again, and kept the seat in the pose for the reason above.
- **What it costs:** two pilots can take one seat within a pose's trip between their PCs. Their cores settle it by one rule, the pilot flying first, then the lower pilot ID, as [two pilots in one seat](../how-it-works/where-does-a-pilots-figure-sit-or-stand.md#two-pilots-in-one-seat) describes.

## What it costs when the core helper is down

The core helper reads the mouse while a profile is loaded, for the figures. If it crashes, the pilot's clicks bring no hand until the core starts it again, 2s after it exits. After 5s down, the pilot sees "Dual Input's Windows helper is down", which says their figure's pointing won't work until it's back. Everything else about their figure goes on: its seat, its head, its walk, and its reach for a control moved by hardware or a key, since those come from the sim and from the changes the core sends, not from the mouse.

## In the code

`Avatars` in `src/features/avatars/core/src/lib.rs` is the feature in the core, which turns the mouse on through the core helper at `ProfileLoaded`. `own_pose` in `crew.rs` makes and sends the pose, and `Crew::feed` hands every figure to `Figure`, whose code is in `src/features/avatars/routines`. The pose is `Pose` in `src/engines/messages/src/avatars.rs`.
