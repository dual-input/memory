---
title: When does the C172's autopilot report a held press?
kind: item
about: [aircraft/c172, sync/engine/events]
date: 2026-12-02
type: check
status: new
minor: true
needs: [testing]
---

Check whether it reports a held button while it's held or at its release.

The KAP 140's long press of BARO, written as a push, a wait, and a release, fires `H:KAP140_Long_Push_BARO`.

[A token lasts until 1s after the release](how-does-an-event-entry-sync.md), which is right either way.
Knowing would say whether it has to.
