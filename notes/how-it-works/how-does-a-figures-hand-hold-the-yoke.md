---
title: How does a figure's hand hold the yoke?
about: [figures/hands]
date: 2026-11-04
code: [src/engines/aircraft-model/src/yokes.rs, src/features/avatars/routines/src/yoke.rs, src/features/avatars/core/src/figures.rs, src/features/avatars/core/src/mouse.rs]
---

By a grip that each PC finds on its own copy of the aircraft's 3D model, from points the aircraft itself marks on the yoke. Every frame, that PC moves the grip with the yoke as it draws it, so the hand stays on the horn wherever the yoke goes. A pilot's PC sends only which hand holds which side's yoke, never where the grip is. [Hands](../../parts/figures/hands.md) are the part of a figure that shows what its pilot does in the cockpit, and at rest only the pilot flying's figure holds a yoke, the one in front of its seat. [Which hand reaches, and when does it go back?](which-hand-reaches-and-when-does-it-go-back.md) says which hand holds it and when it lets go, and [Why do the hands follow a pilot's habits?](../decisions/why-do-the-hands-follow-a-pilots-habits.md) why.

## Finding the grips

When a PC builds [the aircraft model](../../parts/figures/aircraft-model.md), its own copy of the aircraft's 3D model, it looks for each yoke's grips with the yoke centered (`find` in `src/engines/aircraft-model/src/yokes.rs`):

1. **The marked points.** Some aircraft put two empty points in their cockpit model under each yoke, `HANDLING_Yoke_1_Hand_Left` and `HANDLING_Yoke_1_Hand_Right`, and `_2_` for a second yoke. The model looks for yokes 1 to 4. A yoke is the part these two points hang from, its wheel, and it's the pilot's if it sits left of the aircraft's centerline and the copilot's if right.
2. **The spot on the horn.** The marked points sit inside the horns, so a hand placed on them sinks into the yoke. So the model draws a line from the eye of the profile's seat on that side, the one nearest the point, toward the point, and the hand's center goes one hand's radius, 3.8cm, out from where that line meets the horn. With no seat on that side, it stays at the point itself. The seats come from the profile, as [How does a profile place the figures?](how-does-a-profile-place-the-figures.md) describes.
3. **Held in the yoke's own frame.** Each spot is kept relative to the last part of the yoke that moves, so it rolls and slides with the yoke. The left hand's spot is whichever of the two is farther left.

In the Baron 58P, the line from the pilot's eye meets the horn 1.7cm before each marked point, and a hand there looked right to our test pilot, where one on the point itself sat inside the yoke ([measured on MSFS 2024](../findings/how-do-aircraft-mark-and-move-their-yokes-and-sticks.md#where-the-points-sit) in the Baron 58P, parked, on 2026-10-03, and [judged by eye](../findings/which-hand-habits-looked-right-to-a-pilot.md#what-the-pilot-said)).

### A copilot's yoke with no points of its own

Where only one yoke is marked, the model looks for its copy on the other side by the same names with `_R` for `_L`, or the other way round, and copies the grips onto it. Each copied grip sits relative to the copy's last moving part as the marked grip sits relative to the original's. The Baron 58P is the case it's for: it marks only the pilot's yoke, and its copilot's repeats that yoke's parts as `YokePitch_R`, `YokeRoll_R`, and `Yoke_R`. `Yoke_R` is turned 180° from `Yoke_L`, so grips placed relative to it missed the copilot's yoke, while grips placed relative to `YokeRoll_R` sat 1.7cm behind the copilot's horn on the line from the copilot's eye, as the pilot's do ([read in the 58P's cockpit model](../findings/how-do-aircraft-mark-and-move-their-yokes-and-sticks.md#where-the-points-sit), bksq-aircraft-baronpro 0.1.1, `BaronProfessional_Pressurized_INT.gltf`, for the right-seat run on MSFS 2024 on 2026-10-03).

An aircraft that marks both yokes, such as the L-1011, gets both as marked, and no copy.

## Which aircraft mark them

[Read in the aircraft's own files](../findings/how-do-aircraft-mark-and-move-their-yokes-and-sticks.md#which-aircraft-mark-the-grips) on 2026-10-03 and 2026-10-04:

| Aircraft | What it marks |
| --- | --- |
| [Baron 58P](../../parts/aircraft/baron-58p.md), [PA-24 Comanche](../../parts/aircraft/pa-24.md), and Black Square's [Bonanza](../../parts/aircraft/bonanza.md) | The pilot's yoke, `HANDLING_Yoke_1_Hand_Left` and `_Right` |
| [L-1011 TriStar](../../parts/aircraft/l-1011.md) | Both yokes, `_1_` and `_2_`. No figure has held its second yoke yet |
| [Fenix A320](../../parts/aircraft/fenix-a320.md) | One point, `HANDLING_Yoke_1_Hand`, on the captain's sidestick only, with no `_Left` or `_Right`, so it isn't found |
| PMDG 777-300ER, A2A Aerostar 600, [A220](../../parts/aircraft/a220.md), [A350](../../parts/aircraft/a350.md) | Nothing |

## Following the yoke as each PC draws it

Each PC hands `Figure`, the routine in Dual Input's module inside the sim that draws every figure, the yokes from its own copy of the model, the left one and the right one (`slot` in `src/features/avatars/core/src/figures.rs`). For each yoke, that's its two grips, and how the yoke's moving parts follow the aircraft's own variables:

- **Up to two moving parts**, such as the 58P's pitch and roll. Each has to be moved by one animation of the aircraft's, whose code reads one variable and gives a frame in a straight line from it. The 58P's yoke plays its animations from `A:YOKE Y POSITION WITH AP` and `A:YOKE X POSITION WITH AP LINEAR`, each halved and added to 50. The Comanche's plays them from two `L:` variables of A2A's, negated, halved, and added to 50. Both fit.
- **21 frames of each part,** sampled across its animation, so `Figure` can place it without running the aircraft's code.

Every frame, `Figure` reads those variables on this PC's own aircraft, finds each part between its two nearest frames, and puts a hand that grips, or a thumb on a button, there (`last_frame` in `src/features/avatars/routines/src/yoke.rs`). On a PC that follows the pilot flying, the yoke moves as `Follow` moves it, 400ms behind the flying aircraft ([How does a following PC draw the aircraft?](how-does-a-following-pc-draw-the-aircraft.md)), and the hand moves with it. That's why the pose carries only the side. A grip sent as a point would arrive after the network's delay alone and move about 0.4s ahead of the yoke it holds, as [Why does each PC draw every figure itself?](../decisions/why-does-each-pc-draw-every-figure-itself.md) explains.

A hand coming from its thigh, or from a switch, to the yoke takes a 0.3s curve, and once there it stays exactly on its grip as the yoke moves. [How does each PC draw the figures?](how-does-each-pc-draw-the-figures.md) has the curve.

The other pilot's figure's hand stayed on the 58P's yoke through the yoke's whole travel, judged by eye ([seen on MSFS 2024 1.9.21.0 in the Baron 58P on 2026-11-05](../findings/how-do-aircraft-mark-and-move-their-yokes-and-sticks.md#what-moves-a-yoke)). That's also one of only two checks, both by eye, that a frame lines up with an animation's time as the sim's documentation says and the model takes it.

### A thumb on a button

A press on the pilot's own yoke is a grab of the wheel, or a thumb on a button. A button is any part below the wheel that moves with an animation of its own, or sits below one that does, since every button on the 58P's yokes moves on its own and every other part of the wheel moves with the wheel (`yoke_part` in `src/engines/aircraft-model/src/model.rs`). The thumb's spot is kept in the frame of the yoke's last moving part, as a grip is, so it moves with the yoke too (`aim` in `src/features/avatars/core/src/mouse.rs`). In the 58P, a click on the autopilot disconnect brought a thumb (seen on MSFS 2024 on 2026-11-05, with no raw result kept). A press on the other seat's yoke is a click like any other.

## A yoke the model can't play

A yoke with more than two moving parts, a part that two animations move, or one whose code gives a frame that changes with two variables, or with none, or not in a straight line, keeps its grips but none of its motion. The hand then holds where the centered yoke puts it, and stays there as the yoke moves. So does a hand on a yoke whose variable this PC's sim doesn't know, since `Figure` reads it as 0, which centers the yokes we know. Either way, once the yoke moves off center, the hand floats where the horn would be with the yoke centered.

## No grips

On an aircraft with no marked points, such as a sidestick airliner, the model finds no yoke, and on that PC:

- No figure's hand holds a yoke. The pilot flying's figure rests both hands on its thighs, like everyone else's.
- A click picks its hand by which side of the seat's hip it's on, rather than by the wheel.
- A press on the yoke brings no grab and no thumb. The hand reaches for the spot on the yoke like any other control.

A profile has no field for a grip, so an author can't add one. Our first plan had the profile's author pick one by hand where an aircraft marks none, and nothing has been built for it. A PC that can't read the aircraft's model at all draws every grip at rest too: [What do the figures do when a PC can't read the aircraft's model?](what-do-the-figures-do-when-a-pc-cant-read-the-aircrafts-model.md)

Each PC decides this for itself, from its own copy. If the pilot flying's PC finds a yoke and another doesn't, the pose says "grip", and the other PC draws that hand at rest.

## Where to check

- `find`, `spot`, and `stages` in `src/engines/aircraft-model/src/yokes.rs`, with the test `the_yokes_hold_their_grips_on_the_horn_and_play_from_one_variable_each` in `tests.rs` beside it.
- `yoke` in `src/features/avatars/core/src/figures.rs`, which puts each yoke in `Figure`'s slot.
- `last_frame` in `src/features/avatars/routines/src/yoke.rs`, and `targets` in `lib.rs` beside it, which puts a grip or a thumb on it.
- `SAMPLES` and `MOST_STAGES` in `yokes.rs` have to match what the slot holds, in the message crate's avatars slots.
