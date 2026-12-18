---
title: Can code open the sim's EFB onto an app?
about: [sim/efb]
date: 2026-10-06
evidence: measured
seen_on: [MSFS 2024 SU6, SunRise 12.2.282174.999, Black Square Baron 58P]
code: [src/platform/efb-shell/src/sim-window.ts]
---

Yes, from code in the EFB's own page: `Coherent.call("TOGGLE_EFB")` puts the EFB on screen, and `engine.trigger("OPEN_BY_KEY", app, "", "")` then opens it onto the app with that internal name, wherever the app sits among the EFB's apps. `TOGGLE_EFB` also closes an open EFB, so the code first checks whether it's open, from a class on the EFB's action bar, since nothing else tells it.

So an app can open the EFB onto itself, as Dual Input's does when a pilot clicks one of the [banner](../../parts/efb-app/banner.md)'s cards.

## What put the EFB on screen

| Call | From | What it did |
| --- | --- | --- |
| `Coherent.call("TOGGLE_EFB")` | An in-game panel's page of ours, and the EFB's own page | Opened a closed EFB, and closed an open one |
| `Coherent.call("TOOLBAR_BUTTON_TOGGLE", "PANEL_EFB", true)` | The panel's page, and the toolbar's | Set the toolbar's record of the EFB to `"Detached"`, and showed nothing |
| `LaunchFlowEvent("UI_EFB_OPEN", "")` and `LaunchFlowEvent("UI_EFB_OPEN_PAGE", "", app, page)` | The panel's page, and the toolbar's | Nothing |
| ChasePlane's `document.querySelector("ui-panel").m_listener.setPanelOpened(id, true)` | The panel's page, and the toolbar's | Nothing |

`TOGGLE_EFB` is the call behind the toolbar's own EFB button, `ToolBarListener.toggleEFB` (read in fs-base-ui, `html_ui/Global/lib.js`). The flow events are what the sim's own interface uses to open the EFB onto a page (read in fs-base-ui, `html_ui/Global/pkg/base.bundle.js`, and in the Atlas app's `AtlasApp.js`). The EFB is the toolbar panel `PANEL_EFB`, and its page, titled "Electronic Flight Bag", stays loaded while the EFB is closed. How the Tab key opens it we didn't look into. These were seen on MSFS 2024 SU6 on 2026-10-04, in the Black Square Baron 58P, through the sim's inspector, with no run file.

## What opened an app

- **`OPEN_BY_KEY`, fired in the EFB's page.** The EFB's page opens an app when it hears `OPEN_BY_KEY(app, page, args)` (read in fs-base-efb, `html_ui/efb_ui/efb_os/efb_os.js`), and `engine.trigger` runs the page's own handlers before it reaches the sim (read in the menu's `coui://html_UI/JS/AsoboCoherent.js`), so code in that page can fire it. Our test app p09, among 61 apps in all, 48 of them fillers, and drawn on neither the dock nor the app list's first page, opened onto itself from every state (measured on MSFS 2024 SunRise 12.2.282174.999, 2026-10-06, in the Baron 58P):

  | The EFB | The steps | What the app heard |
  | --- | --- | --- |
  | Closed, never opened | `TOGGLE_EFB`, then `OPEN_BY_KEY` | `onOpen` and `onResume`, 640ms after the steps went out |
  | Open on another app | `OPEN_BY_KEY` alone | `onResume`, after 385ms |
  | Closed after use, with our app still the current one | `TOGGLE_EFB`, then `OPEN_BY_KEY` | Nothing, though the view got the page key and showed |

  We fired `OPEN_BY_KEY` from no page but the EFB's.
- **Pressing an app's button with mouse events.** Mouse events sent to GSX's button on the dock switched the EFB to GSX, and on iniJetways in the home page's app list to it, while the EFB was closed. The list pages, so an app off its first page needs paging first (seen on MSFS 2024 SU6, 2026-10-04).
- **Not the EFB's own service.** The EFB opens an app through `efbViewService.openApp(name)`, which no global exposes, and an app is handed the EFB's bus, settings, notification manager, and onboarding manager, but not that service (read in `efb_os.js`, `EFBViewService` and `Container.use`).

Before `OPEN_BY_KEY`, a stand-in for an app, put into the EFB's page through the inspector, ran the whole chain a click on a notice would: a click on our panel raised an `L:` variable, the stand-in polled it every 200ms, called `TOGGLE_EFB` if the EFB was closed, and pressed GSX's dock button. An EFB open on Atlas switched to GSX, and one closed after use opened onto it, the button pressed 73ms to 240ms after each of five clicks (seen on MSFS 2024 SU6, 2026-10-04).

## How a page tells whether the EFB is open

- **The EFB's action bar,** `.panel-ui-actions`, carries the class `panel-ui-actions--hidden` exactly while the EFB is closed. That's the only sign we found.
- **Not the toolbar:** with the EFB opened by Tab, the toolbar still listed `PANEL_EFB` as `"Invisible"`.
- **Not the app's view:** closing the EFB doesn't pause the app on screen, so its view hears nothing ([how an app joins the EFB](how-does-an-app-join-the-sims-efb.md)).

A first version of the chain called `TOGGLE_EFB` from our panel's page, which can't see the action bar, and closed an EFB that was already open.

## What Dual Input does with it

The EFB app opens the EFB onto itself in `openEfb` (`src/platform/efb-shell/src/sim-window.ts`): `TOGGLE_EFB` only while the action bar says the EFB is closed, then `OPEN_BY_KEY` with our app's internal name 300ms later. [Where a click on the banner opens the app](../how-it-works/where-does-a-click-on-the-banner-open-the-app.md) says how a click gets there.

## Where to check

`experiments/areas/interface/results/p09-crowded-efb-2026-10-06-18-17-46.txt`, with its screenshots beside it, for `OPEN_BY_KEY`. The calls of 2026-10-04 were inspector reads, screenshots, and the pilot's report, with no run file.
