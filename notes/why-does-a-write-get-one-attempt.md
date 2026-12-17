---
title: A write gets one attempt, since every write that landed did so on the first try and a second can do harm
kind: decision
about: [sync/engine/writes]
date: 2026-10-16
rests_on: [how-soon-does-a-write-show-in-the-cockpit]
---

On six aircraft, every write that landed landed on its first try.
The one that didn't, a heading event the A220 ignores, hadn't after three more.
So a retry buys nothing we've seen.

It can cost something: a `toggle` over a lamp that lights late would flip twice, and a function's events would fire again.

A pilot sees the "Couldn't sync" card instead, and moves the control by hand.
