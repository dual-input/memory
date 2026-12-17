---
title: Can a program move the pilot's camera to another seat?
about: [sim/camera]
date: 2026-10-04
evidence: measured
seen_on: [MSFS 2024 12.2.282174.999, bksq-aircraft-baronpro 0.1.1, p42-util-chaseplane 2026.39.1.16]
code: [experiments/areas/aircraft/p04-camera-seat.mjs, experiments/areas/aircraft/p05-chaseplane-seat.mjs, experiments/areas/aircraft/p11-seat-items.mjs]
---

Yes, with the sim's own camera, to any seat the aircraft has a camera view for: the program takes the camera and hands it back into that view, and the pilot looks around from there as usual. Only the first view with each pilot item works this way, so an aircraft offers a handful of seats at most. With ChasePlane running, the sim's way fails, because ChasePlane takes the camera back, but ChasePlane's own API can load its view of the same seat.

Dual Input doesn't do this. It only reads the camera, and pilots move to their seat themselves ([the sim's camera](../../parts/sim/camera.md) says why).

All of it was measured in the Black Square Baron 58P on 2026-10-03 and 2026-10-04. A pilot sat at the sim, looking around with the mouse when a test asked them to.

## With the sim's own camera

A program reaches the camera through the Camera API of SimConnect, the sim's interface for outside programs.

- **Taking the camera.** `SimConnect_CameraAcquire` gives the program the camera. While it holds it, `SimConnect_CameraSet` puts the eye exactly where asked, and `SimConnect_CameraSetUsingCameraDefinition` puts it on a view. The 58P's `CoPilot` view put it in the right seat. Without the camera, that second call fails with the exception `CAMERA_API` (46).
- **Handing it back.** `SimConnect_CameraRelease` takes the name of a view. With `CoPilot`, the eye stayed in the right seat, and the camera's status went back to `NOT_ACQUIRED`, the sim's own. The pilot then looked around for 13 seconds, turning from −138° to 75° and from −10° to 56° up, and the eye stayed within 2mm of the view. Releasing with `Pilot` brought it back to the left seat.
- **Handing it back anywhere else.** With an empty name, the eye went back to the left seat within a second, wherever the program had put it.
- **Setting `A:CAMERA STATE`.** It's the sim's variable for the kind of view, such as 2 for the cockpit and 3 for the chase view outside. It picks no seat, but it was the first thing we tried. On 2026-10-01, setting it to 3 went back to 2 within 30ms, but ChasePlane was running, so whether it sticks without ChasePlane wasn't tested.

### One seat per pilot item

The camera hands back by the view's pilot item, its `SubCategoryItem`, and not by its name. It lands on the first view in the file that has that item.

A package of ours gave the 58P five extra views at five points in the cabin. Holding the camera put the eye on each to the millimeter. Handing it back into each gave:

| View | Its pilot item | Where the eye landed |
| --- | --- | --- |
| S1 | `LandingPilot`, which the 58P doesn't use | On S1 |
| S2 | `LandingPilot` too | On S1 |
| S3 | `Crosscheck_S3`, a name of our own | On the 58P's `Pilot` view |
| S4 | `CoPilot`, which the 58P's own `CoPilot` view has | On the 58P's `CoPilot` |
| S5 | `ClosePilot`, which the 58P doesn't use | On S5 |

A view whose item is `None`, such as the 58P's `CabinForward`, put the eye at `Pilot`'s too.

So an aircraft gets one seat for each pilot item. The SDK lists `DefaultPilot`, `ClosePilot`, `LandingPilot`, `CoPilot`, `TrueCockpit`, and `PilotVR`, and also `QuickView1` to `QuickView8`, which weren't tried. That's a handful of seats, where an airliner has 180. A package can add views for the items an aircraft leaves free ([Can a package add a camera view to an aircraft?](can-a-package-add-a-camera-view-to-an-aircraft.md)).

