---
title: Why do the sim's pages find the core over the CommBus?
about: [architecture/core/clients, sim/commbus]
date: 2026-10-08
rests_on: [which-of-the-sims-pages-hear-the-commbus, can-a-page-in-the-sim-reach-a-program-on-the-same-pc, which-of-the-sims-pages-can-read-an-l-variable, does-a-flight-load-reset-an-l-variable]
code: [src/platform/sim-service/src/announce.rs, src/engines/page-client/src/sim-env.ts, src/engines/page-client/src/page-client.ts]
---

Because it's the one way we found for a program outside the sim to reach every page we use, in the menu and in a flight. The pages are Dual Input's screens and scripts inside the sim: the app on the cockpit's tablet, the banner, a script in the main menu, and our code in each cockpit panel. The core is the Dual Input program that runs beside the sim on each pilot's PC, and each page has to find it before it can do anything.

The [CommBus](../../parts/sim/commbus.md) is the sim's own channel for messages. On it, the core announces the port it can be reached on, and whether a session is running. A page that hears this opens a WebSocket, a direct connection, to that port on the same PC. Everything else goes over the WebSocket. [How a page finds and joins the core](../how-it-works/how-does-a-page-in-the-sim-find-and-join-the-core.md) has the details.

We decided this on 2026-10-08.

## Why the core announces itself

The other way around, each page would ask over the CommBus where the core is. Announcing is surer:

- **A page's question can get lost.** In our test the toolbar's page asked before its listener was ready, and the question [never arrived](../findings/which-of-the-sims-pages-hear-the-commbus.md).
- **It doesn't matter who starts first.** The core announces itself every 2 seconds, so a page that was there before it hears the next one.
- **A restarted core is found the same way.** It announces its new port, and the pages move to it.

The announcement also goes out at once when a session starts or ends, since [cockpit panels connect only in a session](why-do-cockpit-panels-connect-only-in-a-session.md). It goes over the connection to the sim that the core's shared services hold, and starts as soon as that opens.

## Why a WebSocket carries the rest

- **It goes to one page.** A CommBus message reaches every page that listens for its name. With the whole session on it, every page would have to sort through every message. FS Copilot, another shared-cockpit app, sent its clicks that way, and every cockpit panel read each one.
- **We know what it costs.** Every page we tried [could open one](../findings/can-a-page-in-the-sim-reach-a-program-on-the-same-pc.md), and one in each of 16 cockpit panels cost no frame time we could measure. How much a program can send over the CommBus, nobody has measured.

## What it was chosen over

| Option | Why not |
| --- | --- |
| Putting the port in an `L:` variable, a number that everything in the sim can share. This was the design we were testing | The menu's page [can't read one](../findings/which-of-the-sims-pages-can-read-an-l-variable.md), and a flight load [set ours back to 0](../findings/does-a-flight-load-reset-an-l-variable.md) |
| A fixed port, or a few that the pages try in turn | Another program could take a fixed port first. FS Copilot's panels try five ports and take whichever program answers first, which is one reason its tests can't run beside a live sim |
| The CommBus for everything | Every page would read every message, and its limits are unknown |

FS Copilot had turned down announcing its port on the CommBus, because if the bus fails, the WebSocket is never found. Its messages went through a module of its own inside the sim. Ours go through the core's own connection to the sim, and without that the core has nothing to work with anyway.

## What it costs

- **Up to 2 seconds** before a new page hears the core.
- **The menu's page needs a detour.** It lacks the documented way to listen, so our script there [uses the sim's internal one](../findings/which-of-the-sims-pages-hear-the-commbus.md#the-two-routes-a-page-hears-by), which a sim update could change.
- **Only a core connected to the sim is heard.** Our other programs outside the sim hold no connection to it, so they can't hear the CommBus, and [read the port from a file](why-do-programs-outside-the-sim-find-the-core-through-a-port-file.md) instead. A developer's core that runs against a stand-in for the sim shouldn't reach the real sim's pages, which is what we want, though we haven't tried it.
- **One sim should have one core.** With two, the pages would follow whichever announced last, by the code (`hear` in `page-client.ts`).

## In the code

- `announce_now` in `src/platform/sim-service/src/announce.rs` sends the announcement, with `SimConnect_CallCommBusEvent`, to JavaScript only. `ANNOUNCE_EVERY` is the 2 seconds.
- `listen` in `src/engines/page-client/src/sim-env.ts` hears it, by whichever way the page has.
- The announcement's name, `DUALINPUT_CORE_ANNOUNCE`, is in `src/engines/messages/src/clients.rs` and again in `page-client.ts`, so change both together.
