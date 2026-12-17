---
title: Can a program move the cockpit eye and leave the pilot their camera?
about: [sim/camera]
date: 2026-10-04
evidence: measured
seen_on: [MSFS 2024 12.2.282174.999, bksq-aircraft-baronpro 0.1.1, p42-util-chaseplane 2026.39.1.16]
code: [experiments/areas/aircraft/p06-eyepoint-nudge.mjs, experiments/areas/aircraft/p07-camera-keys.mjs, experiments/areas/aircraft/p09-relative-6dof.mjs, experiments/areas/aircraft/p12-camera-slots.mjs, experiments/areas/aircraft/p13-cockpit-slide.mjs, experiments/areas/aircraft/p14-camera-keys-sent.mjs]
---

Only in two ways, with the sim's own camera: up and down, by setting the variable `COCKPIT CAMERA HEIGHT`, or anywhere the pilot's own camera keys reach, by pressing those keys for them while the sim's window is in front. Any other way we tried either doesn't move the eye, or moves it by taking the camera, and then the pilot can't look around.

The cockpit eye is where the camera sits in the cockpit, and the pilot keeps their camera when the sim still drives it, so their mouse turns the view. A program that wants a crew member somewhere no camera view gives, such as a seat in the cabin, has to move the eye this way. Moving them to a seat that has a view is easier ([Can a program move the pilot's camera to another seat?](can-a-program-move-the-pilots-camera-to-another-seat.md)).

All of it was measured in the Black Square Baron 58P on 2026-10-03 and 2026-10-04, with ChasePlane turned off. Dual Input does none of it.

## With the sim's own camera

### What moves the eye and leaves the camera

- **`COCKPIT CAMERA HEIGHT`.** The SDK calls it "the cockpit camera height modifier expressed as a percentage. Default is 50%". Setting it to 80% raised the eye exactly 90mm, with no move sideways or forward, and the camera stayed the sim's. Setting it back to 50% put the eye back.
- **The pilot's own camera keys, pressed with `SendInput`.** Holding Shift and D for 500ms moved the eye 330mm right, and the camera stayed the sim's. Shift and A, for 500ms, moved it back to within 1mm of where it started. `SendInput` is the Windows call that types as a real keyboard does, so it only reaches the window in front. The same key presses posted to the sim's window as messages moved the eye less than 1mm, so it can't be done with the sim behind another window.

To press the right keys, a program reads the pilot's bindings. The sim keeps them per device as readable XML: on a Steam install, one `inputprofile_<number>` file per device, in `<Steam>\userdata\<Steam account id>\2537590\remote\`. The actions are `KEY_COCKPIT_CAMERA_SLIDE_LEFT`, `_SLIDE_RIGHT`, `_SLIDE_FRONT`, `_SLIDE_BACK`, `KEY_COCKPIT_CAMERA_HEIGHT_INC`, and `_HEIGHT_DEC`, in a context named `COCKPIT_GLOBAL_CAMERA_TRANSLATE`, each key as a Windows virtual-key code. The profile we read binds them to A, D, W, S, E, and Q. The sim's default keyboard profile binds the slide right to left Shift and D, and lists axis actions too, `KEY_COCKPIT_CAMERA_TRANSLATION_X`, `_Y`, and `_Z`.

### What doesn't move the eye

- **The eyepoint events.** `K:EYEPOINT_LEFT`, `_RIGHT`, `_FORWARD`, `_BACK`, `_UP`, and `_DOWN`, each sent 10 times 30ms apart with `K:EYEPOINT_RESET` after each, moved the eye less than 1mm. The sim raised no error.
- **The camera's slide actions, sent through SimConnect.** SimConnect, the sim's interface for outside programs, doesn't know them: mapping each of the six actions above, without the `KEY_` prefix, was answered with `NAME_UNRECOGNIZED`, and each send with `ERROR`. None moved the eye 1mm. The SDK's list of events doesn't have them either.
- **The cockpit save slots.** `CAMERA ACTION COCKPIT VIEW SAVE:9`, with the pilot's own camera, and `:8`, while our program held the eye at the right seat, didn't change the pilot's camera file. After handing the camera back, `K:VIEW_CAMERA_SELECT_8`, setting `CAMERA VIEW TYPE AND INDEX` to 5 and 8, `CAMERA REQUEST ACTION` 2, "Move Active Camera", and `CAMERA ACTION COCKPIT VIEW RESET` didn't move the eye either.

When the pilot slid the eye with their own keys, Shift with W, A, S, and D, it traveled 3.43m over 20 seconds, and none of 23 legacy camera events fired: the eyepoint, pan, view, and zoom events. So the sim moves the eye through input actions of its own, which only key presses reach.

### What moves the eye by taking the camera

- **Holding the camera.** A program that holds the camera can put the eye anywhere, with `SimConnect_CameraSet`. But while it holds it, the pilot's mouse doesn't turn the view. That's so even with `SIMCONNECT_CAMERA_FLAG_INTERACTION`, which the SDK describes only as "The add-on camera will permit interactions": for the 10 seconds the pilot looked around, pitch and yaw stayed at 0°, and a click on a switch did nothing.
- **`SimConnect_CameraSetRelative6DOF`.** It put the eye exactly where asked, relative to the aircraft's eyepoint, which in the 58P is 0.245m below where the `Pilot` view puts it. A move of 0.489m right landed 0.489m right, and a point 1.2m back in the cabin landed to the millimeter. But it took the camera too: its status read `ACQUIRED_BY_OTHER`, the view held at 0° pitch and yaw, and the pilot's mouse didn't move it over 10 seconds. Our program couldn't get the camera back: taking it left the status as it was, and handing it back failed with the exception `CAMERA_API` (46). It took the camera the same way from our program while it held it. Turning ChasePlane back on didn't show it freed: the status reads `ACQUIRED_BY_OTHER` whether ChasePlane or the call holds the camera, and in the run where our program couldn't move the eye back first, it stayed at the right seat after ChasePlane came back on. Asobo wrote that the call "will be the same as using the acquire call and set position/rotation in EYEPOINT mode".

Dual Input must not call `SimConnect_CameraSetRelative6DOF` for a pilot without ChasePlane until we know what frees the camera.

Handing the camera back into a view doesn't keep where a program put the eye. After `SimConnect_CameraSet` to the right seat, a release into `Pilot` put the eye back at `Pilot`'s own spot. A move the pilot makes with their own keys may stay, though: after the pilot had slid the eye, a release into `Pilot` put it back where they'd left it, not at the view's spot. That was seen once and is unverified.

## With ChasePlane

None of this was tried with ChasePlane running. ChasePlane holds the camera while it runs, so what the pilot sees is ChasePlane's camera and not the sim's cockpit eye, and a program can only move it through ChasePlane's API. Its `cam_set_position` message didn't move the eye in the one test it had ([Can a program move the pilot's camera to another seat?](can-a-program-move-the-pilots-camera-to-another-seat.md#chaseplanes-own-api)). Every test here ran with ChasePlane off: on 2026-10-03 through its own settings, and on 2026-10-04 through that API's `set_master_enabled`, turned back on at each test's end.

## What isn't known

- How far the pilot's keys can take the eye. The pilot thinks they stopped at 0.43m to the side themselves.
- How fast it goes at a higher `COCKPIT CAMERA SPEED`, and how closely a program could land it on a spot by pressing and reading the camera back. `p15-seat-slide.mjs` was written for these, and has no results, since we left the idea out that day.
- What frees the camera after `SimConnect_CameraSetRelative6DOF`, with ChasePlane or without it.
- What `SIMCONNECT_CAMERA_FLAG_INTERACTION` permits.
- Where a cockpit slot is saved, if anywhere, and what loads one.

## Where to check

In `experiments/areas/aircraft/results/`:

- The eyepoint events: `p06-eyepoint-nudge-2026-10-03-21-33-51.txt`. The run at `21-32-42` stopped before sending anything, because ChasePlane held the camera.
- The pilot's own keys and the legacy events: `p07-camera-keys-2026-10-03-21-34-20.txt`
- The interaction flag and the release after the pilot's move: step D of `p04-camera-seat-2026-10-03-21-37-17.txt`
- `SimConnect_CameraSetRelative6DOF`: `p09-relative-6dof-2026-10-04-04-56-23.txt`, `-04-58-28.txt`, and `-04-59-44.txt`
- The height and the slots: `p12-camera-slots-2026-10-04-06-04-10.txt`
- The slide actions through SimConnect: `p13-cockpit-slide-2026-10-04-06-06-49.txt`
- Keys sent with `SendInput`: `p14-camera-keys-sent-2026-10-04-06-09-57.txt`

The bindings were read on our development machine on 2026-10-04, and the default profile in the sim's `Packages\fs-input-profiles\InputProfiles\Categories\Transversal\Keyboard_2024_Transversal.xml`. The SDK's words are from its Camera Variables and `SIMCONNECT_CAMERA_FLAG` pages, its list of events is `MSFS_EventsEnum.h` in SDK 1.7.3, and Asobo's from the forum thread "Camera API Discussion" on devsupport.flightsimulator.com.
