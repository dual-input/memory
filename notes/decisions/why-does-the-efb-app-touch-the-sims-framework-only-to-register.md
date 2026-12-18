---
title: Why does the EFB app touch the sim's framework only to register?
about: [efb-app]
date: 2026-11-01
rests_on: [how-does-an-app-join-the-sims-efb, can-the-msfs-avionics-framework-run-outside-the-sim]
code: [src/platform/efb-shell/src/register.ts, src/sim-package/pages/efb.tsx]
---

The EFB app uses the MSFS Avionics Framework only to join the sim's EFB, through the copy the EFB already loaded, so a sim update that changes the framework can reach that one step and none of our screens. Everything the app draws is React and our [kit](../../parts/efb-app/kit.md), and none of our pages bundles a copy of the framework, `@microsoft/msfs-sdk`.

The framework is the library Microsoft, Asobo, and Working Title wrote for glass cockpits and tablet apps in the sim. The EFB, the sim's tablet, is built on it, and an app joins the EFB by handing the EFB's API, `EFB_API.use`, a class shaped the way the framework's apps are.

## What registering takes

All of it is in `src/platform/efb-shell/src/register.ts`, the only code of ours that touches the framework:

- **The EFB's global `msfssdk`**, its own copy of the framework, for two things: the `available` subject the EFB reads, made with `Subject.create`, and one `DisplayComponent` whose `render` builds a single empty `div` with `FSComponent`. Once the EFB renders it, React mounts the whole app into that element.
- **The EFB's hooks on that component**, `onOpen` and `onResume`, `onClose` and `onPause`, which tell our app when it comes on screen and when it leaves, so it can give back the keyboard.
- **The members the EFB reads**, as the sim's own apps have them: a name, an icon, a version, and `BootMode` 2, which renders the app as the EFB starts rather than at its first opening, since our code has to run while the EFB is closed, to open the banner and to set active pause.
- **Its own stylesheet**, which the app links as it installs, since the EFB loads none for an app.

The EFB's container and its bus come after our script, so registering tries every 200ms, up to 150 times, until `msfssdk` and `EFB_API.bus` are there.

## Why the EFB's own copy

- **It's what the EFB's apps do.** Of the 12 EFB apps the EFB loaded on our development machine, 11 draw with the global `msfssdk`, Working Title's CIVA among them (read in each app's script as the EFB's document loaded it, 2026-10-25).
- **A second copy would run its own setup inside the EFB.** npm's build assigns `SimVar.GetSimVarValue` at its top level, after the EFB's copy already has (read in `@microsoft/msfs-sdk` 2.3.3, `msfssdk.js`). Working Title's Ground Services app is the one of the 12 that bundles a copy, and does it.
- **Registering takes so little of it** that a sim update changing the framework reaches only `register.ts`. Drawing with it would have reached every screen.
- **The rest needs no sim.** The banner, the tray app's window, and the kit's tests and development pages use no framework but React, so none needs stand-ins for the sim's globals.

## Why the app doesn't draw with the framework

The framework draws with FSComponent, which has no conditional rendering and no keyed list, and our screens are full of parts that come and go. React handled them in the EFB's own document about as fast, so every screen of ours draws with React and our kit instead. [Why our screens draw with React and a kit of our own](why-do-our-screens-draw-with-react-and-a-kit-of-our-own.md) has what we measured.

## What it costs

- **A sim update can still break registering**, and then the app doesn't show in the EFB at all, though none of its screens would need to change.
- **We don't know which version of the framework the EFB's copy is**, so we rely on the few members `register.ts` declares staying put.

## History

- 2026-11-01: Both our pages in the sim drew with the framework's FSComponent (decision 029 of the old record, of 2026-10-09). The banner was to bundle our own copy, pinned to one version, as Working Title ships its avionics, and whether the EFB app could bundle one too was left open, since no run had registered an EFB app drawn with a second copy. Our probe apps registered and drew with the EFB's `msfssdk`.
