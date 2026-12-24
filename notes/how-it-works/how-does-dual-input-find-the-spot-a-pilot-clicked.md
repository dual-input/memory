---
title: How does Dual Input find the spot a pilot clicked?
about: [figures/hands]
date: 2026-11-17
code: [src/features/avatars/core/src/mouse.rs, src/features/avatars/core/src/ray.rs, src/engines/aircraft-model/src/frame.rs, src/features/avatars/core/src/sim.rs]
---

It draws a line from the pilot's camera through the cursor into its own copy of the aircraft's 3D model, and takes the first surface the line meets. That's where the hand of the pilot's [figure](../../parts/figures.md) goes. The pilot's own core, Dual Input's main program, does this on their PC for each press, and sends only the result to the crew, as part of the pilot's pose ([What does a pilot's PC send for their figure?](what-does-a-pilots-pc-send-for-their-figure.md)). No other PC casts anything. [Why does a hand go where the pilot clicks?](../decisions/why-does-a-hand-go-where-the-pilot-clicks.md) says why we find the spot this way, and not from what the click changed.

## The mouse

The core helper, a program of the core's own that does Dual Input's Windows input, reads the mouse through Windows' Raw Input in a mode that only listens, so it takes nothing from the sim. The core turns it on when an aircraft's profile loads and off when the profile unloads. The helper hands the core each press and release of the left and right buttons, each notch of the wheel, and while the left button is held, a move at most every 16ms. Each one comes with the cursor's place in the sim's main window, from −1 to 1 across and up, and the window's size in pixels, which gives the view's shape.

Which presses the helper hands over, and which of them bring a hand, is in [Which presses bring a figure's hand?](which-presses-bring-a-figures-hand.md).

## The ray

The ray starts at the camera. The routine `Camera`, in Dual Input's module inside the sim, reads it every frame in two frames of reference: the aircraft's, and the world's ([the sim's camera](../../parts/sim/camera.md)). The core takes the newest reading in the frame the pilot's place calls for (`on_sim` in `src/features/avatars/core/src/sim.rs`):

- **In the aircraft**, the camera in the aircraft's frame: meters from the aircraft's reference point, with x to the left, y up, and z forward. The model's points are in that frame too, so the ray needs nothing more.
- **On foot**, the camera in the world's frame, its latitude, longitude, and altitude, turned into the aircraft's frame through the aircraft's own position, heading, pitch, and bank, by the earth's WGS 84 radii at the aircraft's latitude (`on_foot` in `src/engines/aircraft-model/src/frame.rs`). The core reads the aircraft's position again while the pilot is on foot. It forgets the old one when they get out, so a click right after waits for a fresh one.

