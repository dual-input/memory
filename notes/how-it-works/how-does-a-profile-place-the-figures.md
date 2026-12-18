---
title: How does a profile place the figures?
about: [profiles, figures]
date: 2026-12-05
code: [src/engines/profile-engine/src/features/avatars.rs, tools/profile-author/src/seats.rs, tools/profile-author/src/locations.rs, src/features/avatars/core/src/seats.rs, src/features/avatars/core/src/hands.rs]
---

With its `seats`, which say where each pilot's figure sits, and with a `location` on some entries, which says where a control is for the figure's hand to reach. [Figures](../../parts/figures.md) are the simple people that show the other pilots in the cockpit. They're switched off unless a pilot turns them on, since they don't look right yet. This note covers what a profile tells them. How a figure sits and reaches is under the figures part.

## A seat

```yaml
seats:
  pilot:
    name: Pilot
    hip: [0.31, 0.12, 1.40]
    knees: [-0.044, 0.218]
    feet: [-0.198, 0.51]
    eye: [0.643, -0.054]
  copilot:
    name: Copilot
    hip: [-0.31, 0.12, 1.40]
    knees: [-0.044, 0.218]
    feet: [-0.198, 0.51]
    eye: [0.643, -0.054]
    take_radius: 0.25
```

The numbers are made up. A seat's key, as `pilot`, is its ID, which each pilot's pose carries to the other PCs to say where they sit. Its fields (`SEAT` in `avatars.rs`):

| Field | Required | What it says |
| --- | --- | --- |
| `name` | Yes | The seat's name, which a pilot reads |
| `hip` | Yes | Where the figure's hip sits, `[x, y, z]` in the aircraft's frame |
| `knees`, `feet`, `eye` | Yes | Each `[up, forward]` from the hip, in the seat's own frame |
| `facing` | No | Which way the seat faces, in degrees from the nose, positive to the right, 0 unless given |
| `take_radius` | No | How near its eye the camera has to come to take the seat, in meters above 0, 0.4 unless given |
| `variants` | No | The variants the seat applies to, as an entry's list does |

`seats` is the last block of a profile, and only a profile has one: a module can't, since a module is shared between aircraft.

### The two frames

- **The aircraft's frame**, which `hip` and every `location` use, is meters from the aircraft's reference point, with x to the left, y up, and z forward. It's the frame SimConnect reports the camera in, so a point read from the camera needs no turning.
- **The seat's own frame**, which `knees`, `feet`, and `eye` use, is meters up from the hip and forward from it along the seat's `facing`. Legs and eyes don't go sideways from the hip, so two numbers say each. Measured from the hip, they stay right as the hip is tuned, and for a seat that faces sideways too.

A variant with a different cabin gets seats of its own, under keys of their own, each with `variants`.

## The hand rules

A seat's hand rules say which hand holds the yoke and which reaches for what, since a pilot in the right seat flies with their right hand on the yoke. The profile has no field for them. The side of the centerline a seat's hip is on decides: a hip with x above 0 is left of the centerline, the pilot's side, and picks the left seat's rules and the yoke in front of it (`Place::left` in `src/features/avatars/core/src/seats.rs`). Any other hip gets the right seat's.

## Taking and leaving a seat

What the profile gives is each seat's eye and its `take_radius`. While a pilot's camera is inside the aircraft:

- **Taking.** The camera takes the seat whose eye is nearest, of those whose `take_radius` holds it and that no other pilot holds. Where two radii overlap, the border is halfway between the eyes, so no check limits how large a radius is.
- **Keeping.** A seat has no radius for leaving. A pilot keeps their seat until they take another, go on foot, or move their camera more than 0.8m behind its hip along its facing, a constant.
- **Two pilots in one seat.** When both took it at about the same moment, the pilot flying keeps it, or else the pilot with the lower ID, and the other gives it up.

With a profile that has no seats, pilots inside the aircraft show as floating heads. On a PC that can't read the aircraft's 3D model, the camera counts as inside while it's within a box around every seat's eye, grown by 1m. With no seats at all, every camera counts as inside.

## Placing seats

`seats`, a command of `tools/profile-author`, makes the first numbers and writes them into the profile as the author tunes them in the sim. If the profile already has seats for the loaded variant, it starts from those. Otherwise it puts a seat at each seat object the sim lists, then at each `PILOT_` node in the cockpit's model that no seat object sits on. A seat from a `PILOT_` node is `pilot` left of the centerline and `copilot` right of it, by the same rule as the hand rules. It draws a figure in each seat while the author moves its parts, and Page Down puts the selected seat's hip where the cursor points. [Seats](../../parts/sim/seats.md) is about the seat objects, and [the seat tool](../projects/seat-tool.md) is the project to bring this to profile authors.

## Where a control is

```yaml
state:
  mixture_1:
    name: Left mixture
    read: L('BKSQ_MixtureLeverPosition_1')
    write: L('BKSQ_MixtureLeverPosition_1')
    location: [0.21, 0.55, 1.92]              # made-up numbers
    deadband: 0.05
```

`location` is `[x, y, z]` in the aircraft's frame. When this pilot changes a located entry and the change goes out to the crew, their figure's hand reaches for that point after 100ms, unless a hand is already out for a click, or another entry changes in that time (`located` in `src/features/avatars/core/src/hands.rs`). That shows a change no click made, as from a home cockpit's switch or a key binding. A click brings the hand to where it clicked whatever the profile says, since that's where the pilot's hand went.

- **Per variant.** Where a variant's cockpit has the control somewhere else, `location` is a map from variant ID to a point. The aircraft takes the point of the most specific variant it carries that the map gives one, and one that carries none of them gets no location. [Which variants does an aircraft carry?](which-variants-does-an-aircraft-carry.md) has the rule, and the `location-tie` error for two patterns that could both give the point.
- **`deadband`**, on a state entry, is the smallest change of the entry's number, in its own units, that brings the hand again. It's for an axis, such as a lever, which would otherwise bring the hand at every reading. Measured from the number when the hand last reached, a change below it doesn't. It's 0 or above, and does nothing without a `location`.

### Which entries get one

A state entry and an event entry can each have a `location`, and only a state entry a `deadband`. Only a profile can give one: a module's entries can't, since a GNS 430 sits somewhere else in every cockpit, so an imported entry's control brings the hand only by a click.

An author gives a `location` only to an entry whose control a pilot moves with hardware or a key, and that the aircraft never moves by itself. Dual Input can't tell a pilot's change from the aircraft's own, so an entry the aircraft moves, such as a lamp or a gauge, would bring the hand for nothing.

`locations`, the other command of `tools/profile-author`, walks the entries one at a time with the loaded variant. The author points at each control and marks it with Page Down, or skips it with Page Up, and the tool writes the point. A mark is a key rather than a click, so walking every entry leaves the cockpit as it was, with no guard flipped open or starter engaged.

## History

- 2026-12-05: Until 2026-12-04, an aircraft loaded only one variant, a preset's over its folder's, and took that variant's seats and its point in a `location` map. From 2026-12-04, a preset's variant also brought its folder's, and took its folder variant's point where it had none of its own.
- 2026-12-04: A seat's or an entry's list of variants was the field `only`.
