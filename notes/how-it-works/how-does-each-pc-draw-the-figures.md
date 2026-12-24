---
title: How does each PC draw the figures?
about: [figures]
date: 2026-12-06
code: [src/features/avatars/core/src/crew.rs, src/features/avatars/core/src/figures.rs, src/features/avatars/routines/src, src/engines/messages/src/avatars.rs, src/engines/messages/src/avatars/slots.rs]
---

Each PC creates an object in the sim for every pilot's figure, including its own pilot's, and freezes it so the sim never moves it. Then, every frame, a routine called `Figure` moves each figure's parts toward the newest pose its pilot's PC sent, and writes where the figure stands in the aircraft. [Figures](../../parts/figures.md) are the simple people that show each pilot to the rest of the crew. `Figure` runs in Dual Input's module inside the sim. The core, Dual Input's main program on each PC, does the rest.

Every PC draws every figure itself, from poses, rather than one PC drawing and the others copying. [Why does each PC draw every figure itself?](../decisions/why-does-each-pc-draw-every-figure-itself.md) has the reasons.

## The pose

A pilot's own core works out their pose: which seat they're in and where they look, from their camera, and where each hand goes, from their mouse ([hands](../../parts/figures/hands.md)). It sends that pose to the crew whenever it changes, at most every 33ms and at least every second. So a link that comes back up has the whole figure within a second. It sends poses only while this pilot is in the flight, meaning their sim is at Ready to fly or flying, in the session's aircraft.

A pose holds:

- **The body**, one of three:
  - seated, with the seat's key from the profile, the eye, and which way it looks;
  - a head, inside the aircraft in no seat;
  - on foot, as the pilot's place on the earth, their heading, and whether they crouch ([how a figure moves on foot](how-does-a-figure-move-on-foot.md)).
- **Each hand:** at rest, gripping the yoke on one side, a thumb on a button of that yoke, or a point where the hand's center goes.

Everything in the aircraft is a point in the aircraft's own frame, in meters from its reference point. [How does a profile place the figures?](how-does-a-profile-place-the-figures.md) explains that frame and the seats. A PC that receives a pose keeps it only if it's newer than the last pose it has from that pilot, by the stamp the sender put on it. It ignores poses that come from itself or from someone who isn't a member.

## Creating and freezing each figure

The core creates a figure for each member whose pose has arrived, and one for its own pilot once that pilot has a pose of their own. It creates each one as an AI object of our figure, `DUALINPUT_FIGURE_PILOT`, at the aircraft's position once it has read that position. As soon as the object exists, the core sends the sim's three [freeze](../../parts/sim/freezing.md) events, `K:FREEZE_LATITUDE_LONGITUDE_SET`, `K:FREEZE_ALTITUDE_SET`, and `K:FREEZE_ATTITUDE_SET`, each with 1, to that object's ID. After that, only `Figure`'s writes move it.

- If the sim refuses to create the object, it's missing our figure. The core logs it and tries no more creates until the profile loads again, since every one would fail the same way.
- If the core's connection to the sim drops, the figures go with it, and the core creates them again on the next connection.
- If a member leaves while their figure is being created, the core removes the object when it arrives.

## What `Figure` is fed

The core gives `Figure` one slot, a block of memory shared with the sim that the routine reads directly. The slot holds:

- **Both yokes**, as this PC's own copy of the aircraft's model has them: where each hand grips, and up to two of the yoke's animations, each with the aircraft variable it follows and 21 frames sampled across it. A PC that couldn't read the model feeds no yokes.
- **Each figure:** its object, whether it's this pilot's own, its seat's hip, knees, feet, and facing, its color, which of its parts show, whether it slumps, and its pose.

The slot has to fit a client data area's 8,192 bytes, header included, and the build fails if it doesn't. That leaves room for eight figures, a crew of eight. The core puts its own pilot's figure first, so in a crew of nine it's one of the others that doesn't show.

The core feeds the slot again whenever something about a figure changes, but at most once for each thing the core handles. That includes a pose arriving, this pilot's own pose going out, control passing, someone entering or leaving the flight, a link going up or down, a switch changing, a member's color changing, the model finishing loading, and this pilot's camera entering or leaving a seat that's taken. So for each pilot it's about 30 times a second at most. It feeds the slot even when no figures are left, so that `Figure` stops writing objects that are gone.

