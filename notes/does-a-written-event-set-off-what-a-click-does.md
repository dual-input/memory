---
title: Check whether an event we write sets off the same side effects as a click, in the Bonanza with its flight director off
kind: item
about: [sync/engine/events, sim/key-events]
date: 2026-12-13
type: check
state: new
needs: [sim]
---

Write `K:AP_MASTER` and watch for `K:TOGGLE_FLIGHT_DIRECTOR`.
Its click fires both, and a block that runs twice a second turns the director on once the autopilot engages.

If a written event sets nothing off, [`ignore`](how-does-ignore-work.md) on the receiving PC only costs the pilot a press within 1s.
