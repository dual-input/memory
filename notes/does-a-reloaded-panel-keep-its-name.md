---
title: Does a reloaded panel keep its name?
kind: item
about: [sync/state-sync, sim/html-events]
date: 2026-11-21
type: check
status: new
needs: [testing]
code: [src/platform/clients/src/panels.rs]
---

We know the cockpit panel that hears the aircraft's events by its name.
If it comes back under another name, it goes without the `h-events` module, and no `H:` event is heard until the profile loads again.
