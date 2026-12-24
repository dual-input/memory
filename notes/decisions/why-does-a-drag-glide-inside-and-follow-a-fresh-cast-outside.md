---
title: Why does a drag glide inside and follow a fresh cast outside?
about: [figures/hands]
date: 2026-10-17
rests_on: [what-does-the-cursor-meet-during-a-drag]
code: [src/features/avatars/core/src/mouse.rs, src/features/avatars/core/src/hands.rs]
---

Because each way fails where the other holds. In the cockpit, a lever the pilot drags often isn't where Dual Input's copy of the aircraft's model has it, so a ray cast afresh at each move falls through it to the floor behind, while gliding on the plane of the spot first pressed keeps the hand on the lever. Outside, the aircraft's skin curves away from that plane by meters, while a fresh cast stays on the skin.

[Hands](../../parts/figures/hands.md) are the part of a figure that shows what its pilot does in the cockpit. While a pilot holds the left button down and moves the mouse, their figure's hand follows the cursor. To place it, the pilot's PC casts a line from the camera through the cursor into [the aircraft model](../../parts/figures/aircraft-model.md), its own copy of the aircraft's 3D model, and the hand goes where it meets it, as [How does Dual Input find the spot a pilot clicked?](../how-it-works/how-does-dual-input-find-the-spot-a-pilot-clicked.md#a-drag) describes.

We decided this with our test pilot on 2026-10-03, and kept it on 2026-10-17.

## What it does

- **A press that first meets the cockpit** glides: at each move of the cursor, the hand goes where the line through the cursor meets the flat plane of the surface the press first touched (`drag` in `src/features/avatars/core/src/mouse.rs`).
- **A press that first meets the outside,** on foot or from an outside view, follows a fresh cast at each move, onto the model posed again from the aircraft's own variables.
- **A hand on the yoke stays there.** A press that grabbed the wheel, or a thumb on a yoke button, doesn't follow the cursor at all (`drag` in `hands.rs`). The mouse shakes a little during any press, and before this, that shake took the hand off the horn (found by a review of the code on 2026-11-04, and checked since by the test `a_drag_moves_a_hand_out_to_a_spot_and_no_hand_on_the_yoke` in `hands.rs`).

## Why it glides inside

The aircraft model moves its parts only by the animation code in the aircraft's own files. Parts that the sim's own templates move, such as the 58P's throttle and prop levers, stay as the files store them, so a dragged throttle in the sim has moved away from where our copy still has it.

All of this was [measured on MSFS 2024](../findings/what-does-the-cursor-meet-during-a-drag.md), parked, on 2026-10-03, with the 58P's run in `experiments/areas/avatars/results/p23-cockpit-recast-2026-10-03-11-27-34.txt`:

- **In the A2A Comanche, with nothing posed,** the cursor kept moving with the mouse through every drag, levers included. On flat panels the plane and a fresh cast agreed within 0 to 1.5cm at the median. On the levers they split: a fresh cast was a median 8cm and 65cm from the plane on two drags of the propeller lever, and 22cm on the mixture, landing on the floor and pedals behind levers that had moved in the sim, while the plane kept the hand at the lever. Our test pilot found the gliding hand felt right.
- **In the Baron 58P, with the cockpit posed** from its own code, 102 of its 499 animations, a fresh cast kept to the glide on the posed parts, a median 0.9cm off over drags of the mixture levers and a yoke button. On the unposed throttle it was a median 11.6cm and 14.4cm off over two drags, and fell behind the glide on 36 of 55 casts.

So posing doesn't save a fresh cast inside, since the levers a pilot drags most are the ones it can't pose.

## Why it follows a fresh cast outside

In the Baron 58P, on foot, our test pilot made 19 drags across the nose, nacelles, wings, ailerons, and flaps, with one ball gliding and one following a fresh cast ([measured on MSFS 2024 on 2026-10-03](../findings/what-does-the-cursor-meet-during-a-drag.md#on-the-outside)):

- Over 797 fresh casts, the glide was a median 15.5cm from the skin, and 2.1m at the 90th percentile. Over a turbocharged nacelle, it left the skin by a median 3.9m.
- The fresh cast moved off the part first pressed onto the next panel of skin on 537 of the 797 casts. So a cast against the first part alone, which would have kept a drag on one part, missed that part on 529 casts and couldn't serve.
- Our test pilot judged the fresh cast right with "no question".

## What it was chosen over

- **One way for both.** Each fails badly where the other holds, as above.
- **A fresh cast inside, once the cockpit was posed.** That's what the run in the posed 58P asked, and the unposed throttle answered it.
- **Holding the spot first pressed, in the dragged part's own frame,** as a thumb holds a yoke button. Both a glide and a fresh cast follow the cursor, which slides along a lever's knob as the lever moves, so this might sit better on a part the model poses. Nobody has tried it.

## What it leaves open

On foot, our test pilot sometimes saw the hand inside the model, on the wing among other places. We haven't found why. The wing's flex is one of the parts the model leaves as the file stores it, so where the sim flexes the wing, the hit may lie off its skin (unverified).
