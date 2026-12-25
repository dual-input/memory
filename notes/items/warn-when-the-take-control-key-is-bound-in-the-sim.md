---
title: Warn when the take-control key is bound in the sim
about: [session/control]
date: 2026-12-25
type: feature
status: later
needs: [sim]
code: [src/features/take-control/efb/binding.tsx, src/engines/messages/src/core_helper.rs, src/apps/core-helper/src/input/keys.rs]
---

When a pilot picks a key or button for taking control, Dual Input would say if the sim already uses it, and what for. Such a key does both things at once, so a pilot who takes control might also raise the gear.

Today Dual Input only asks. Under the key in the app's [Settings tab](../how-it-works/how-does-a-pilot-take-control.md#the-bound-key-or-button), it says "Keep it unbound in the sim's own controls, so it does only this". Dual Input [listens for the key itself](../decisions/why-does-the-core-catch-the-take-control-key.md), and doesn't look at what the sim has on it.

## Where the sim keeps its bindings

On a Steam install, a program can read them. We [read them for another idea](../findings/can-a-program-move-the-cockpit-eye-and-leave-the-pilot-their-camera.md#what-moves-the-eye-and-leaves-the-camera) on 2026-10-04:

- **The pilot's own** are readable XML files, one for each device, named `inputprofile_<number>`, in `<Steam>\userdata\<Steam account id>\2537590\remote\`.
- **The sim's defaults** for the keyboard are a file in its own folders, `Packages\fs-input-profiles\InputProfiles\Categories\Transversal\Keyboard_2024_Transversal.xml`.

Each binding names an action, such as `KEY_COCKPIT_CAMERA_SLIDE_RIGHT`, the context it belongs to, and its keys. Nothing in Dual Input reads these files.

## What it would take

- **Matching the keys.** Dual Input remembers a key [by its place on the keyboard](../how-it-works/how-does-the-helper-read-a-bound-key-or-button.md#a-key), and the sim's files by Windows' number for it. Windows can turn one into the other.
- **Words for the action.** `KEY_COCKPIT_CAMERA_SLIDE_RIGHT` means little to a pilot.
- **Looking more than once.** A pilot can bind the key in the sim long after picking it in Dual Input.

A key bound in another program, such as SPAD.neXt, isn't in these files, so finding nothing wouldn't mean the key is free.

## What to find out first

1. **How is a button on a yoke or throttle written,** and does the file say which device it's on? Dual Input knows a button by its device's maker and model numbers and its own number. We've read only a keyboard's keys, so open the file of a yoke or throttle.
2. **When does the sim write the file?** If only as it closes, a warning would be out of date for the whole flight. Change a binding while the sim runs, and watch the file.
3. **Does a device with nothing changed have a file?** If not, Dual Input has to read the sim's defaults too.
4. **Which file counts,** if a pilot has several sets of bindings for one device?
5. **Which contexts count in a flight?** An action may work only in one place, such as the drone camera, and then the key wouldn't clash.
6. **Where are they in the Microsoft Store edition?** We don't know. Someone who has it would have to look.

## What to decide

What a pilot sees when Dual Input can't read the bindings. Today's line could simply stay.
