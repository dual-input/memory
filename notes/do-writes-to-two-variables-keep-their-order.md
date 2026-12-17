---
title: Do writes to two variables keep their order?
kind: item
about: [sim/simconnect, sync/engine/writes]
date: 2026-11-10
type: check
status: new
minor: true
needs: [testing]
---

Check whether an aircraft sees a variable's write and an event, or two variables' writes, in the order we sent them.

[Two writes to one variable](how-soon-does-a-write-show-in-the-cockpit.md) keep their order, and so do two events.
A variable goes through SimConnect and an event through our module, so nothing promises those two keep theirs.

The L-1011's fuel pump, a switch and then `H:FUEL`, worked each time we tried it.
