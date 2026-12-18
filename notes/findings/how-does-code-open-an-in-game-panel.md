---
title: How does code open an in-game panel?
about: [sim/in-game-panels]
date: 2026-11-02
evidence: measured
seen_on: [MSFS 2024 SU6, SunRise 12.2.282174.999, Black Square Baron 58P, A2A PA-24]
code: [src/platform/efb-shell/src/sim-window.ts, experiments/areas/interface/ingame/build.mjs]
---

With `Coherent.call("TOOLBAR_BUTTON_TOGGLE", panel, open)`, where `panel` is the ID in the panel's definition and `open` is `true` or `false`. It works from code in two of the sim's pages, the toolbar's and the EFB's, and in none of the others we tried. Closing a panel destroys its page, opening one makes a new page, and `true` on a panel that's already open changes nothing.

An in-game panel is a window an add-on shows over the sim's view during a flight, which the toolbar along the top of the screen opens and closes from its icon ([in-game panels](../../parts/sim/in-game-panels.md)). The call is the same one the toolbar's own buttons make, so it opens a panel as the pilot's click would.

## Where the call works

| Page | What the call did |
| --- | --- |
| The toolbar's | Opened and closed our panel |
| The EFB's, titled "Electronic Flight Bag" | Opened and closed our panel |
| The Baron's tablet, a cockpit gauge's page | Nothing |
| `VLogic`, a page that runs a cockpit's logic | Nothing |
| `mainUi`, the menu's | Can't be made: the page has no `Coherent` |

Seen on MSFS 2024 SU6, SunRise 12.2.282174.999, on 2026-10-04, in the Black Square Baron 58P, through the sim's inspector, with a test panel of ours, p05 (`experiments/areas/interface/ingame/build.mjs`).

A program outside the sim, such as Dual Input's core, can't make the call: `Coherent` exists only inside the sim's pages. The sim's inspector on port 19999 can run it in the toolbar's or the EFB's page, but it's a debugger, not something to ship on.

The toolbar keeps a record of each panel's state, which reads `"Detached"` while one is open and `"Invisible"` while it's closed. For the EFB, which is the toolbar panel `PANEL_EFB`, the call sets that record and shows nothing ([can code open the sim's EFB onto an app?](can-code-open-the-sims-efb-onto-an-app.md)).

## From a package in the Community folder

On 2026-10-09, with two test packages in the Community folder before the sim started and no Build and Mount, both a script in the toolbar's page and an EFB app's code opened the panel and closed it again, 177s and again 279s after Ready to fly (measured on MSFS 2024 SunRise 12.2.282174.999, in the A2A PA-24, `experiments/areas/architecture/results/p08-flight-2026-10-09-17-12-31.txt`). Each call resolved, the toolbar listed the panel `Detached`, and the inspector listed its page. Each close took the page off the inspector's list. [How an add-on gets a script into the toolbar's page](how-does-an-add-on-get-a-script-into-the-toolbars-page.md) says how the first one got there.

Not run: a call during a flight's load, between its start and Ready to fly, and a second flight load in the same run of the sim.

## A first call can go unheard

On 2026-10-04, our toolbar script called `TOOLBAR_BUTTON_TOGGLE` with `true` 3s after it loaded, with no error. After the first Build and Mount the panel stayed closed, and after the next two the pilot saw it open by itself. Why the first call did nothing we never found, so code that opens a panel has to see it open and call again if it isn't.

## Calling on a panel already open, and closing and opening again

Measured from the EFB's page on MSFS 2024 SunRise 12.2.282174.999, on 2026-11-02, with Dual Input's banner:

- **`true` on an open panel** kept the same page, not reloaded, at the same size. So calling `true` again costs nothing.
- **`false`, then `true`,** gave a new page, sized afresh for the window. It did so with the second call 0ms, 150ms, 500ms, and 3s after the first.

So a panel whose page should start over, or whose size should follow a changed window, has to be closed and opened again ([how big can an in-game panel be?](how-big-can-an-in-game-panel-be.md)).

## What closing does to the page

Closing the panel destroys its page, and opening it makes a new one (seen 2026-10-04). Nothing in the page survives a close, so the code that opens a panel and keeps track of it has to live in another page. The page's WebSocket is another matter: the sim doesn't close it when the page goes ([does a page's WebSocket close when the page goes?](does-a-pages-websocket-close-when-the-page-goes.md)).

## After a Build and Mount, a panel serves its first files

An open panel kept running its first `p05.js` after a Build and Mount, and after it was closed and opened again, until `location.reload(true)` was run in its page through the inspector (seen 2026-10-04). The toolbar's page does the same: a Build and Mount gave it a fresh page, holding one copy of our script and none of the flags we'd set in the old one, but the script it ran was the copy from the first build.

So while working on a panel in the sim, reload its page from the inspector to see a new build. [What Build and Mount reloads without a restart](what-does-build-and-mount-reload-without-a-restart.md) covers the rest of a package.

## What Dual Input does with it

The EFB app's code makes the call for the banner, Dual Input's in-game panel, in `toggleBanner` (`src/platform/efb-shell/src/sim-window.ts`). It opens the panel as each flight of a session starts, calls again every 3s until the banner's page connects, and closes and opens it when the sim's window changes ([how the banner's panel opens and closes](../how-it-works/how-does-the-banners-panel-open-and-close.md)). Why the EFB app's code is the one to call is [a decision of its own](../decisions/why-does-the-efb-apps-code-open-the-banner-and-keep-it-open.md).

## Where to check

- The pages the call works in, closing, and the first files: inspector sessions run by hand on 2026-10-04, the toolbar's record of each panel's state, and the pilot's report, with no run file and no screenshots kept.
- The Community folder: `experiments/areas/architecture/results/p08-flight-2026-10-09-17-12-31.txt`, with its `.ndjson` and a folder of screenshots.
- A call on an open panel, and closing and opening again: read through the inspector on 2026-11-02, with no run file.
