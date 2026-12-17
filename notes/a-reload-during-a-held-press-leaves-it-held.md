---
title: Reloading a profile mid-press leaves the button down
kind: item
about: [sync/engine/writes]
date: 2026-12-02
type: bug
status: later
minor: true
---

Reloading a profile while one of its writes waits drops the rest of that write.
The actions after a `wait()` live in the engine, which goes with the profile.
A push whose release comes after the wait leaves the button down until someone presses it.

It takes an author saving their profile in those few hundred milliseconds.
Noted as a known limit when `wait()` was built.
