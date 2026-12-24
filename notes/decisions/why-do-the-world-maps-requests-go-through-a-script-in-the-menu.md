---
title: Why do the world map's requests go through a script in the menu?
about: [sim/menu, efb-app/session-tab]
date: 2026-10-25
rests_on: [which-of-the-sims-pages-can-make-the-world-maps-requests, how-does-a-package-get-a-script-into-the-sims-menu, how-does-code-set-up-a-flight-on-the-world-map]
code: [src/platform/sim-service/src/menu.rs, src/sim-package/pages/menu.ts, src/sim-package/pages/world-map.ts]
---

Because the EFB's page can't make them, and the menu's page can. So the EFB app's aircraft picker and its Join send a command to the core, which hands each of the world map's requests to our script in the sim's menu page, `mainUi`, and passes its answer back. That script, the menu script, gets there through the copy of the sim's BlurPage that our package ships.

The world map is Free flight's screen in the sim's [menu](../../parts/sim/menu.md), where a pilot sets up a flight: the aircraft, its livery, where it starts, and then Fly. The [aircraft picker](../how-it-works/how-does-the-aircraft-picker-load-an-aircraft.md) selects an aircraft there, and Join, on the [Session tab](../../parts/efb-app/session-tab.md), sets up a following pilot's flight there. Both are the world map's own requests to its store.

We decided it on 2026-10-25, while weighing a Dual Input whose only window is its EFB app, which it [became](why-is-the-efb-app-dual-inputs-one-full-window.md) the same day. The picker took the same path on 2026-11-17, when its load, which had been refused until then, was built on the menu script's aircraft request.

## Why

- **The EFB's page has no store.** Its `engine.call` refuses the store's requests as "requestData not bound", the same requests sent with `engine.trigger` change nothing, and the airport search answers it nothing, while `mainUi` made every request ([which of the sim's pages can make the world map's requests?](../findings/which-of-the-sims-pages-can-make-the-world-maps-requests.md)).
- **The toolbar's page has the store, but no add-on's script there at the world map.** It chose a stand, and an airport by its world location, but at the world map it had loaded only the sim's own scripts, and the airport search answered only `mainUi`. Join's spot goes through that search today, with the pilot flying's coordinates in it.
- **The atlas page, the world map's own, has the store too,** and no run has tried a script of an add-on's in it, or found a way to bring one there.
- **`mainUi` takes our script, and from it the requests run end to end.** Our BlurPage copy brings the menu script in from the first screen ([how does a package get a script into the sim's menu?](../findings/how-does-a-package-get-a-script-into-the-sims-menu.md)), and from there it has run a whole join from a closed sim to Ready to fly ([can a script in the menu take the sim to Ready to fly?](../findings/can-a-script-in-the-menu-take-the-sim-to-ready-to-fly.md)).

## How it runs

1. A press in the EFB app sends the core a command: `go-to.join` for Join, `profiles.pick` for the picker. Any client could send the same, so the EFB app's buttons work as any client's would.
2. The feature's unit in the core asks the sim service for each request, one at a time (`world_map` in `src/platform/sim-service/src/calls.rs`).
3. The sim service sends it to the menu script's socket, with a number for the call (`world_map_for` in `src/platform/sim-service/src/menu.rs`). With more than one menu script connected it takes the newest, since a page's socket can stay open after its page has gone ([does a page's WebSocket close when the page goes?](../findings/does-a-pages-websocket-close-when-the-page-goes.md)). With none, the request fails at once.
4. The menu script makes the request in `mainUi`, as the world map's own code makes it, waits for the store to read back the departure, its start, or the aircraft where it set one, and answers done, no match, or failed with why (`run` in `src/sim-package/pages/world-map.ts`). The core passes the answer to the unit that asked.
5. If the menu script's socket closes, every request it holds fails, so nothing waits for good.

The menu script also tells the core which page is up, as its socket joins and at each change (`src/sim-package/pages/menu.ts`), which is how the core knows the pilot is at the world map ([can code in the menu tell which page is up?](../findings/can-code-in-the-menu-tell-which-page-is-up.md)).

What Join asks for, and in what order, is in [how Join sets up a joiner's flight](../how-it-works/how-does-join-set-up-a-joiners-flight.md).

## What it was chosen over

- **The EFB app making the requests from its own page.** It can't.
- **A script in the toolbar's page, brought in by the banner's toolbar icon.** None is there at the world map, and the search, which Join's spot needs, didn't answer that page.

## What it costs

- **Our package keeps a copy of BlurPage,** with all that comes with it, chiefly that a sim update can leave it behind until our next release ([why does our package ship a copy of the sim's BlurPage?](why-does-our-package-ship-a-copy-of-the-sims-blurpage.md)).
- **No menu script, no Join and no picker.** There's no other path, so Join shows disabled with "Looks like something broke Join (perhaps a sim update, or corrupted Dual Input installation).", and the picker's load is refused. The core can't tell why the script is missing, only that none is connected (`NoScript` in `src/engines/messages/src/go_to.rs`).
- **Both need the core,** which the EFB app needs for everything else anyway ([what the EFB app shows without the core](what-does-the-efb-app-show-without-the-core.md)).
- **Both work only at the world map,** since that's where the requests mean anything. A pilot in a flight ends it first.
- **Each request takes a trip through the core,** whose added time we haven't measured. Most steps wait on the store's read-back anyway, which took 24ms to 330ms for the requests p20 timed.
