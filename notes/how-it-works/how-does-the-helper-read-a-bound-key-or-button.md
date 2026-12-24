---
title: How does the helper read a bound key or button?
about: [architecture/core/helper]
date: 2026-11-25
code: [src/apps/core-helper/src/input.rs, src/apps/core-helper/src/input/keys.rs, src/apps/core-helper/src/input/buttons.rs, src/apps/core-helper/src/input/windows_of.rs, src/engines/messages/src/core_helper.rs]
---

Through Raw Input in sink mode, Windows' way for a program to get a copy of every key and button press. The copies go to a hidden window of the core helper's own, which gets them whatever window is in front and sits in no program's input path. The core helper is the small program the core starts beside itself for the pilot's keys, buttons, mouse, and sound ([why a helper](../decisions/why-does-the-cores-input-and-audio-work-run-in-a-helper.md)). It reads a key or button only while a feature wants one, and sends the core only the presses that feature asked for. Today that feature is take-control, whose key or button a pilot presses to take the aircraft. What a press then does is in [how a pilot takes control](how-does-a-pilot-take-control.md). This note covers how the helper reads the press and what crosses to the core.

## What it listens to

While a binding or the next press is on, the helper registers four of the HID spec's Generic Desktop usages: joysticks (4), gamepads (5), keyboards (6), and multi-axis controllers (8) (`KEYS_AND_BUTTONS` in `src/apps/core-helper/src/input.rs`; documented, HID Usage Tables 1.5). The next press is the want that reports whatever key or button the pilot presses next, so they can bind it. The mouse (usage 2) is registered on its own, while the figures want it ([how the helper reads the mouse](how-does-the-helper-read-the-mouse.md)). Each registration asks for sink mode and for notices when a device arrives or goes. When both wants go off, the helper takes the registration away and forgets which keys and buttons were down. Otherwise a key let go, or a button moved, while nothing was listening would look held, or cross as a press, once listening starts again. If Raw Input refuses the registration, the helper reports the failure for each binding and for the next press, and runs the rest ([what crosses the pipe](what-crosses-the-core-helpers-pipe.md)).

## A key

- **Bound by the physical key.** A key is its scan code and its E0 flag, which marks the keys a keyboard sends with an extra prefix, such as the right Ctrl and the arrows. So a binding is the same key whatever the keyboard's layout.
- **With its modifiers.** A key binds with the Shift, Ctrl, and Alt held as it goes down, the left and right keys alike, since a combination's name says no side. A Shift that Windows makes up around some keys, such as an arrow with Num Lock on, isn't counted.
- **Named in the keyboard's own layout.** The name goes through `GetKeyNameTextW` for each modifier and the key, as "Ctrl+F9", with modifiers in Ctrl, Shift, Alt order. A key the layout has no name for shows its scan code, as "Ctrl+Shift+key 0x6d" for F22 on the US layout.
- **Matched exactly.** A bound key presses only with exactly its modifiers held, so a bound F9 does nothing on Ctrl+F9, and a bound Ctrl+F9 nothing on Ctrl+Shift+F9, as a shortcut's keys are matched. We chose that on 2026-11-25, so the take-control key can be a combination a pilot won't type into one of the sim's text boxes.
- **Never a modifier alone, nor with the Windows key.** A modifier alone binds and presses nothing. Neither does any key pressed with the Windows key held, since Windows takes those combinations for itself.
- **Its release crosses at the first key let go.** A hold lasts from the key's down to the up of the key or of any of its modifiers, and that release crosses whatever is in front. A Ctrl+F9 whose Ctrl goes up first ends at Ctrl's up, and F9's up then crosses nothing.
- **A held key crosses once.** Windows repeats a held key's press. The helper keeps which keys are down and reports a press only for a key that wasn't, so the repeats cross nothing.
- **Only while the sim is in front.** A bound key's press crosses only while a top-level window of class `AceApp` is in front, the class of both the sim's main window and each popped-out display (`sim_in_front` in `input/windows_of.rs`). So a key typed into another program takes nothing.

