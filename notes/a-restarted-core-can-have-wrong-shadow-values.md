---
title: Shadow values can be wrong after a core restart
kind: item
about: [sync/engine/shadow-values, sync/catch-up]
date: 2026-11-24
type: bug
status: later
minor: true
---

A shadow value is wrong if either pilot turned that control while the core was down.
The restarted core takes the flying machine's value and turns nothing, since nothing in the aircraft can be read.

Worse when it comes back alone, or when both pilots' cores restarted: there's no flying machine to take it from, so each shadow starts at its default, and a joiner's catch-up then copies it.

The user took both as known limits on 2026-11-24, since a crash is a bug to fix.
No published profile counts a control as of 2026-12-15.