A seat with no view of its own takes holding the camera for as long as the pilot sits there, and a held camera doesn't turn with the pilot's mouse ([Can a program move the cockpit eye and leave the pilot their camera?](can-a-program-move-the-cockpit-eye-and-leave-the-pilot-their-camera.md)).

## With ChasePlane

ChasePlane holds the camera while it runs. `SimConnect_CameraAcquire` takes the camera from it as well as from the sim, and `SimConnect_CameraSet` still works. But within a second of a release, ChasePlane holds the camera again. After a release into `CoPilot`, the eye stayed in the left seat for the 13 seconds the pilot looked around.

So with ChasePlane, the sim's way only works by holding the camera for as long as the pilot sits there, which takes it from ChasePlane and freezes the pilot's look.

### ChasePlane's own API

ChasePlane's bridge, the process `CP MSFS Bridge`, serves a remote control as a web page on port 8651, and an API over a WebSocket on port 8652. Both listen on every network interface, not only on the PC itself.

Nobody documents the API. We read it from the remote control's script, `http://localhost:8651/remote_assets/remote-ui.js`. It speaks JSON: an `api_connect` message with a client name, which is answered with `api_version` 2 and `initialized`, and then `api_request` messages with a request ID, answered by `api_reply`. Its requests include `get_views`, `set_view_by_guid`, `set_camera_mode`, and `set_master_enabled`, which turns ChasePlane off and on. `cam_set_position` and `cam_set_axis` go as bare messages.

- **Its views.** `get_views` listed 42 views for the 58P, 22 of them inside, imported from the aircraft's own camera views. Each one's position is an offset from the pilot's eye, with x to the right: `CoPilot` sits 0.489m right of `Pilot`.
- **Loading a view.** `set_view_by_guid` with `CoPilot` put the eye where the sim's own `CoPilot` view puts it. For 10 seconds, the pilot looked around through ChasePlane as usual, turning from −179° to 64° and from −11° to 62° up. The eye moved 2 to 4cm with ChasePlane's head motion. `set_view_by_guid` with `Pilot` brought it back to the sim's own `Pilot` spot to the millimeter, 3mm from where it started, where ChasePlane's head motion had it.
- **Moving the camera directly.** `cam_set_position`, sent with `Pilot`'s position moved 0.499m right, left the eye where it was, within 4mm, and turned the look to 2° up and 6° to the side. What it expects, and whether it can move the eye in the cockpit at all, isn't known.

So with ChasePlane, a program can seat a pilot in any seat ChasePlane has a view for. A seat with no view needs `cam_set_position` worked out, or a view made for it. A ChasePlane update can change the API.

## What isn't known

- Whether setting `A:CAMERA STATE` sticks without ChasePlane.
- Whether the `QuickView` items hand back like the others.
- What ChasePlane's `cam_set_position` expects.

## Where to check

In `experiments/areas/aircraft/results/`:

- The sim's own camera and ChasePlane taking it back: `p04-camera-seat-2026-10-03-21-01-10.txt` and `-21-09-20.txt` with ChasePlane, and `-21-03-45.txt`, `-21-04-19.txt`, and `-21-08-09.txt` without it. The run at `21-06-43` held the right seat with no cue for the pilot to look, and the camera didn't move.
- ChasePlane's API: `p05-chaseplane-seat-2026-10-03-21-17-29.txt`
- One seat per pilot item: `p11-seat-items-2026-10-04-05-44-02.txt`, and `p10-camera-package-2026-10-04-05-20-51.txt` for the views without one. The reads of `CabinForward` and `CabinRearward` came from a one-off script run between p10's runs, whose output wasn't kept.
- `A:CAMERA STATE`: the line `Camera, after load 1` in `p01-flight-load-2026-10-01-17-29-57.txt`, from `p01-flight-load.mjs`, which shows it read 3 and then 2. The 30ms is from the write-up of that run.
