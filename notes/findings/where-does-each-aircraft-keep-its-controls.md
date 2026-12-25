---
title: Where does each aircraft keep its controls?
about: [aircraft, sim/variables]
date: 2026-12-25
evidence: read in files
seen_on: [PMDG 777F 2.4.147, Fenix A320 3.0.0.8462, iniBuilds A350 2.0.0, Synaptic A220 1.0.14, Asobo C172]
---

Often in a place of its own. The sim has standard variables and events for an aircraft's controls, and its own aircraft use them. The makers of detailed airliners mostly keep their switches somewhere else, each in their own way. So what works in one aircraft can do nothing in the next.

This is where to look first when you start a [profile](../../parts/profiles.md), the file that says what to sync in an aircraft, or study how one is built.

| Aircraft | Where a control's state is | What moves it |
| --- | --- | --- |
| Asobo's Cessna 172 | The sim's own variables, such as `A:LIGHT BEACON:1` | The sim's events, such as `K:FLAPS_CONTINUOUS_SET`, and the aircraft's input events, such as `B:INSTRUMENT_EGT_Bug_Set` |
| Fenix A320 | `L:S_…` for a switch, such as `L:S_OH_EXT_LT_NAV_LOGO`, and `L:E_…` for a knob, which [counts its clicks](how-does-the-fenix-read-its-knobs.md) | The same variables. `L:I_…` is [a light](what-do-the-fenix-a320s-lights-show.md), so don't sync it |
| iniBuilds A350 | `L:INI_…` | The same variables, and for some controls a command, such as `L:INI_AIRSPEED_DIAL_UP_COMMAND` |
| Synaptic A220 | `L:A22X …` for its switches, such as `L:A22X Taxi Lights`. Much of the rest [goes over the CommBus](what-does-the-a220-send-on-the-commbus.md), which a profile can't read | The same variables. Its autopilot button sends the sim's `K:AP_MASTER`, but it [ignored four other standard events](which-autopilot-events-does-the-a220-take.md) we sent |
| PMDG 777 | `L:switch_<number>_a`, one for each switch, which its animation follows | One of the sim's events, borrowed: `K:ROTOR_BRAKE` with a number for the switch and the click, [below](#the-pmdg-777) |
| FlyByWire A32NX | `L:A32NX_…` | Events of its own, with a dot in the name, such as `A32NX.FCU_EFIS_L_BARO_SET` ([FlyByWire's list](https://github.com/flybywiresim/aircraft/blob/master/fbw-a32nx/docs/a320-events.md)) |

## What to watch for

- **A standard variable that the aircraft ignores still reads a number.** It's no error, and the number can look right. Move the control and see whether it changes.
- **Several values move with one switch,** such as its position, a light, and a sound. Sync the switch and let each PC's aircraft work out the rest. A light that's written from outside gets worked out again.
- **An update can move things.** Read the files of the version that's installed, and don't trust a list made for an older one, ours included.

## The PMDG 777

**A click is a number.** In the cockpit's own code, each switch has a number. A click sends that number times 100, plus a code for the kind of click: 1 for a left click, 4 for letting go, and 7 and 8 for the mouse wheel up and down. So a left click on switch 1084, the autopilot disconnect, is `K:ROTOR_BRAKE` with 108401. None of its switches is an input event.

A profile of FS Copilot, another developer's shared-cockpit app, syncs the 777 this way. We haven't tried it in Dual Input.

**PMDG's own way in for other programs** is a block of data named `PMDG_777X_Data`, which SimConnect carries, and events numbered from 69632, such as 69748 for the logo lights. The 777 fills that block only after a pilot adds `EnableDataBroadcast=1` under `[SDK]` in its `777_Options.ini`. A profile can't read a block like it.

## How we know

From plain files of the packages installed on 2026-12-25, except the A32NX, which isn't installed and comes from its own documentation, read on 2026-09-27:

- **PMDG:** the freighter, whose cockpit code sends `K:ROTOR_BRAKE` from 809 places and declares no input event. We'd read the same in the passenger version, 2.4.143, in September. The data block and the numbers are in `Documentation/SDK/PMDG_777X_SDK.h`.
- **Fenix:** about 440 names that start with `I_`, 690 with `S_`, and 340 with `E_`.
- **iniBuilds:** 1,133 names that start with `L:INI_`, of which 41 end in `_COMMAND`. What the commands do goes by their names and by [the few we've tried](how-fast-does-the-a350-take-commands.md).
- **Synaptic:** 282 names that start with `L:A22X`.
- **Asobo:** our profile for the C172, `tools/test-profiles/aircraft/asobo-c172sp.yaml`, which runs in the sim.

A name in a file says the aircraft uses it, and not what for. Only the links above lead to something we've tried.
