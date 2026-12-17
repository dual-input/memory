---
title: An entry the pilot flying owns can drift unnoticed
kind: item
about: [sync/engine/readings]
date: 2026-10-13
type: bug
status: later
minor: true
---

When the aircraft changes such an entry by itself, nothing catches it while flying.
[The test for a driven entry](when-does-an-entry-stop-syncing.md) looks at shared entries and events only, since a hand on a throttle would trip it otherwise.
Such an entry is sent 20 times a second and put back on every other PC, until its author notices it in the extension.

It's been a known limit since the design.
A value that drifts slowly can take a [tolerance](how-does-a-tolerance-work.md).
