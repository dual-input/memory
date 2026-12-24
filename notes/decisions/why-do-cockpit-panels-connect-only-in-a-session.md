---
title: Why do cockpit panels connect only in a session?
about: [architecture/core/clients]
date: 2026-11-22
rests_on: [which-of-the-sims-pages-hear-the-commbus, can-a-page-in-the-sim-reach-a-program-on-the-same-pc, does-a-flight-load-reset-an-l-variable]
code: [src/platform/panel-bridge/src/bridge.ts, src/platform/panel-bridge/src/start.ts, src/engines/page-client/src/page-client.ts, src/platform/clients/src/panels.rs]
---

Because without one there's nothing for them to do. A pilot may fly every day and with a crew once a week, and on the other days Dual Input should stay out of the cockpit.

A cockpit panel is one of the web pages the sim draws a cockpit's screens and gauges in. Dual Input puts a small script into each, the panel bridge. In a session, when pilots fly together, the bridge connects to the core, the Dual Input program on the PC, and loads the code that shares presses on a display and reads some of the controls.

We decided this on 2026-10-08.

## Outside a session

The bridge still loads, since the sim runs it with every panel. It notes which instruments its panel holds, and hears [the core's announcement](why-do-the-sims-pages-find-the-core-over-the-commbus.md), one short line every 2 seconds that says whether a session is running. That's all it does. It opens no connection, loads none of the features' code, and doesn't watch the pilot's clicks.

## When a session starts

1. The core announces it at once, and every panel connects and says which instruments it holds.
2. Once the aircraft's [profile](../../parts/profiles.md), the file that says what to sync, has loaded, the core tells each panel which code to run.
3. A panel that gets none closes its connection, and stays away until the session ends, the core restarts, or the core calls every panel back.

This happens once for each panel, 20 times in the Baron 58P. In a test with 20 stand-in panels, all had their answer 31ms after the profile loaded. A panel that loads later in the session connects at the next announcement.

When the session ends, the panels disconnect, and the code they loaded stops.

## Which panels stay

- Those with a display the profile lists, for [pointer sync](../../parts/pointer-sync.md), which shares presses on it.
- [One panel to listen for `H:` events](why-does-one-panel-hear-every-h-event.md), the messages a cockpit's buttons send, if anything needs them.
- Those with a gauge that the profile [reads from the inside](../how-it-works/how-does-dual-input-read-a-gauges-own-javascript.md), with `instrument()`.
- Every panel, while someone is writing a profile. The [profile extension](../../parts/profile-extension.md) lists the cockpit's panels for its author, so while it's connected [each panel gets something to run](why-do-all-cockpit-panels-stay-connected-while-authoring.md).

[How a panel gets its code](../how-it-works/how-does-a-cockpit-panel-get-its-panel-modules.md) has the rules.

## What it was chosen over

- **Connecting whenever the core runs,** as our tablet app and the script in the menu do. A pilot needs those two to start a session, but the panels do nothing for it. Every panel would hold a connection through flights with nobody to fly with.
- **Watching an `L:` variable for the session,** a number that everything in the sim can share. The panels did connect that way in a test, within 0.6 seconds. But [a flight load resets such a variable](../findings/does-a-flight-load-reset-an-l-variable.md), so the core would have to write it again after each one.
- **Connecting only the panels a feature needs,** much as YourControls, another shared-cockpit app, does. The core would hear nothing from the others, and couldn't tell whether our bridge had loaded in them.

That last point is why every panel says hello once. Another add-on can replace the same file of the sim's that we load the bridge from, and then none of it runs. If no panel has connected 10 seconds after the profile loads, and the profile needs one, the pilot is told "Cockpit screens aren't syncing".

## What it costs

Little that we've measured: connections in all 16 of the PA-24's panels [cost no frame time we could see](../findings/can-a-page-in-the-sim-reach-a-program-on-the-same-pc.md#what-sockets-in-every-cockpit-panel-cost). So this rule isn't there to save frames, but to keep Dual Input idle when it has no job. The most panels we've had connected at once is the 58P's 20.

## In the code

- `sessionOnly`, set in `src/platform/panel-bridge/src/start.ts`, makes the bridge wait for a session. `hear` in `page-client.ts` acts on it.
- `Bridge` in `src/platform/panel-bridge/src/bridge.ts` loads and stops the code, and closes the connection when none is left.
- `answer_panel` in `src/platform/clients/src/panels.rs` decides what each panel gets.
- The bench's `clients-panels` scenario tests it with 20 panels.

## History

- 2026-11-22: A panel with nothing to run stayed away until the session ended or the core restarted, whoever was connected. The profile extension's list of displays needed every panel, so the core can now call them back.
- 2026-10-17: Panels were also to stay for an instrument that a plugin, code of ours for one aircraft, read or wrote. [v1 builds no plugins](why-does-v1-build-no-plugins.md), and a profile's `instrument()` took that place.
