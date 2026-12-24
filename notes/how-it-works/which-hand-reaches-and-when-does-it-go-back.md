---
title: Which hand reaches, and when does it go back?
about: [figures/hands]
date: 2026-10-17
code: [src/features/avatars/core/src/hands.rs, src/features/avatars/core/src/lib.rs, src/features/avatars/core/src/seats.rs]
---

The hand on the side the pilot clicked, as a pilot's would, except that the pilot flying's figure keeps a hand on the yoke in front of its seat. After the release, the hand stays on the spot 150ms, hovers just off it for 500ms, and then goes home in 0.3s. A run of clicks keeps the hands as they are, so the yoke changes hands once for a run, not for every click.

The pilot's own core, Dual Input's main program, decides all of this for their [figure](../../parts/figures.md), the moment two hands share the yoke included, and sends each hand's target in the pilot's pose. Every PC's routine `Figure` then only eases each hand toward the target it's given ([How does each PC draw the figures?](how-does-each-pc-draw-the-figures.md)). A target is a point, a thumb on a yoke button, or a grab of the yoke's wheel, which [What a hit gives](how-does-dual-input-find-the-spot-a-pilot-clicked.md#what-a-hit-gives) describes.

## At rest

Only the pilot flying's figure holds a yoke at rest: the one in front of its seat, with its outboard hand, the left hand in the left seat and the right hand in the right seat. Its other hand rests on its thigh. Every other figure rests both hands on its thighs.

Which seat is the left one, and so which yoke and which rules apply, goes by the side of the aircraft's centerline the seat's hip is on ([the hand rules](how-does-a-profile-place-the-figures.md#the-hand-rules)). A figure holds a yoke only where this PC's copy of the aircraft's model has one on that side, so on a PC that can't read the model, no figure holds one ([What do the figures do when a PC can't read the aircraft's model?](what-do-the-figures-do-when-a-pc-cant-read-the-aircrafts-model.md)).

Only the pilot flying's figure holds one, so the crew sees who's flying, and sees control pass when the other figure takes its yoke. [Why do the hands follow a pilot's habits?](../decisions/why-do-the-hands-follow-a-pilots-habits.md) has why, and how the times below were tuned.

## Which hand a click picks

A click is measured across the aircraft from the center of the wheel of the yoke in front of the seat, or with no yoke, from the seat's hip (`hand_for` in `hands.rs`, and `left_of_center` in `lib.rs`).

| Where the figure is | A click left of center | A click right of center |
| --- | --- | --- |
| The pilot flying, in the left seat | More than 5cm left: the left hand, and the right takes the yoke at once | More than 5cm right: the right hand, and the left keeps the yoke |
| The pilot flying, in the right seat | More than 5cm left: the left hand, and the right keeps the yoke | More than 5cm right: the right hand, and the left takes the yoke at once |
| Seated, not flying | The left hand | The right hand |
| In no seat, a head at the camera | The left hand, by the side of the way it looks | The right hand |
| On foot | The left hand, by the side of the way the figure faces | The right hand |

- **Within 5cm of the wheel's center**, the pilot flying's free hand clicks, the one that isn't on the yoke.
- **The hand that doesn't click** holds the yoke for the pilot flying, taking it at once if the clicking hand was holding it, and stays on the thigh for anyone else. On foot and in no seat, no yoke rule applies.
- **A button on the seat's own yoke** is pressed by the thumb on its side of the wheel's center, and the hand holding the yoke keeps hold. If that's the holding hand's own side, its thumb presses it and the other hand stays on the thigh. A thumb that took the yoke over made the holding hand let go and then take the yoke back, which our test pilot [saw as a fault](../findings/which-hand-habits-looked-right-to-a-pilot.md#what-the-pilot-said) in the Baron 58P on 2026-10-03.
- **A press on that yoke's wheel**, and not a button, is a grab: the hand on that side takes the grip on that side.
- **On foot**, the arm reaches a spot up to 3m away, and points at one farther off, as [How does a figure move on foot?](how-does-a-figure-move-on-foot.md#how-far-the-arm-reaches) describes.

A hand leaving the yoke to click goes at once, with the other hand taking the yoke at the same moment, since the sim acts on the click at once. When the hand waited for the other to take the yoke first, it got to its switch after the switch had moved ([seen in the Baron 58P](../findings/which-hand-habits-looked-right-to-a-pilot.md#what-the-pilot-said) on 2026-10-03).

A control moved with no click, whose spot the profile gives, picks its hand by the same rule, from that spot ([How does a profile place the figures?](how-does-a-profile-place-the-figures.md#where-a-control-is)).

## How long a hand stays

| What brought it | On the spot | Then hovering | So the hands go home |
| --- | --- | --- | --- |
| A left press | While it's held, and 150ms after the release | 500ms | 650ms after the release |
| A quick right press | 150ms after the release | 500ms | 650ms after the release |
| A wheel notch | 1s, and a notch within 600ms of the last keeps it there | 500ms | 1.5s after the last notch |
| A control moved with no click | From 100ms after the change, for 150ms, and 150ms past each further change of it | 500ms | 650ms after the reach starts or after the control's last change, whichever is later |

A hand pointing hovers 1.5cm off its spot, out from the surface, or for a control moved with no click, toward the seat's eye. A thumb or a grab doesn't hover: it stays where it is for the same time.

A new press while a hand is out takes over at once, and the hands stay as they are, so through a run of clicks with one hand the yoke doesn't change hands. Our test pilot tuned these times by eye in the iniBuilds A350 on 2026-10-04, as [Why do the hands follow a pilot's habits?](../decisions/why-do-the-hands-follow-a-pilots-habits.md#how-the-times-were-tuned) tells, and the bench, Dual Input's tests on one PC with a stand-in sim, measured the hands keeping them ([the old figures' log](https://github.com/dual-input/dualinput/blob/c951b9399852500567c4f0ed37d398c568bbe72b/record/areas/avatars/log.md), 2026-11-04). [Reaches for the controls look janky](../items/reaches-for-the-controls-look-janky.md) is what's still open about how they look.

## Going home, and handing the yoke over

Going home, a hand takes 0.3s. If it's the pilot flying's outboard hand coming back to the yoke, it takes the yoke first, and the hand that stood in keeps its grip until 0.3s after the other arrives, so for that time both hold it. Someone passing a thing from one hand to the other takes it with the new hand before letting go with the old, which is where the overlap came from. If a new press during the overlap needs the hand that stood in, it leaves the yoke at once.

A hand that wasn't holding the yoke, such as the pilot flying's right hand in the left seat, or any hand of a figure that isn't flying, simply goes back to its thigh.

## As control passes

The core works out who's flying again at every sim frame, so the targets change the moment control passes. The new pilot flying's figure takes its yoke with its outboard hand, and the old one's lets go at once, a hand that stood in on the yoke included, and rests both hands on its thighs. A hand that's out for a click stays out and comes home as it would have. Every other PC sees the change with the next pose, which goes as soon as anything in it changes, at most every 33ms.

## Left out

These rules are for yokes. Sidesticks and center sticks are held differently, and no rules for them have been written.
