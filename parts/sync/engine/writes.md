---
title: The sync engine turns a value into the actions the aircraft needs, in its time and order, and checks that it landed
kind: overview
name: Writes
also: [stepping write, toggle, write function]
date: 2026-12-17
---

A write is Dual Input setting a control in one cockpit to match the other. When one pilot turns the beacon on, the other pilot's PC writes "on" to its own beacon.

Aircraft differ in what that takes. One switch accepts a value, another can only be flipped, and a knob may have to be turned step by step. The [sync engine](../../../parts/sync/engine.md), the part of Dual Input that decides what to send and set, works out the right actions, sends them in order, and checks that the control ended up where it should. The aircraft's profile, the file that lists what syncs, tells it how each control is set.

## How it works

- [How is a write checked?](../../../notes/how-is-a-write-checked.md) Start here.
- [What does each form of write send?](../../../notes/what-does-each-form-of-write-send.md)
- [How does a write function run?](../../../notes/how-does-a-write-function-run.md) It's a script for a control that one command can't set.
- [When does a write wait?](../../../notes/when-does-a-write-wait.md)

## Why it works that way

- [Why does a write get one attempt?](../../../notes/why-does-a-write-get-one-attempt.md) Trying again never helped in tests, and could flip a switch back.
- [Why is a write checked after 1.5 seconds?](../../../notes/why-is-a-write-checked-after-1-5-seconds.md) It leaves the slowest readings plenty of time.
- [Why does a write wait for the first reading?](../../../notes/why-does-a-write-wait-for-the-first-reading.md) A switch is never flipped blind.
- [Why do writes that read the cockpit wait in the engine?](../../../notes/why-do-writes-that-read-the-cockpit-wait-in-the-engine.md)
- [Why does a write function at its limit stop its entry?](../../../notes/why-does-a-write-function-at-its-limit-stop-its-entry.md) A stuck script could cost the pilot the connection.
- [Why does a following machine not warn about the pilot flying's entries?](../../../notes/why-does-a-following-machine-not-warn-about-the-pilot-flyings-entries.md) Its own autopilot moves the trim.

## What was measured

- [How soon does a write show in the cockpit?](../../../notes/how-soon-does-a-write-show-in-the-cockpit.md)
- [How soon does the sim show an autopilot event's effect?](../../../notes/how-soon-does-the-sim-show-an-autopilot-events-effect.md)

Related: [readings](../../../parts/sync/engine/readings.md), which tell the engine whether a write landed, and [why events and presets go as calculator code](../../../notes/why-do-events-and-presets-go-as-calculator-code.md), which is how many writes reach the sim.
