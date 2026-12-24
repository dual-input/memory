---
name: The sim's camera
also: [camera, cockpit eye, eyepoint, camera view, camera definition, cameras.cfg, pilot item, SubCategoryItem, Camera API, ChasePlane]
date: 2026-12-17
code: [src/platform/routine-host/src/camera.rs]
---

The sim's camera is what a pilot sees the world through. In the cockpit it sits at the pilot's eye, and the pilot turns it with the mouse to look around.

## What's in it

- **The cockpit eye.** It's the camera's position inside the aircraft. A pilot can slide it with their own camera keys, such as Shift and D to slide right in the sim's default keyboard bindings.
- **Camera views.** An aircraft's `cameras.cfg` lists the spots it offers, such as `Pilot`, `CoPilot`, and `CabinForward`. SimConnect, the sim's interface for outside programs, calls them camera definitions. The Baron 58P has 32.
- **Pilot items.** A view's `SubCategoryItem`, such as `DefaultPilot`, `CoPilot`, or `LandingPilot`. A view without a pilot item can't keep a pilot there with a camera they can look around with, and only the first view with each item can.
- **Who holds the camera.** The sim drives it unless a program takes it over through the Camera API. While a program holds it, the pilot's mouse doesn't turn it.

## What a program can do with it

Every program can read where the camera is and where it looks:

- [What does SimConnect's camera reading give?](../../notes/findings/what-does-simconnects-camera-reading-give.md) Its place, its angles, and its field of view, with a head tracker's turn included.
- [Where does the camera read on a following PC?](../../notes/findings/where-does-the-camera-read-on-a-following-pc.md) From outside the sim, behind the pilot's eye.

Moving it is harder:

- [Can a program move the pilot's camera to another seat?](../../notes/findings/can-a-program-move-the-pilots-camera-to-another-seat.md) Yes, to a seat the aircraft has a view for, and the pilot keeps their look.
- [Can a program move the cockpit eye and leave the pilot their camera?](../../notes/findings/can-a-program-move-the-cockpit-eye-and-leave-the-pilot-their-camera.md) Only up and down, or by pressing the pilot's own camera keys while the sim's window is in front.
- [Can a package add a camera view to an aircraft?](../../notes/findings/can-a-package-add-a-camera-view-to-an-aircraft.md) Yes, by replacing the aircraft's whole camera file. That depends on [the order the sim mounts packages in](../../notes/findings/in-what-order-does-the-sim-mount-packages.md).

## What Dual Input does with it

Dual Input only reads the camera. The [figures](../figures.md) need it to tell which seat a pilot is in, which way their head turns, and what their mouse points at. The routine `Camera`, in Dual Input's module inside the sim, reads it every frame, in the aircraft's frame and the world's. It reads it there and not through SimConnect because, on a PC whose aircraft follows another, SimConnect's reading lands one frame of travel behind the pilot's eye.

Dual Input doesn't move a pilot's camera. In October 2026 we tried to seat a crew member somewhere else in the aircraft, and none of the ways we found was clean enough. On 2026-10-04 we left it out: pilots move to their seat themselves, with the sim's camera or ChasePlane, and Dual Input tells which seat they took from where their camera is.

## ChasePlane

ChasePlane is an add-on camera that many pilots use instead of the sim's. While it runs, it holds the camera and drives it itself, and it takes the camera back within about a second of another program handing it back. Reading the camera still gives where the pilot looks.

Dual Input must not depend on it, so each note above says first what holds with the sim's own camera, and then what changes with ChasePlane. ChasePlane has an API of its own, which nobody documents. It can turn ChasePlane off and on, and load one of its views, so it can move a pilot to a seat.

Our tests were made with ChasePlane 2026.39.1.16, the package `p42-util-chaseplane`. Dual Input's banner in the sim is built the way ChasePlane's in-game panel is, which is where we learned how one is made, but nothing of Dual Input's talks to ChasePlane.

The other notes on how the sim behaves are under [the sim](../sim.md).
