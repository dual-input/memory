---
title: How does an app join the sim's EFB?
about: [sim/efb]
date: 2026-11-02
evidence: measured
seen_on: [MSFS 2024 SunRise 12.2.282174.999, "MSFS 2024, version not recorded, on 2026-10-25", Black Square Baron 58P on 2026-10-06 and 2026-11-02]
code: [src/platform/efb-shell/src/register.ts, src/sim-package/pages/efb.tsx]
---

An app joins the EFB, the sim's tablet, by handing a class to `window.EFB_API.use` from a script the EFB's own page loads. With `BootMode` 2 its code then runs from the sim's start, in the menu too, with the EFB never opened. With `BootMode` 1 it waits for the pilot's first opening. The EFB loads no stylesheet for an app, so each app links its own.

The class is shaped as the framework's apps are: a name, an icon, a version, an `available` subject, `BootMode`, an install step, and a `render()` that returns the app's view, a component of the MSFS Avionics Framework, the library the EFB is built on. We took the shape from GSX's EFB app (read in fsdreamteam-gsx-efb, `GSX_EFB.js.map`, efb_api 1.0.3) and the SDK's samples. The EFB's container and its bus come up after an app's script loads, so the script has to wait for them before it calls `use`.

## `BootMode` 1 and 2

In the EFB's own code, `registerApp` calls an app's `render()` for `BootMode` 1, which the code calls WARM, and for 2, HOT. Only for HOT does it also run `initAppEntry`, which draws the view, so the view's `onAfterRender` runs as the EFB starts (read in fs-base-efb, `efb_ui/efb_os/efb_os.js`). So code that lives in the view, as an app's usually does, starts at the first opening under `BootMode` 1, and with the EFB under 2:

- **`BootMode` 1:** the EFB registered our app in the menu at 17:39:07, and its socket reached the core at 17:42:37, as the pilot first opened it, 1m44s after Ready to fly. Until then the app showed a screen that said the service wasn't running, which flashed for about a second at that first opening.
- **`BootMode` 2:** the app reached the core in the menu, at the same moment as our script in the menu's page, with the EFB never opened and nothing drawn yet, and its first opening showed its first screen with no flash.

Both were Dual Input's own app, seen on MSFS 2024 SunRise 12.2.282174.999 on 2026-11-02, in the Black Square Baron 58P.

Code at a script's top level, outside the view, runs under either. Our first test app, p09, set `BootMode` 1 and polled from its top level, and it polled every 333ms from the sim's start, in the menu and in the flight, with the EFB closed and never opened (measured on MSFS 2024 SunRise 12.2.282174.999, 2026-10-06, in the Black Square Baron 58P, beside 48 filler apps). That's why we first took `BootMode` 1 to start an app with the sim.

## Closed, an app keeps running

Closing the EFB doesn't pause the app on screen: with the EFB closed after use, p09's app went on polling every 333ms, and when the EFB opened onto it again, its view reported neither `onOpen` nor `onResume`, as it would have coming back from a pause. So nothing tells an app the EFB has closed, and [can code open the EFB onto an app?](can-code-open-the-sims-efb-onto-an-app.md) says how a page tells.

## No stylesheet unless the app links one

The EFB loads no app's CSS. p09's view drew black, and p19's app drew everything unstyled, until it linked its own (measured on MSFS 2024, 2026-10-25, `experiments/areas/interface/results/p19-efb-input-2026-10-25-12-22-00.txt`). The sim's apps add their own link as they install, as Working Title's CIVA does through the EFB API's `loadCss` (read in MSFS 2024's `WTCivaApp.js`) and Navigraph's does in its `install()`. The EFB's page held 16 stylesheets, one for each app's (read through the sim's inspector on SunRise 12.2.282174.999, 2026-11-02), and what the EFB's own stylesheets set around an app is in [what do the sim's stylesheets set around our pages?](what-do-the-sims-stylesheets-set-around-our-pages.md).

## Two apps both called Dual Input

With our test sample, p25, in the Community folder beside the real app, the two, each named "Dual Input" in folders of their own, `DualInputP25` and `DualInput`, didn't both register: the sample did on one sim start and the real app on another, from the same order of scripts (seen on MSFS 2024 SunRise 12.2.282174.999, 2026-11-02). We put that down to the EFB taking whichever registers first. Our own `registerEfbApp` also returns without registering once any app of ours in the page has registered, through `window.DUALINPUT_EFB_REGISTERED`, so which of the two dropped the second isn't settled. Either way, a try of the real package needs the sample out of Community first.

## How soon an app's code is up

- With `BootMode` 2, in the menu, from the sim's start. In one start the app reached the core at the same moment as our menu script, and in the next 18s after it. Both were long before a pilot could open the EFB (measured on MSFS 2024 SunRise 12.2.282174.999, 2026-11-02, in the Baron 58P).
- How long the EFB's container and bus take to come up after the script we didn't measure. Our registering tries every 200ms for up to 30s.

## What Dual Input does with it

Our app registers with `BootMode` 2, since its code has to run with the EFB closed, to open the [banner](../../parts/efb-app/banner.md) in each flight and to hear a click on one of its cards. It links its own stylesheet as it installs, and it waits for the EFB's container and bus, all in `src/platform/efb-shell/src/register.ts`. [Why the EFB app touches the sim's framework only to register](../decisions/why-does-the-efb-app-touch-the-sims-framework-only-to-register.md) says why it registers as it does.

## Where to check

In `experiments/areas/interface/results/`:

- an app's code running with the EFB closed, beside 48 other apps: `p09-crowded-efb-2026-10-06-18-17-46.txt`
- an app with no stylesheet of its own: `p19-efb-input-2026-10-25-12-22-00.txt`

The `BootMode` timings, and the two apps called Dual Input, were read in the sim's inspector and the core's log, with no run file.

## History

- 2026-11-02: Our app set `BootMode` 1, which we took to start an app with the sim, since p09's top-level code had run from the sim's start under it. Its view waited for the first opening, so the app joined the core late and the banner didn't open for a pilot who hadn't opened the app.
