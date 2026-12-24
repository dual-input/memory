---
name: EFB app
also: [EFB, tablet app, efb-shell, header, tabs, first-time setup, Settings tab, Traffic tab, ATC audio tab, Figures tab]
date: 2026-12-17
code: [src/platform/efb-shell, src/sim-package/pages/efb.tsx, src/sim-package/pages/parts.ts]
---

The EFB app is what pilots use Dual Input through: an app on the EFB, the tablet in the sim's cockpit. It's where they start a shared flight, see who's in it, and change how Dual Input works for them.

It has five tabs. [Session](efb-app/session-tab.md) is where a pilot hosts a flight or joins one with an invite code, and where the crew get ready to fly. [Traffic and ATC audio](../notes/decisions/what-do-the-traffic-and-atc-audio-tabs-show.md) share one pilot's [AI traffic](traffic.md) and [air traffic control audio](atc-audio.md) with the others. [Figures](../notes/decisions/what-does-the-figures-tab-show.md) is about the figures that show the other pilots, and [Settings](../notes/decisions/what-does-the-settings-tab-hold.md) holds the rest. A [header](../notes/decisions/why-does-the-header-show-only-what-needs-the-pilot.md) above the tabs shows what needs the pilot, and a button to take control of the aircraft stays below them, whichever tab is open. It's [Dual Input's one full window](../notes/decisions/why-is-the-efb-app-dual-inputs-one-full-window.md).

Two smaller pieces sit beside the app. The [banner](efb-app/banner.md) is a panel in the sim that shows what a pilot needs to see while the EFB is closed, and the [tray app](tray-app.md) runs in Windows.

The app is built with React and our own [kit](efb-app/kit.md) of components, and runs in [Coherent GT](sim/coherent-gt.md), the sim's own browser engine, which lacks much of what a current browser supports. What the EFB gives an app, and what it doesn't, is under [the EFB](sim/efb.md). Its frame and the Session and Settings tabs are in `src/platform/efb-shell`, and each other feature adds [a part of its own](../notes/how-it-works/how-does-a-feature-show-itself-in-the-efb-app.md) from its own folder, such as `src/features/avatars/efb` for the Figures tab.

The docs show pilots how to use it, at [docs.dualinput.app/pilots](https://docs.dualinput.app/pilots). Every screen was first drawn as a frame, in the canvas at `experiments/areas/interface/bench/frames.html`, and the calls behind the frames, with what was tried and dropped, are beside it in `stage-11b-calls-pc.md` and `stage-11b-calls-cloud.md`. The notes here say why each screen is the way it is now.