## What `Figure` does each frame

1. **It finds where the aircraft is.** On a [following PC](how-does-a-following-pc-draw-the-aircraft.md), `Follow` says where it puts the aircraft this frame, and the figures sit on that pose as it is. Otherwise, `Figure` reads the aircraft's position and attitude and leads them by one frame of the change since the last frame, because what a routine writes shows a frame after what it reads. In the probes of 2026-10-03, a lead of one frame held a seated figure in its seat. That was measured on MSFS 2024, in a flying Cessna 152 and then in a Black Square Baron 58P at up to 185 kt ground speed ([what holds an object still](../findings/what-holds-an-object-still-in-a-moving-aircraft.md)). It holds only while every frame takes the same time, as with the sim locked to 30 frames a second, which those probes most likely were. With the frame rate free, what's placed this way [shakes by centimeters](../items/the-figures-shake-in-flight.md).
2. **It places each yoke** where this PC draws it: it reads the yoke's variables on this PC's own aircraft and puts the grips there. A hand on the yoke stays on its horn even though a following PC draws the aircraft 400ms behind the flying one.
3. **For each figure, it moves every part a step toward its target.** A hand reaching out goes on a spring that covers 95% of the way in 0.15s without overshooting. A hand going back to rest or to the yoke follows a curve that sags 6cm toward its shoulder and lands in 0.3s. The head, the look, and the facing each close part of the remaining gap every frame, most of it within about a third of a second. The hands' times are the ones our probe ran with in the iniBuilds A350 on 2026-10-04, from settings our test pilot tuned by eye, though nothing records a verdict on the last of them, the way back's 0.3s and 6cm ([which hand habits looked right](../findings/which-hand-habits-looked-right-to-a-pilot.md#how-quickly-a-hand-should-come-and-go)), and [our curve isn't quite the probe's](../items/a-hands-way-home-isnt-the-one-our-pilot-tuned.md). The head's ease is the one our probe used in the Baron 58P on 2026-10-03. A part that gets within half a millimeter of its target, and has nearly stopped, snaps onto it, so it stops changing.
4. **It works out the 27 joints** from where the head looks and where the hands and feet go. Seated, the hips sit on the seat's hip and the legs run to the seat's knees and feet. A head-only figure stands at the camera, facing the way it looks. A figure on foot stands at its pilot's place. [What does a figure look like?](what-does-a-figure-look-like.md) describes the result.
5. **It places the figure in the world.** The figure's hips go from the aircraft's frame into latitude, longitude, and altitude through the aircraft's pose, using the WGS 84 earth's radii at the aircraft's latitude. The figure takes the aircraft's attitude, turned by the way it faces. A figure on foot stands upright instead.
6. **It writes what changed** (below).

The time between frames is capped at 0.1s in all of this, so a stall doesn't throw a hand across the cockpit.

## What it writes, and when

Each figure has 29 variables of its own: its 27 joints, its color, and which parts show. They're `Z:` variables, which [belong to one object](../findings/what-is-a-z-variable.md), so every figure has its own copy. The model reads them to pose itself. The figure's position and attitude are the six `A:PLANE` variables of its object. Our module writes the first through the Vars API's `fsVarsZVarSet` and the second through `fsVarsAVarSet`, on the figure's object ID. The writes reach the sim after every routine has run that frame.

`Figure` writes a value only when it has moved past what anyone would see:

| What | Written when it moved by |
| --- | --- |
| A joint | 1mm, or 0.1° |
| The figure's place | 1mm, or 0.05° |
| Its color, and which parts show | Any change |

So a figure that holds still writes its joints and place once and then nothing until it moves. A hand reaching out writes only its arm. `Figure` sends nothing back to the core.

## Which figures show

Four switches on the Figures tab of Dual Input's app decide which figures show:

| Switch | Setting | Covers |
| --- | --- | --- |
| Your figure inside the aircraft | `avatars.mine-inside` | This pilot's own figure, seated or as a head |
| Your figure on a walkaround | `avatars.mine-walkaround` | This pilot's own figure on foot |
| The crew's figures inside the aircraft | `avatars.crew-inside` | Every other figure, seated or as a head |
| The crew's figures on a walkaround | `avatars.crew-walkaround` | Every other figure on foot |

All four start off for now, since the figures don't look right yet. [Turn the figures back on](../items/turn-the-figures-back-on.md) is the item to change that. A switch that's off hides its figures, and the objects stay in the sim.

A figure also hides while this pilot's camera sits in that figure's seat. A notification then says "This seat is taken". A figure that's just a head, in no seat, shows only its head and its hands.

## A pilot's own figure

Every PC draws its own pilot's figure too, so they can see where the crew sees them, for instance in an outside view. Its head sits at their camera, so it hides its head. It's meant to fade its hands, but nothing has shown that the sim can fade the figure, so they're hidden instead. Its body and arms show. As a head-only figure, it shows nothing at all. On foot it stands on the pilot's own avatar ([how a figure moves on foot](how-does-a-figure-move-on-foot.md)). It never slumps, and it turns gray while this PC can reach no one ([what a figure shows when its pilot can't be reached](what-does-a-figure-show-when-its-pilot-cant-be-reached.md)).

## When figures go

- **A member leaves the session:** the core removes their figure's object. A member who only leaves the flight keeps their figure, slumped.
- **The profile unloads:** avatars, the part of the core that does all this, forgets everything. Avatars has its own connection to the sim for each load, and closing that connection removes every object it created, so it makes no calls to the sim for this. We saw that on MSFS 2024 in the Baron 58P on 2026-11-05: ending `tools/profile-author`, which creates figures the same way, removed every figure it had made ([the old figures' log](https://github.com/dual-input/dualinput/blob/c951b9399852500567c4f0ed37d398c568bbe72b/record/areas/avatars/log.md)).

## Names shared with the sim

Every name Dual Input shares with the sim starts `DUALINPUT_`:

- **`DUALINPUT_FIGURE_PILOT`**, the figure's SimObject, a `StaticObject` in our package, `dualinput`. Its model is in `src/features/avatars/figure/`.
- **`Z:DUALINPUT_FIGURE_` and a channel**, such as `Z:DUALINPUT_FIGURE_HEAD_YAW`, `Z:DUALINPUT_FIGURE_ARM_L_LEN`, `Z:DUALINPUT_FIGURE_COLOR`, and `Z:DUALINPUT_FIGURE_SHOWS`. `CHANNELS` in `src/features/avatars/routines/src/solve.rs` lists the 27 joints. Since they're `Z:` variables, they don't add to the sim's table of `L:` names: it held 6,517 names before and after 1,000 figures were spawned, measured on MSFS 2024 in the A2A PA-24 on 2026-10-05 ([the old figures' log](https://github.com/dual-input/dualinput/blob/c951b9399852500567c4f0ed37d398c568bbe72b/record/areas/avatars/log.md)).
- **`DUALINPUT_FIGURE_INVISIBLE`**, both the part and the model of the outfit a pilot can pick in the sim to hide the sim's own avatar ([How does a pilot hide the sim's own avatar?](how-does-a-pilot-hide-the-sims-own-avatar.md)).
- **`DUALINPUT_ROUTINE_FIGURE`**, the slot `Figure` is fed through.

## Where to check

- `feed` in `src/features/avatars/core/src/crew.rs` builds each figure's entry, and `slot` in `figures.rs` lays out the slot.
- `Figure` in `src/features/avatars/routines/src/lib.rs`, with its tests in `tests.rs`, among them `a_still_figure_writes_its_joints_and_place_once_then_nothing` and `a_figure_in_a_moving_aircraft_moves_with_it_led_by_a_frame`.
- `ease.rs` beside it for the hands and head, and `earth.rs` for placing a figure in the world.

## History

- 2026-12-06: A figure on foot stood in the aircraft's frame, so on another PC it slid along with a moving aircraft.
- 2026-11-11: On a following PC, `Figure` read the aircraft and led it by a frame, as on the flying PC, so a figure slid along the aircraft as frame times changed.
- 2026-11-05: This pilot's own figure on foot followed the place the core fed it, on the same spring as the crew's.
- 2026-11-04: The pose carried the pilot's color. Since then, each PC takes every member's color from their entry in the session, as Dual Input's app does for their head.
