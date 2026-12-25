---
title: Which device does Dual Input play its sound on?
about: [architecture/core/helper]
date: 2026-11-01
code: [src/apps/core-helper/src/audio/devices.rs, src/apps/core-helper/src/audio/output.rs, src/platform/core-helper-service/src/lib.rs, src/platform/efb-shell/src/settings/settings-page.tsx]
---

On Windows' default output device, the one most programs play on, unless the pilot picks another in the EFB app's Settings tab. Everything Dual Input plays goes to that one device: its cues, such as the one when control passes, and the crew's ATC. The core helper plays it all, the small program the core starts beside itself for the pilot's keys, buttons, mouse, and sound ([how it plays](how-does-the-helper-play-a-stream-or-a-sound.md)).

## The setting

The output device is a setting of the core helper's service, `core-helper.output`, the crate on the core's loop that runs the helper (`OUTPUT` in `src/platform/core-helper-service/src/lib.rs`). It holds nothing for Windows' default, or the picked device's endpoint ID, which is how Windows tells one device from another, with its name to show it by. The service sends it to the helper with everything else the features want ([what crosses the pipe](what-crosses-the-core-helpers-pipe.md)).

Windows' default is the default for the role `wasapi` documents as the one "used by most applications", the console role (`pick` in `devices.rs`).

## When Windows' default changes

A stream on the default opens again on the new default. A pilot who switches headsets mid-session, in Windows, hears Dual Input in the new one with nothing to change in Dual Input.

## When the picked device is missing

- **First by its endpoint ID, then by its name.** When no connected device has the picked ID, the helper takes one with the picked name, since Windows may give a USB headset plugged into another port a new endpoint ID (unverified: the code's own comment still says so, and the desk run below doesn't tell which of the two found the headset).
- **With neither, Windows' default.** The helper plays on the default meanwhile, and goes back to the picked device as soon as it's connected again, on Windows' notice that a device came or changed.
- **The Settings tab warns.** Under the device's name it shows "Not connected, so sound is playing on" and the device the helper plays on, and lights the tab's dot (`settings-page.tsx`). It counts a device as missing only when the one in use has another ID and another name, so a headset found by its name doesn't warn.

## The device in use

Each time the helper opens a device, it reports which in `InUse`, and the core logs it, "the core helper plays on this output device", with the device's name. So a bug report's log shows where the sound went. A device that won't open is logged as a failure and tried again 2s later. It reaches only the log, since the Settings tab already shows what's playing ([what a failed want shows](when-does-the-core-helper-run.md#a-want-the-helper-cant-carry-out)).

## Listing the devices

The Settings tab lists the output devices to pick from. Each time that tab opens, or ATC audio's tab, the EFB app sends the command `core-helper.list`, so a headset plugged in since shows too. The service turns on `lists` among the wants until the helper answers, starting the helper for it if it isn't running. The helper answers with the connected output devices and the programs that own an audio session on Windows' default device, which ATC audio's tab offers as the ATC app (`src/features/atc-audio/efb/part.tsx`). The service puts both, with the device in use, in the `core-helper` slice of client state for the EFB app (`HelperSlice` in `src/engines/messages/src/core_helper.rs`).

## Measured

At the desk on 2026-10-23, on our development machine, through `node tools/sim/core-helper.ts person` (`experiments/areas/core/results/2026-10-23-stage-6-session.txt`):

- **With Windows' default switched** from a Focusrite audio interface to NVIDIA Broadcast and back, twice, while a sound played, the helper played on each in turn.
- **With the Focusrite picked, unplugged, and plugged into another USB port,** the helper warned that it "isn't connected, so Dual Input plays on Windows' default device until it is", played on NVIDIA Broadcast meanwhile, and went back to the Focusrite. Those words were a notification of the core's then. Today the warning is the Settings tab's own line above.

## Not built

A microphone setting beside this one, following Windows' default in the same way unless the pilot picks one, would come with the voice phrases, an idea for handing over control by voice, which v1 doesn't build. We decided on 2026-10-16 that both would work this way, since on the wrong microphone a voice handover would fail with no sign of why.

## History

- 2026-11-01: The pilot picked the device in the desktop app, the tray program, which asked the helper for the list, until the EFB app became [Dual Input's one full window](../decisions/why-is-the-efb-app-dual-inputs-one-full-window.md), where a pilot picks a device.
