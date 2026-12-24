---
title: Why does the ray start from the camera in the aircraft's frame?
about: [figures/hands]
date: 2026-11-17
rests_on: [how-closely-does-a-click-ray-find-the-control, what-does-simconnects-camera-reading-give, where-does-the-camera-read-on-a-following-pc]
code: [src/features/avatars/core/src/sim.rs, src/features/avatars/core/src/mouse.rs, src/engines/aircraft-model/src/frame.rs]
---

Because the sim gives the camera in the aircraft's frame with nothing more to read, so a click's ray lands on the switch without calibration, and without a second reading taken a frame apart. The aircraft's frame is meters from the aircraft's reference point, the frame its 3D model is in. On foot it's different: the ray starts from the camera in the world's frame, turned into the aircraft's, since there the aircraft stands still and that reading landed closer.

The ray is the line from the pilot's camera through the cursor that finds the spot their figure's hand goes to, as [How does Dual Input find the spot a pilot clicked?](../how-it-works/how-does-dual-input-find-the-spot-a-pilot-clicked.md) describes. We settled it on 2026-10-03 and 2026-10-17, and on 2026-11-17 we moved where the camera is read.

## Why it needs no calibration

The rule for the ray is fixed, and fed only the live camera and the window's size: the camera's field of view is the view's height, the width follows the window's shape, and the camera's angles need no offset. In the A2A Comanche, parked, 18 clicks on known spots landed within 2mm of them, at two zooms and two window shapes, through the fullscreen width of a 5120×1440 screen. Fitted freely to the same clicks, every sign came out as in the rule, with a scale of 1.000 and a pitch offset of −0.05° ([measured on 2026-10-03](../findings/how-closely-does-a-click-ray-find-the-control.md#in-the-cockpit)). So no pilot, and no profile author, tunes anything for their screen.

The aircraft's model needs no correction either: its own space lined up with the aircraft's frame within 8mm in the Comanche ([measured on 2026-10-03](../findings/how-closely-does-a-click-ray-find-the-control.md#why-the-hit-needs-no-correction)).

## Inside: the aircraft's frame

Our first rule took the camera in the world's frame, its latitude, longitude, and altitude, inside and out. Parked, the two agreed: turned into the aircraft's frame, the world's angles matched with no error to two decimals of a degree, and its position sat a median 1mm off ([measured in the Baron 58P on 2026-10-03](../findings/what-does-simconnects-camera-reading-give.md#the-angles), the position in `experiments/areas/avatars/results/p22-exterior-hand-2026-10-03-11-06-55.txt`).

In flight they don't agree for free. The world's reading needs the aircraft's position and attitude to turn it, read separately and from the very frame the camera was read in. One frame apart at 150 kt and 30 frames a second is 2.6m (arithmetic). The aircraft's frame needs no second reading. Our test figure cast from it at up to 185 kt over the ground in the 58P (`experiments/areas/avatars/results/p25-figure-hands-2026-10-03-15-04-36.txt`). So on 2026-10-17 we took the aircraft's frame inside the aircraft.

## On foot: the world's frame

On foot, the world's reading landed clicks on the 58P's outside 0cm to 1cm from known spots, from 1.7m to 11.3m away, and the aircraft's frame 0cm to 7cm ([measured on 2026-10-03](../findings/how-closely-does-a-click-ray-find-the-control.md#on-the-outside)). The second reading costs nothing there, since the aircraft stands still while its crew walks around it, and the core reads its position again while the pilot is on foot.

The camera routine reports both frames every frame, so the core takes whichever the pilot's place calls for, and getting out or sitting down asks the sim for nothing new (`on_sim` in `src/features/avatars/core/src/sim.rs`).

## Why the camera is read in Dual Input's module

On a PC whose aircraft follows the pilot flying's, the camera read from outside the sim lands one frame of the aircraft's travel behind the pilot's eye, so the ray would start 1m to 3m behind them. Read inside the sim, in Dual Input's module, it lands at the eye. [The sim's camera](../../parts/sim/camera.md) has the reading, and [Where does a pilot's figure sit or stand?](../how-it-works/where-does-a-pilots-figure-sit-or-stand.md) what it did to the seat. With the camera read there, following a stand-in aircraft in the 58P, a click's hand landed 1.3cm from where the same click had put it at the stand at 85 m/s, and 3.3cm at 130 m/s (measured on 2026-11-17, `experiments/areas/avatars/results/2026-11-17-stage-16b-session-first-run.txt`).

The world's reading from outside the sim, turned through the aircraft's position read just before it, also landed at the eye, within 2cm. We didn't take it: it lands right only because the sim sends that frame's position before the camera's answer, an order no document promises ([measured on 2026-11-17](../findings/where-does-the-camera-read-on-a-following-pc.md#why-not-correct-it-from-outside)). The reading is the platform's own routine, `Camera`, not the figures', since reading the camera is the work of the part of Dual Input that meets the sim, and any feature may need it.

## History

- 2026-11-17: The core read the camera from outside the sim, through SimConnect, the sim's interface for outside programs. On a PC that followed in flight, the reading landed one frame of travel behind the pilot's eye, which took the pilot out of their seat and started their click's ray behind them ([found from both PCs' recordings](../findings/where-does-the-camera-read-on-a-following-pc.md#how-it-showed) of a flight in the Baron 58P on 2026-11-11).
- 2026-10-17: The ray started from the camera in the world's frame inside the aircraft too.
