---
title: Why does each PC draw every figure itself?
about: [figures]
date: 2026-10-25
rests_on: [what-holds-an-object-still-in-a-moving-aircraft, what-do-many-figures-cost-the-frame-rate]
code: [src/features/avatars/routines/src/lib.rs, src/features/avatars/routines/src/ease.rs, src/features/avatars/core/src/crew.rs]
---

Because only a PC's own copy of the aircraft can keep a figure's hand on the yoke that PC draws, and because a figure placed from inside the sim's frame holds its seat in a moving cockpit, where one placed from outside the sim couldn't. Each PC also draws a pose the moment it arrives, with no delay, so a hand lands close behind the switch it reaches for. And it writes a joint only when the joint has moved enough to see, since what a figure costs the sim is mostly drawing and animating the joints that changed.

[Figures](../../parts/figures.md) are the simple people that show each pilot to the rest of the crew. [How does each PC draw the figures?](../how-it-works/how-does-each-pc-draw-the-figures.md) describes how it works today.

## What we decided

A pilot's own core, Dual Input's main program on their PC, works out their figure: their seat from the camera, and where each hand goes and when, including the moment two hands share the yoke. It sends the whole figure to the crew as a pose. On every PC, `Figure`, a routine in Dual Input's module inside the sim, then does the rest every frame. It eases each part toward its newest target as the pose arrives, puts a hand on the yoke where that PC draws the yoke, works out the 27 joints, and places the figure.

We decided this on 2026-10-17. On 2026-10-25 we added that `Figure` writes a joint only when it has moved past what shows.

## Why every PC draws from poses

The other way was for the pilot's own PC to work out each hand's exact spot and send it. That fails on the yoke. A following PC, any PC but the pilot flying's, draws the aircraft 400ms behind the flying one ([how a following PC draws the aircraft](../how-it-works/how-does-a-following-pc-draw-the-aircraft.md)). A hand's spot would arrive after only the network's delay. On the other pilot's screen, the hand of the pilot flying would move about 0.4s ahead of the yoke it holds. In the Baron 58P, whose grips sit 25.6cm apart, a 30° roll moves a grip about 7cm, which is arithmetic, not a measurement.

So the pose says only which hand holds which side of the yoke. Each PC finds the grip on its own yoke, from its own copy of the aircraft's model, and its own yoke's variables move the hand. Every core loads that model anyway, for its own pilot's clicks, so this costs nothing extra.

## Why inside the sim's frame

The figure has to stay in its seat while the aircraft flies, and only writes from inside the sim kept up:

- **Writes from outside the sim** through SimConnect, the sim's interface for outside programs, could place an object in a moving cockpit but never hold it still. In a Cessna 152 at 88 to 97 kt, an object written every frame stuttered and lagged at every lead we tried from 0 to 300ms, measured on MSFS 2024 on 2026-10-03.
- **Writes from a module inside the sim's frame** kept up. Led by one frame of the aircraft's motion and turned by its full attitude, a seated passenger borrowed from GSX held its seat in the same Cessna 152 through pitch from −13° to 15° and bank up to 32°. Our own figure then held the right seat of a Baron 58P, parked and at up to 185 kt ground speed, for 19 minutes. Both were measured on MSFS 2024 on 2026-10-03.

Those probes still worked out every joint in a program outside the sim and wrote them every 33ms, while the module placed only the figure as a whole. [Our test pilot found](../findings/what-holds-an-object-still-in-a-moving-aircraft.md#written-from-inside-the-sim) the figure looked good, except that some part of it missed a frame now and then, and nobody found which. Joints arriving from outside the frame are one candidate, though that's unverified. `Figure` does all of it inside the frame, so nothing about a figure arrives late.

We didn't choose to attach the figure through the aircraft's own files, as GSX does for its passengers. A model attached that way held still in a Fenix A320 at 218 to 244 kt, measured on MSFS 2024 on 2026-10-03. But it means changing another developer's package on the pilot's PC, which Dual Input's own features don't do.

## Why draw a pose as it arrives

`Figure` eases each part toward its newest target from the moment the pose arrives. It doesn't wait to collect poses, and doesn't line them up with the sender's clock. The stamp on a pose only puts one pilot's poses in order, and the module's own frame time drives the easing.

Holding poses back to smooth the head would delay every hand by the same amount. Drawn as it arrives, a hand lands about its reach time, 0.15s, after the switch it reached for has moved. A cockpit change doesn't wait for the hand either. Each PC applies it when it arrives, so a switch moves just before the hand gets there. Holding the change for the hand would make the sync of switches wait on the figures, and we keep features apart, so that removing one leaves the others whole. The 0.15s is the reach time our probe ran with in the iniBuilds A350 on 2026-10-04, from [settings our test pilot tuned by eye](../findings/which-hand-habits-looked-right-to-a-pilot.md#how-quickly-a-hand-should-come-and-go).

## Why write only what moved

On 2026-10-25 we decided to keep the figure's cost down from the start, rather than leave it for a later feature with many figures. That meant a model with no more detail than its look needs, and `Figure` changing and writing a joint only when it moved past what shows: 1mm, or 0.1°.

The figure's cost is drawing and animating the joints that changed, not the writes. In the A2A PA-24 on 2026-10-05, writing all of every figure's variables every frame without moving them cost nothing we could measure, up to 1,000 figures and 28,000 values a frame. Each still figure in view added 16µs to 21µs to the frame, and moving every joint added 10µs to 16µs more. Both were [measured on MSFS 2024](../findings/what-do-many-figures-cost-the-frame-rate.md), with the run up to 28,000 values in `experiments/areas/avatars/results/p28-many-figures-2026-10-05-18-35-24.txt`. So the savings come from changing less.

## How it turned out

Measured on MSFS 2024 in the Baron 58P on 2026-11-05, the first in `experiments/areas/avatars/results/p29-update-times-2026-11-05-17-45-50.ndjson`, and the second in [what each level of detail saves](../findings/how-does-the-sim-pick-a-models-level-of-detail.md#what-each-level-saves):

- **The module's update** took about 85µs at the median and 127µs to 146µs at the 99th percentile with two figures. That's over the 0.1ms a frame we had set aside, and it barely changed with what the figures did, so it's the work done every frame, not the writes.
- **Each figure in view** cost 64µs standing still and 105µs with every joint moving, at its closest level of detail. That's over what the probes' simpler figure cost.

We accepted both on 2026-11-05: two figures in the cockpit cost about 0.13ms to 0.21ms of an 18ms frame. The sim flagged parts of our module as a debug build, which may inflate these numbers, and nobody has timed the module outside the sim's developer mode.

## What it leaves open

`Figure` writes a value again only when it changes. If something reset the sim's variables, a still figure could keep the reset values. Through two flight restarts in the 58P on 2026-11-05, the second pilot's figure stayed seated and posed. Whether its values survive a reset of the sim's variables, rather than a restart, is unchecked.