At each key's down, the helper lets go of any Ctrl, Shift, Alt, or Windows key, left or right, that `GetAsyncKeyState` reads as up. That's for Win+L, which locks the PC. If Raw Input brings nothing from the lock screen's desktop, the Windows key's release never arrives, and the helper would see the Windows key held, so no bound key would press until the pilot pressed it again. That's unverified: pressing the bound key after Win+L and unlocking, with this read left out, would settle it. The read only ever lets a key go, and never marks one held, because it happens when the helper handles the press: a Ctrl pressed just after F9 would read as held with it.

A binding saved before modifiers came in, on 2026-11-25, reads as the key with none held (`Input` in `src/engines/messages/src/core_helper.rs`).

One gap is named rather than handled: on a layout with AltGr, Windows sends AltGr as the left Ctrl and the right Alt, so a bound Ctrl+Alt combination can still fire from a text box (unverified: [a test would settle it](../items/does-altgr-set-off-a-ctrl-alt-binding.md)).

## A button

- **Bound by its device's IDs and its number.** The vendor and product IDs come from the device's name, a path such as `\\?\HID#VID_044F&PID_B10A&...`, and the button's number from `HidP_GetUsages`. Our probe p08 read both the same way.
- **Only a change crosses.** Flight hardware reports all the time: four devices nobody touched sent 1,447 reports in 4s on 2026-10-08. So the helper keeps each device's buttons that are down and reports only a button that went down or up (`input/buttons.rs`).
- **A switch already on is never a press.** A device's first report after the helper starts, or after the device arrives, only sets which of its buttons are down. A throttle's switch left on, then, never counts as a press, nor gets bound.
- **Two of one model are one device.** Two devices of one model share both IDs, so a button bound on one fires from the other too.
- **Whatever is in front.** A bound button crosses whatever window is in front, since nobody types on a yoke.
- **No Xbox controller.** Raw Input never gives the helper an Xbox controller's buttons, so one can't be bound ([the finding](../findings/does-raw-input-see-an-xbox-controllers-buttons.md)).

## The next press

While the pilot binds a key or button in the EFB app, the core turns on the next press. The helper then reports the next key or button pressed, with a name to show it by, once, and whatever window is in front. A key's name is its combination's, as "Ctrl+F9". A button's is its product's name as the device gives it, then its number, as `T.A320 Pilot button 1`, or the IDs in hex where the device gives no name. A modifier alone, or a key with the Windows key held, isn't reported, so the next press waits for a real key.

The press the next press reports crosses only as the next press, and acts on no binding. A later press, while the core still has the next press on, is read as any other (`armed` in `input.rs`). So a pilot who presses the key already bound, to keep it, doesn't also take control mid-flight, and its release finds no press that crossed.

## Measured

- **At the desk, 2026-10-22,** with windows of the desk tool standing in for the sim's: a bound key held 2s crossed as one press and one release. The bound key with another program in front, and a key nobody bound with the sim in front, crossed nothing. The bound key crossed with a window of the sim's class but another title in front, as a popped-out display. The next press crossed once. 200 presses and releases reached the core's loop within 108µs of the helper's stamp at p99, against 5ms.
- **At the desk, 2026-10-23:** with a throttle's switch held on while binding, only the button pressed crossed, as `T.A320 Pilot button 1`.
- **In the sim, 2026-10-23,** MSFS 2024: a bound key crossed with the sim's main window in front and with a popped-out display in front, and nothing crossed with another program in front. The session of 2026-11-16 found the same.
- **Combinations, 2026-11-25,** at the desk with no sim: Ctrl+F24 held 2s crossed as one press and one release; F24 alone and Ctrl+Shift+F24 crossed nothing; the right Ctrl with F24 crossed as Ctrl; and letting go of Ctrl first ended the hold at Ctrl's up.
- **Raw Input itself, 2026-10-09,** before the helper was built: p08's helper, in sink mode with the sim in front, got all 3 Page Down presses a person made and 22 changes of a flight-hardware button's state in 10s.

Results: `experiments/areas/core/results/2026-10-22-stage-6-bench-and-desk.txt` and `experiments/areas/core/results/2026-10-23-stage-6-session.txt`. The combinations' run is in `experiments/areas/control/results/2026-11-25-combinations-desk.txt`, and once more with the PC in use in `2026-11-25-combinations-desk-pc-in-use.txt` beside it.
