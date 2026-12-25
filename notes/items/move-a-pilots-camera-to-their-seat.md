---
title: Move a pilot's camera to their seat
about: [sim/camera, sim/seats]
date: 2026-10-04
type: feature
status: dropped
---

Dual Input would put each pilot's view in their own seat as they join, such as the copilot's. We left it out because every way we tried falls short:

- **Handing the camera to one of the aircraft's own views** works, but reaches only a handful of seats in each aircraft. ChasePlane, a popular camera add-on, takes the camera back. ChasePlane's own API can load its view of the same seat, but nobody documents that API, and an update can change it ([can a program move the pilot's camera to another seat?](../findings/can-a-program-move-the-pilots-camera-to-another-seat.md)).
- **Adding views of our own** means replacing the aircraft's whole camera file, for each aircraft, and still reaches only a handful of seats ([can a package add a camera view to an aircraft?](../findings/can-a-package-add-a-camera-view-to-an-aircraft.md)).
- **Placing the camera anywhere else** freezes the pilot's view, so they can't look around. Pressing the pilot's own camera keys for them doesn't, but works only with the sim's window in front ([can a program move the cockpit eye?](../findings/can-a-program-move-the-cockpit-eye-and-leave-the-pilot-their-camera.md)).

**Pilots move to their seat themselves,** with the sim's camera or ChasePlane. Dual Input works out which seat they took from where their camera is, and [draws their figure there](../how-it-works/where-does-a-pilots-figure-sit-or-stand.md) for crews who have the figures on.

[Passengers in the cabin](passengers-in-the-cabin.md), an idea we've kept, would raise it again, since an airliner has far more seats than that. We'd look again if the sim let a program move the camera and still left the pilot free to look around.

## History

- 2026-10-04: Dropped, since every way we tried falls short.
