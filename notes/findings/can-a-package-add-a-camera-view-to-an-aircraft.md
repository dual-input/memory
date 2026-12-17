---
title: Can a package add a camera view to an aircraft?
about: [sim/camera, sim/packages]
date: 2026-10-04
evidence: measured
seen_on: [MSFS 2024 12.2.282174.999, bksq-aircraft-baronpro 0.1.1, p42-util-chaseplane 2026.39.1.16]
code: [experiments/areas/aircraft/p08-camera-file.mjs, experiments/areas/aircraft/p10-camera-package.mjs]
---

Yes, with the sim's own camera, but only by replacing the aircraft's whole camera file: a Community package holding a copy of the aircraft's `cameras.cfg` with a view added replaces the aircraft's own when it mounts after the aircraft's package. The sim reads the file only when it starts. With a pilot item the aircraft leaves free, a program can then hand the pilot's camera back into the new view, anywhere in the aircraft. ChasePlane doesn't pick the view up.

Adding views to the pilot's own camera file, or to the sim's root camera file, doesn't work.

A camera view is a spot the aircraft offers for the camera, such as `Pilot` or `CoPilot`, and its pilot item, `SubCategoryItem`, is what lets the camera stay there with the pilot looking around. An aircraft gets one seat for each pilot item ([Can a program move the pilot's camera to another seat?](can-a-program-move-the-pilots-camera-to-another-seat.md#one-seat-per-pilot-item)), so added views give a handful of seats, not a cabin.

Dual Input doesn't add views. We left the idea of moving a pilot's camera out on 2026-10-04, partly because of that handful of seats, and because it would mean making and managing a camera file for every aircraft. It would also copy another developer's file onto the pilot's PC and shadow theirs. On the same day, we decided that Dual Input's own features never change another developer's package, that only a plugin for one aircraft may change its files on the pilot's PC, and that Dual Input never ships a file of another developer's.

All of it was measured in the Black Square Baron 58P on 2026-10-03 and 2026-10-04.

## A package of our own

Two test packages each held the 58P's whole `cameras.cfg`, with one view added 1.2m behind the copilot's, in the cabin: `aaa-crosscheck-camera-test` and `zzz-crosscheck-camera-test`, each with a view of its own name.

- **The order they mount in decides it.** With no `package_order_hint` in their manifests, both mounted long before the 58P's package, and SimConnect, the sim's interface for outside programs, listed the 58P's 32 views and neither test view. With the hint the 58P's package has, `CUSTOM_SIMOBJECTS_PATCH`, the sim mounted `aaa`, the 58P's, and then `zzz`, and listed 33 views: the 58P's and `zzz`'s. So the package that mounts last replaces the whole file. The files don't merge, or `aaa`'s view, with its own name and ID, would have shown too. How the sim orders packages is in [In what order does the sim mount packages?](in-what-order-does-the-sim-mount-packages.md).
- **The sim reads it when it starts.** The view was moved 0.3m up in the installed package while the sim ran. After a new flight, the view was still where it had been at the sim's start. After a restart, it was where it had been moved to.
- **A free pilot item lets the camera stay.** Holding the camera, a program put the eye on the new view to the millimeter. Handed back into it with the item `None`, the eye went to `Pilot`'s spot. With `LandingPilot`, which the 58P doesn't use, it stayed on the new view, and the camera was the sim's again. For the next 10 seconds, the pilot looked around with the mouse, turning from −150° to 59°, and the eye stayed within 1mm.

The sim's root `Cameras.CFG`, in its AppData folder, was given a view too, and it never showed, after either start.

## The pilot's own camera file

The sim keeps a camera file for each aircraft per user, which holds the pilot's saved custom cameras: on a Steam install, `%APPDATA%\Microsoft Flight Simulator 2024\SimObjects\Airplanes\<aircraft's folder>\cameras.CFG`. The 58P's held four, each with `SubCategory="Custom"`.

Three test views were added to it, copied from the 58P's `CoPilot` view and moved by amounts no chance would produce, two of them with `SubCategory="Pilot"` as `CoPilot` has. Right after the write, after a flight restart, after a new flight, and after a sim restart, SimConnect listed the same 32 views. None of the test views was among them, and none of the pilot's saved cameras either.

Handing the camera back into a test view by name, or into a saved camera's, put the eye at one spot for all four, near the left seat and far from where any of them points. So the sim falls back to one fixed spot for a name it doesn't know.

The file was put back from its backup afterwards, and matched it byte for byte.

## With ChasePlane

ChasePlane listed none of the test views, from either file. It keeps its own copy of each aircraft's views, one JSON file per view, in `%APPDATA%\Microsoft Flight Simulator 2024\WASM\MSFS2024\p42-util-chaseplane\work\aircraft\<aircraft>\onboard\`. Each position is an offset from a spot in the cockpit, `anchor_at_save`, which for the 58P is the pilot's eye. The 58P's files had been written the day before, so ChasePlane seems to import an aircraft's views once and read its own copies after that.

So with ChasePlane, a package's view doesn't seat the pilot unless ChasePlane gets a view of its own made for that spot.

## What isn't known

- Whether ChasePlane reads the replaced file when it first imports an aircraft.
- Whether the sim itself still reads the pilot's own camera file, for example for the pilot's key that loads a saved camera. Add-ons may rely on it.
- Whether replacing a file this way works for a Marketplace aircraft, or for files other than the camera file.

## Where to check

In `experiments/areas/aircraft/results/`:

- A package of our own: `p10-camera-package-2026-10-04-05-14-39.txt` with no hint, `-05-20-51.txt` with `CUSTOM_SIMOBJECTS_PATCH`, `-05-26-13.txt` after the move and a new flight, and `-05-30-05.txt` after the restart, with `LandingPilot`
- The pilot's own camera file: `p08-camera-file-2026-10-03-21-48-44.txt` right after the write, `-21-52-01.txt` after the flight restart, `-21-52-23.txt` handing back by name, `-21-55-12.txt` after a new flight, and `p08-camera-file-2026-10-04-04-43-52.txt` after the sim restart

The mount order was read in the sim's running-session report, `AsoboReport-RunningSession.txt`, and ChasePlane's files in its 2026.39.1.16 work folder.
