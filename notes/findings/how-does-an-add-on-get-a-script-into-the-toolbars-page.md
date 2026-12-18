---
title: How does an add-on get a script into the toolbar's page?
about: [sim/in-game-panels, sim/pages]
date: 2026-10-25
evidence: measured
seen_on: [MSFS 2024 SU6, SunRise 12.2.282174.999, ChasePlane 2026.39.1.16, Flow Pro 26.33.5, Black Square Baron 58P, A2A PA-24]
code: [src/sim-package/pages/banner-icon.svg, experiments/areas/interface/ingame/build.mjs]
---

Through its panel's toolbar icon. The toolbar copies each icon's SVG into its own page, so an icon holding `<img src onerror="…">` runs that handler there, and the handler adds the add-on's script to the page's `<head>`. It's a trick, not a sim feature, and we saw it load a script only in a flight, from the flight's load on, and not in the menu or on the world map.

The toolbar is the row of buttons along the top of the screen in a flight, one for each in-game panel, the windows add-ons show over the sim's view ([in-game panels](../../parts/sim/in-game-panels.md)). Its page, `Global/Panel.html`, is one of the two whose code can open and close those panels ([how does code open an in-game panel?](how-does-code-open-an-in-game-panel.md)), which is what a script there is for.

## Parallel 42's method

On MSFS 2024 SU6, on 2026-10-04, the toolbar's page held scripts from four add-ons' `InGamePanels` folders, such as ChasePlane's `P42ChasePlane_worker.js` and FS Reborn's `toolbar_bridge.js`, and none of the sim's own files names them. ChasePlane's icon shows how (read in p42-util-chaseplane 2026.39.1.16, `HTML_UI/icons/toolbar/P42_PANEL_CHASEPLANE.svg`):

- The icon is an SVG, and the toolbar inlines it into its own page rather than showing it as a picture.
- Inside it, an `img` with an empty `src` fails as soon as it's drawn, and its `onerror` appends ChasePlane's script to the toolbar's `<head>`.
- ChasePlane's overlay icon also opens the overlay from there, which is how the overlay opens with no click.

Parallel 42 publish the method under the MIT licence as [parallel42/msfs-toolbar-interop](https://github.com/parallel42/msfs-toolbar-interop). Each of their packages also ships `html_ui/pages/ToolBar/toolbar_interop.js`, a file in the sim's toolbar folder that the sim itself doesn't ship, and ChasePlane's `window.p42_chaseplane_core` lives in the toolbar's page. Their scripts wait on the events `TOOLBAR_READY`, `TOOLBAR_CONNECTED`, and `toolbar_attached` (read in p42-util-chaseplane 2026.39.1.16 and p42-util-flow-pro 26.33.5).

The sim's menu takes a script by the same kind of hidden image, put into a copy of one of its components instead of an icon ([how does a package get a script into the sim's menu?](how-does-a-package-get-a-script-into-the-sims-menu.md)).

## The icon's path in 2024

MSFS 2024 looks for a panel's icon in `html_ui/icons/toolbar/`. Our test panel p05 first put it where the 2020 template we copied does, `html_ui/Textures/Menu/toolbar/`, and its toolbar button came out blank. At the 2024 path, with the same `img` as ChasePlane's, the icon loaded our script, `p05-toolbar.js`, into the toolbar's page (`experiments/areas/interface/ingame/build.mjs`).

## When the script loads, and where it doesn't

| When | What we saw |
| --- | --- |
| Straight after a Build and Mount | Loaded, with no flight reload (2026-10-04) |
| A flight's load, from the Community folder | Loaded about when `FLIGHT_START` and `RTC_START` came, 58s before Ready to fly (2026-10-09, in the A2A PA-24) |
| The main menu, on the sim's first visit | Loaded nowhere: in the menu the toolbar draws no panel buttons (2026-10-06) |
| Back in the menu after a flight | Still in the toolbar's page from the flight (2026-10-06) |
| Free flight's world map | Not there: the toolbar's page had loaded only the sim's own 14 scripts, with ChasePlane installed too (2026-10-25) |

All on MSFS 2024 SunRise 12.2.282174.999. So a script that has to run on the world map, as Dual Input's requests there do, can't come in this way ([why the world map's requests go through a script in the menu](../decisions/why-do-the-world-maps-requests-go-through-a-script-in-the-menu.md)).

A Build and Mount gave the toolbar a fresh page, holding one copy of our script and none of the flags we had set in the old one, but the script it ran was the first build's. The page keeps serving its first files, as a panel's does.

## Reaching the CommBus from there

The CommBus is the sim's message bus, which its pages use to talk to each other. Our toolbar script, loaded at a flight's load, found neither `RegisterCommBusListener` nor `RegisterViewListenerT` with `Coherent` defined yet, so it took the CommBus through `ADD_VIEW_LISTENER` itself. `Coherent.call` worked when it later opened the panel (measured 2026-10-09, `experiments/areas/architecture/results/p08-flight-2026-10-09-17-12-31.txt`). [Which of the sim's pages hear the CommBus](which-of-the-sims-pages-hear-the-commbus.md) covers the rest.

## What a script there can do

- **Open a panel with no click.** Ours called `Coherent.call("TOOLBAR_BUTTON_TOGGLE", "PANEL_CROSSCHECK_P05", true)` 3s after loading. The panel stayed closed after the first Build and Mount, and opened by itself after the next two (2026-10-04).
- **Read whether the sim is in VR.** ChasePlane keeps its full-screen overlay closed in VR, reading `globalVars.vrMode` in the toolbar's page (read in p42-util-chaseplane 2026.39.1.16, `HTML_UI/icons/toolbar/P42_PANEL_CHASEPLANE_OVERLAY.svg`).

## Why it isn't a sim feature

It rests on the toolbar inlining an icon's markup and running what's in it, which no SDK page we found describes, and a sim update could stop it.

## What Dual Input does with it

Nothing: Dual Input ships no toolbar script. The banner's icon, `src/sim-package/pages/banner-icon.svg`, is plain shapes. The EFB app's code opens the banner instead, since its page can make the same call, and it's ours anyway ([why the EFB app's code opens the banner](../decisions/why-does-the-efb-apps-code-open-the-banner-and-keep-it-open.md)).

## Where to check

- The four add-ons' scripts, the icon's path, and the first loads: inspector reads of the toolbar's page on 2026-10-04, with no run file.
- The Community folder: `experiments/areas/architecture/results/p08-flight-2026-10-09-17-12-31.txt`.
- The menu: `experiments/areas/interface/results/p10-menu-package-2026-10-06-17-55-26.txt` and `-18-20-50.txt`.
- The world map: `experiments/areas/interface/results/p20-efb-go-to-2026-10-25-13-36-25.txt`.
