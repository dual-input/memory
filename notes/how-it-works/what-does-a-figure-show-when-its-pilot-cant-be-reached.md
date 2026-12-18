---
title: What does a figure show when its pilot can't be reached?
about: [figures]
date: 2026-10-17
code: [src/features/avatars/core/src/crew.rs, src/features/avatars/core/src/figures.rs, src/features/avatars/routines/src/lib.rs]
---

It slumps and turns gray when the trouble is on that pilot's side. That covers a pilot who has left the flight, and a lost link while this PC still reaches the internet. When it's this PC that's cut off, every other figure stays in its own colors with its hands at rest, and this pilot's own figure turns gray instead. [Figures](../../parts/figures.md) are the simple people that show each pilot to the rest of the crew.

Each PC works this out for itself, every time something changes, from its own view of the session and its links ([how each PC draws the figures](how-does-each-pc-draw-the-figures.md)). The figure keeps its last pose throughout. Only its color, its head, and its hands change.

| What this PC sees | Another pilot's figure | This pilot's own figure |
| --- | --- | --- |
| That pilot is out of the flight | Slumps and turns gray at once, whether their link is up or not | |
| The link to that pilot is lost, and this PC reaches the internet | Slumps and turns gray | |
| A link is lost, and this PC doesn't reach the internet | Stays in its colors, with its hands easing back to rest; the pilot flying's still holds its yoke | Turns gray, without slumping |
| A link is lost, before this PC's first check of the internet answers | Holds its last pose | |

## Out of the flight

A pilot is in the flight while their sim is at Ready to fly or flying, in the session's aircraft. Every PC works that out the same way from what each member reports. A pilot who goes back to the sim's menus or loads another aircraft is out. So is one whose sim closes or crashes while their link stays up, since their core still reports it. A pilot's core also stops sending their pose while they're out of the flight, so their figure would stay where it last was anyway. Slumping and turning gray tell the crew why.

## A lost link

Whether this PC reaches the internet comes from the network's own regular check. That answer decides whose side the trouble is likely on:

- **This PC reaches the internet**, so it's likely the other pilot who dropped. Their figure slumps and turns gray.
- **This PC doesn't reach it**, so it's likely this PC that's cut off. The others' figures aren't to blame, so they keep their colors. Their hands ease back to rest, since this PC no longer knows what those pilots are doing. The figure of the pilot flying keeps hold of its yoke, as a figure at rest does, as long as this PC could read the aircraft's model and so knows where that yoke is. This pilot's own figure turns gray, while at least one link is lost.
- **Before the first check answers**, nothing changes, and each figure holds its last pose.

When the link comes back, the figure takes its colors again at once, and the next pose, which comes at least every second, brings the whole figure up to date.

A member who leaves the session altogether doesn't slump: their figure goes.

## A slumped figure

- **Its head drops** 8cm forward and 8cm down, and tips 35° down, looking straight ahead.
- **Both hands go back to rest** on its thighs, or at its sides on foot. A hand on the yoke lets go, and a hand reaching for a control comes back.
- **It turns gray**, the color after the eight a pilot can pick.
- **The rest of it stays where its last pose put it**, in its seat or where it stood.

Gray, the head's drop, and its tilt are `GRAY` in `src/engines/messages/src/avatars.rs` and `slump` in `src/features/avatars/figure/figure.json`.

## Where to check

- `feed` in `src/features/avatars/core/src/crew.rs` picks each figure's look, and `Look` in `figures.rs` names the four.
- `head_target` and `targets` in `src/features/avatars/routines/src/lib.rs` drop the head and rest the hands of a slumped figure.
- The bench's cases, in `tools/bench/scenarios/avatars.ts`, include a lost link either way, and the sim of the pilot flying crashing with the link up: their figure slumps, turns gray, and lets go of its yoke at once.
