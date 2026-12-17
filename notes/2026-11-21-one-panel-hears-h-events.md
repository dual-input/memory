---
title: Only one panel hears `H:` events
kind: change
about: [sync/state-sync, sim/html-events]
date: 2026-11-21
commits: [4907e12d]
code: [src/platform/clients/src/panels.rs]
---

The `h-events` module goes to one cockpit panel, where two panels with the same instrument key could both get it.

It showed as a bench scenario that failed now and then: it passed whenever neither of the two panels opened first.
With only those two panels, it failed every time.

In the 58P, every `H:` event would have arrived twice whenever one of its two `GNS_DISABLED` panels opened first (read in the code, not seen).

**Watch for:** `H:` entries that stop syncing after a panel reloads, if it [comes back under another name](does-a-reloaded-panel-keep-its-name.md).
