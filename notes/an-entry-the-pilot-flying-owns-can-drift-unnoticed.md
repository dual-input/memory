---
title: An entry the pilot flying owns that the aircraft changes by itself is never caught while flying
kind: item
about: [sync/engine/readings]
date: 2026-10-13
type: bug
state: later
---

[The test for one](when-does-an-entry-stop-syncing.md) looks at shared entries and events only, since a hand on a throttle would trip it otherwise.
Such an entry is sent 20 times a second and put back on every other PC, until its author notices it in the extension.

It's been a known limit since the design.
A value that drifts slowly can take a [tolerance](how-does-a-tolerance-work.md).
