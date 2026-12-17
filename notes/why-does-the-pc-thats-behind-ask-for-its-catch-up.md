---
title: The PC that's behind asks for its catch-up, since only it knows that it needs one
kind: decision
about: [sync/catch-up]
date: 2026-10-16
rests_on: []
code: [src/platform/cockpit-stream/src/lib.rs]
---

If control passes in the middle of a catch-up, the new pilot flying has no way to know that one was running.

Asking whenever a profile loads after preflight also covers, with one rule, a late joiner, a pilot back from a crash, and a profile that arrives after the flight has started.
