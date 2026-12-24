---
title: Why does a hand go where the pilot clicks?
about: [figures/hands]
date: 2026-10-03
rests_on: [how-closely-does-a-click-ray-find-the-control]
code: [src/features/avatars/core/src/mouse.rs]
---

Because the spot a pilot clicked is the one thing every aircraft gives us the same way. A line from their camera through the cursor meets the aircraft's own 3D model there, whatever the aircraft calls the control and however its code works. Working out the control from what the click changed, an input event or a variable, needs the aircraft's names to lead back to a place in its model, and on the first aircraft we tried, they didn't.

So at each press, the pilot's core casts that line into its own copy of the model, and their [figure](../../parts/figures.md)'s hand goes to the point it meets. Nothing names the control: no input event, no variable, and no part of the aircraft's behavior files. [How does Dual Input find the spot a pilot clicked?](../how-it-works/how-does-dual-input-find-the-spot-a-pilot-clicked.md) describes how, and [Why does a pilot's own core work out their figure?](why-does-a-pilots-own-core-work-out-their-figure.md) why it happens on the clicking pilot's PC. We decided this on 2026-10-03, with our test pilot, and confirmed it on 2026-10-17.

## What we chose it over

**The input event that changed.** An input event is the sim's name for a control a pilot works in the cockpit. The aircraft's behavior files tie each one to a part of the model, so the event a click fired could have named the part to reach for. In the A2A Comanche, none of the 318 input events the sim listed matched a name in those files, and the hand never moved. The files name an event by its part's ID, such as `SWITCH_avionics_master`, and the sim lists it with a suffix, such as `SWITCH_AVIONICS_MASTER_TOGGLE` ([measured on 2026-10-03](../findings/how-closely-does-a-click-ray-find-the-control.md#the-controls-name-didnt-work)). Every developer names things their own way, and an aircraft whose controls run on code of its own may not use input events at all (unverified).

**The variable that changed.** A variable says what changed, not where the control is, so it would need the same link from a name to a part of the model, and the same developers' names. It also changes when the aircraft changes it itself: the Baron 58P takes its chocks away once it moves (measured on 2026-10-03, [What does the 58P do by itself while it's frozen and moved?](../findings/what-does-the-58p-do-by-itself-while-its-frozen-and-moved.md)), and its autopilot's disconnect clears the flight director and six modes at once (read in its files). A hand that followed variables would reach for those unasked.

**The geometry** needs none of it. Clicks on known spots in the Comanche landed within 2mm of them ([measured on 2026-10-03](../findings/how-closely-does-a-click-ray-find-the-control.md#in-the-cockpit)), and a click meets whatever is there: a switch with no input event, a button on the yoke, or the aircraft's skin on a walkaround.

## What it costs

- **The model has to be readable on the pilot's PC.** The Community aircraft packages we looked in keep their models as plain files we can read. The research of 2026-10-17 found that the 58P's models need no decompression but store their geometry in the sim's own layouts, which no existing Rust library reads, so we read them with code of our own (`experiments/areas/avatars/results/2026-10-17-aircraft-model-research.txt`). Encrypted Marketplace aircraft, and cockpits attached from another model, can't be read, and a click there brings no hand: [What do the figures do when a PC can't read the aircraft's model?](../how-it-works/what-do-the-figures-do-when-a-pc-cant-read-the-aircrafts-model.md).
- **The model has to stand as the sim draws it,** or the line meets the wrong part. In the Comanche, the yokes as the file stores them blocked the line to switches behind them, and the throttle quadrant, stored at one end of its travel, let it through to the dash ([measured on 2026-10-03](../findings/how-closely-does-a-click-ray-find-the-control.md#where-it-goes-wrong)). So Dual Input moves its copy's parts by the aircraft's own code before each cast, and parts the sim's own templates move still stay where the files store them.
- **A change with no click has no spot.** For a switch on a home cockpit or a key, the aircraft's profile gives the control's place, its `location` ([How does a profile place the figures?](../how-it-works/how-does-a-profile-place-the-figures.md#where-a-control-is)).