[Why does the ray start from the camera in the aircraft's frame?](../decisions/why-does-the-ray-start-from-the-camera-in-the-aircrafts-frame.md) explains the two choices.

From the camera, the ray runs through the cursor's place in the view. The camera's field of view is the view's height, and its width follows the window's shape. The screen's right is the aircraft's −x, a turn of the camera to the right is a positive yaw, and a look down a positive pitch, with no offset in either (`cockpit` in `frame.rs`). Nothing in this is calibrated, by a pilot or by us: in the A2A Comanche, parked, 18 clicks on known spots landed within 2mm of them, at two zooms and two window shapes ([measured on 2026-10-03](../findings/how-closely-does-a-click-ray-find-the-control.md#in-the-cockpit)).

A left press and a wheel notch cast from the camera and cursor as they are at that moment. A right press casts at its release, from the camera and cursor as they were at its press, since a right press that moves would have turned the view.

## What it's cast into

Dual Input's copy of the model comes from the aircraft's own files, read when its profile loads ([the aircraft model](../../parts/figures/aircraft-model.md)). Before each cast:

- **The model is posed.** It moves its parts and hides the ones the sim hides, by running the aircraft's own animation and visibility code on the newest values of the variables that code reads, which the core watches as they change. It runs only the code whose variables changed since the last cast. A part the sim's own templates move, such as the Baron 58P's throttle and gear, stays where the files store it.
- **The ray goes into the inside or the outside.** It goes into the interior model, the cockpit and cabin, while the camera is inside the aircraft, within the box around the interior model. Otherwise, on foot or in an outside view such as a chase view, it goes into the exterior model. [Where does a pilot's figure sit or stand?](where-does-a-pilots-figure-sit-or-stand.md#inside-the-aircraft-or-outside-it) has how inside is told.

The ray meets the nearest surface within 20m, past hidden parts and invisible materials, such as the invisible shells the Comanche wraps its panel and cabin in. 20m is well beyond the 11.3m a pilot on foot clicked the outside from ([measured in the Baron 58P on 2026-10-03](../findings/how-closely-does-a-click-ray-find-the-control.md#on-the-outside)). A ray that meets nothing brings no hand. Neither does a click on a PC that can't read the model, as [What do the figures do when a PC can't read the aircraft's model?](what-do-the-figures-do-when-a-pc-cant-read-the-aircrafts-model.md) describes.

The hit needs no correction: the cockpit model's own space lined up with the aircraft's frame within 8mm in the Comanche ([measured on 2026-10-03](../findings/how-closely-does-a-click-ray-find-the-control.md#why-the-hit-needs-no-correction)).

## What a hit gives

A hit is a point, the surface's direction there, turned to face the camera, and the part of the model it met. From it, the core makes the hand's target (`aim` in `mouse.rs`):

- **A thumb on a button of the seat's own yoke.** The pilot is seated, the ray met the inside, and it met a part below the yoke in front of the pilot's seat that an animation moves, or that sits below one. Every button on the 58P's yokes moves with an animation of its own, and every other part of the wheel moves with the wheel. The target is the point in the frame of the yoke's last moving part, so the thumb stays on the button as the yoke moves. In the 58P, a click on the autopilot disconnect brought a thumb (seen in the sim on 2026-11-05, with no raw result kept).
- **A grab of that yoke's wheel**, for a press on any other part of it. The target names only the yoke's side, and each PC places the grip where its own yoke is.
- **A point, anywhere else**, the other seat's yoke included: the hand's center one hand's radius, 3.8cm, out from the surface, so the hand rests on it rather than in it.

Which hand takes the target is in [Which hand reaches, and when does it go back?](which-hand-reaches-and-when-does-it-go-back.md).

## A drag

While a left press is held, each move of the cursor finds a new spot for a hand that's out to a point (`drag` in `mouse.rs`). A hand on a yoke or a thumb on a button stays, so the mouse's tremor during a press doesn't take it off.

- **Inside**, the new spot is where the ray meets the flat plane of the surface the press first met, so the hand glides. A fresh cast falls through a lever the model holds where its file stores it: on the 58P's throttle, which the sim's templates move, it landed a median 11.6cm and 14.4cm from the glide in two drags ([measured on 2026-10-03](../findings/what-does-the-cursor-meet-during-a-drag.md#in-a-cockpit-posed-to-match-the-sim)).
- **Outside**, the ray is cast afresh at each move, since the aircraft's skin curves. Over 19 drags across the 58P's nose, nacelles, and wings, the plane of the first spot sat a median 15.5cm off the skin, and 2.1m at the 90th percentile, and our test pilot judged the fresh cast right ([measured on 2026-10-03](../findings/what-does-the-cursor-meet-during-a-drag.md#on-the-outside)).

## On a PC that follows

On a PC whose aircraft follows the pilot flying's, the camera still reads at the pilot's eye, so their click lands on the switch. Following a stand-in aircraft in the 58P, a click's hand landed 1.3cm from where the same click had put it at the stand at 85 m/s, and 3.3cm at 130 m/s (measured on 2026-11-17, `experiments/areas/avatars/results/2026-11-17-stage-16b-session-first-run.txt`).

## Where it goes wrong

- **Parts the sim's templates move.** A click on the outside near the 58P's nose wheel meets nothing, since the model has the gear stowed, [as its file stores it](../findings/what-moves-the-58ps-landing-gear.md#one-animation-two-movements) (measured on 2026-11-17, `experiments/areas/avatars/results/2026-11-17-stage-16b-session-on-foot-replay.txt`).
- **Instruments with models of their own,** such as the Comanche's GPS units, aren't read, so a ray meets the panel behind them.
- **The sim's own menus.** The helper can't tell a menu from the view, so a click on one brings a hand toward whatever is behind it, for as long as the click.
- **VR.** Whether a click in VR gives a cursor place the ray can use is unknown, so a VR pilot's hand may go to the wrong place.

## History

- 2026-11-17: The core read the camera from outside the sim, through SimConnect, the sim's interface for outside programs. On a PC that followed in flight, that reading landed one frame of the aircraft's travel behind the pilot's eye, 1m to 3m, so the ray started behind the pilot too ([found from both PCs' recordings](../findings/where-does-the-camera-read-on-a-following-pc.md#how-it-showed) of a flight in the Baron 58P on 2026-11-11). The camera has since been read in Dual Input's module.
