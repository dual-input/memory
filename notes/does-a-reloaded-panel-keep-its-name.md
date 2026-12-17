---
title: Check whether a cockpit panel that reloads keeps its name, since the one that hears the aircraft's events is known by it
kind: item
about: [sync/state-sync, sim/html-events]
date: 2026-11-21
type: check
state: new
needs: [sim]
code: [src/platform/clients/src/panels.rs]
---

If it comes back under another name, it goes without the `h-events` module, and no `H:` event is heard until the profile loads again.
