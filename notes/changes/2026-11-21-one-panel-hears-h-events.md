---
title: Only one panel hears `H:` events
about: [sync/state-sync, sim/html-events]
for: [pilots]
date: 2026-11-21
commits: [4907e12d]
code: [src/platform/clients/src/panels.rs]
---

A press on some cockpit buttons could have reached the other pilot twice, depending on the order in which the cockpit's panels loaded. Now it always goes out once.

These buttons tell the cockpit's instruments about a press with a message, an [`H:` event](../../parts/sim/html-events.md). Every panel, a web page that draws some of the instruments, gets that message. So Dual Input runs its listener, a small script called `h-events`, [in one panel only](../decisions/why-does-one-panel-hear-every-h-event.md).

It recognized that panel by the names (keys) of its instruments, but two panels can hold instruments with the same name. If one of the two opened first, both got the listener. Now the `clients` crate, which manages the panels' connections, gives the listener to one panel and to no other while that one is connected. If the panel reloads, it gets the listener back by its own name.

## How it was found

A test on the bench, with simulated panels, failed now and then. It passed whenever neither of the two panels opened first. A new test with only those two, where one always opens first, failed in its one run before the fix.

The Baron 58P has two such panels, each with an instrument named `GNS_DISABLED`. Every `H:` event there would have arrived twice whenever one of them opened first. We read that in the code and never saw it in the sim.

**Watch for:** controls synced through `H:` events that stop syncing after a panel reloads. That would happen if the panel [comes back under another name](../items/does-a-reloaded-panel-keep-its-name.md), which we haven't checked.
