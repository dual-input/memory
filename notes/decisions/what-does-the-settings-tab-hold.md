---
title: What does the EFB app's Settings tab hold, and why?
about: [efb-app]
date: 2026-12-16
rests_on: []
code: [src/platform/efb-shell/src/settings, src/platform/recording/src/lib.rs, src/apps/core/src/recording/writer.rs]
---

The Settings tab holds what a pilot sets once for this PC and seldom changes again, in five sections: the take-control key, the sound's output device, the recordings, Reduce motion, and Dual Input itself, with Start with Windows and the update. What belongs to one feature stays on that feature's tab. Settings exists as a tab because the [EFB app is Dual Input's one full window](why-is-the-efb-app-dual-inputs-one-full-window.md), so what a tray app's settings window would hold is here instead, the recordings with it.

Each section is a heading over a card (`src/platform/efb-shell/src/settings/section.tsx`), in this order (`SettingsPage` in `src/platform/efb-shell/src/settings/settings-page.tsx`).

## Take control

The key or button that takes control of the aircraft, which belongs to take control, the feature, and comes first since a feature's section goes above the platform's own. [How does a pilot take control?](../how-it-works/how-does-a-pilot-take-control.md) has how it works. The docs show binding one in [Who flies](https://docs.dualinput.app/pilots/who-flies#binding-a-key).

## Sound

One choice, "Output device": Windows' default, which follows the pilot from one headset to another, or a device they pick. It's here, and set nowhere else, because it carries every sound Dual Input plays, take control's cues and the shared ATC among them, so one place sets it. The ATC audio tab shows it under the volume, as a row that opens this tab ([the Traffic and ATC audio tabs](what-do-the-traffic-and-atc-audio-tabs-show.md)).

The core's Windows helper, which lists the devices, runs only while something needs it, so the tab asks for the list each time it opens, which also catches a headset plugged in since.

While a device the pilot picked is missing, sound plays on the default, and an amber line under the choice names it: "Not connected, so sound is playing on" the default's name. That lights the tab's amber dot, so a pilot sees it from every page. A device counts as missing only when neither its ID nor its name is found, since a USB headset plugged into another port may get a new ID.

## Recordings

Each time the core starts, usually with the sim, it begins a run, and keeps the run's log and a full recording of everything Dual Input did. This section is where a pilot finds them:

- **How much space the runs take**, beside the heading, as "340 MB of 1 GB". When the runs pass 1 GB, the oldest go first.
- **Each run, newest first**, by when it started, in the pilot's own time ("Today, 14:02", or "Oct 20, 14:02"), with its size, and buttons to open its folder or delete it. Delete asks first.
- **The run in progress**, marked "Recording", can be opened but not deleted, since a pilot reporting a problem now needs it.
- **A recording that stopped**, on a drive with under 1 GB free or a write that failed, says so at the top of the card. Nothing else tells the pilot.
- **Opening a folder** shows "Opened in File Explorer, on your desktop", since Explorer opens behind the sim, where a pilot in VR won't see it.

A line under the card says what a run keeps, and that a report starts with the run's `log.txt`, sent on our Discord, with the full recording only if we ask for it. Its link opens our Discord through the core, as [the header's line](why-does-the-header-show-only-what-needs-the-pilot.md#the-line-to-our-discord) does. The docs show the steps in [Send a bug report](https://docs.dualinput.app/send-a-bug-report).

### Why no button marks the moment

The app has no button that marks the moment a problem happened. Every input is recorded with its time, so a pilot's rough idea of when still finds it. The core's `recording.mark` command, which writes the moment into the run's log, stays for a later button, with nothing sending it (`src/platform/recording/src/lib.rs`).

## Motion

Reduce motion, off at first: "No fades or slides, here or on the banner". The sim drew the EFB's page at 15 frames a second, half the rate of its other pages (measured on MSFS 2024 1.9.21, at Free flight's world map, 2026-11-01, `experiments/areas/interface/results/p24-efb-scale-press-2026-11-01-16-49-26.txt`), so a 120ms fade is about two frames and can read as a glitch, and some pilots don't like transitions at any rate. It's a section of its own, with the only icon that leads a row on this tab, so a pilot the motion bothers finds it at a glance.

## Dual Input

The tray app, the program in the Windows tray that starts the core and installs updates, holds both of these, so the EFB app reads them from it [directly](why-does-the-efb-app-talk-to-the-tray-app-directly.md). With no tray app running, the switch doesn't show and the version has no state beside it.

**Start with Windows**, on at first. With it off, an amber line says what the pilot loses: they'll have to open Dual Input from the Start menu for each flight, some features can break in some aircraft if it starts too late, and with no automatic updates one may turn up just as they're about to fly. The tray app's own window says the same under its switch. A pilot who turned Dual Input off in Windows' own list of startup apps overrides it, so the switch then reads off, can't move, and says where to turn it back on, since only Windows can undo that.

**The version**, with the update's state under it: "Up to date", with when it last checked, and Check now; checking; downloading, with how far and a bar; or what failed, with Try again.

A new version grows a box under it, "Dual Input 1.0.3 is available", the same whether the release has been found, is downloading, or is downloaded, since to the pilot those are one thing:

- **Outside a session** it says "Close the sim to install." over Install and restart. That asks "Restart the sim?" first, since it ends any flight, and then the tray app downloads whatever hasn't downloaded, closes the sim, installs, and starts the sim again.
- **In a session** it says "Install it when you're not in a session.", with no button, since the restart would take the pilot out of it.

The header's update row, outside a session, opens this tab and scrolls to the box.

## What stays elsewhere

- **The name and the figure's color** are on the Figures tab, with the figure they're for.
- **Sharing, the ATC app, and the ATC volume** are on the Traffic and ATC audio tabs, beside what they explain.
- **Quit** is only in the tray. We weighed one here and left it out.
- **A microphone** comes later, after version 1, with the voice phrases planned for then.
- **The list of relay servers** isn't a setting: it ships with each release.

## Left open

- Whether the core should zip a run's folder for a report, which for now opens in File Explorer.
- A way to turn off an aircraft's plugin, which we skipped in the design for now.

## History

- 2026-12-16: Four sections, with no Motion. Reduce motion joined as a section of its own.
