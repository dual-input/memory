---
title: "21 of the A220's input events report four times a second with nobody touching anything"
kind: finding
about: [aircraft/a220, sim/input-events]
date: 2026-09-04
evidence: measured
seen_on: ["MSFS 2024, version not recorded"]
---

Measured in fsc-editor (`docs/sim-vars/build/v1-log.md`, "The `B:` subscription is a change feed; the entry below was wrong").

So an entry on one of them would send a change at every tick, which is [why the engine watches for that](why-does-an-entry-the-aircraft-drives-stop-syncing.md).
