---
title: Why not replay the session for a late joiner?
kind: decision
about: [sync/catch-up]
date: 2026-10-04
rests_on: []
---

Because replaying everything the crew has done since the start would take too long or go wrong. A pilot who joins mid-flight gets a [catch-up](../parts/sync/catch-up.md) instead: Dual Input sets each control in their cockpit once, to the value it has now in the pilot flying's cockpit.

Replay was a serious option. Every PC records the session anyway, and replaying it is the only way to rebuild things Dual Input can't read, such as the route typed into a flight computer. It was dropped on reasoning, not after a trial.

## What goes wrong with a replay

- **It can't be hurried.** Starting an engine or aligning a navigation system takes the aircraft real time. Sped up, those steps break. At normal speed, the replay takes as long as the flight has.
- **The same presses can give a different result.** The outcome also depends on things the recording doesn't hold, such as weather, random failures, and the navigation database on each PC.
- **It would start in the wrong place.** The replay has to begin where the flight did, at the gate, and then move the aircraft a long way to where the crew is now. Dual Input asks pilots to avoid such moves.
- **It repeats every detour.** If the pilot flying started an auxiliary power unit, stopped it, and started it again, the joiner's aircraft would do all three. A catch-up only starts it once.

## What the joiner gives up

A catch-up covers only what the aircraft's profile, its list of synced controls, can read or count. The page a display shows and the contents of the flight computer can stay different. The banner tells the joiner so when the catch-up ends: "Pages and FMS entries may still differ from" the other pilot's.

## Why a cut link is different

A pilot whose connection drops for less than 30 minutes, with the sim still running, does [get a replay](why-is-a-cut-link-replayed.md). Their cockpit matched the crew's when the link was cut, so only the changes since then are missing, and display pages and flight computer entries are still in place to build on.

A pilot whose sim closed has lost those, so they come back as a late joiner. So does one whose Dual Input core, its program on their PC, [crashed](why-does-a-crashed-core-come-back-as-a-late-joiner.md).

## What's still possible

Replaying only the presses made while parked, such as typing in a route, might work for one aircraft at a time. Nobody has tried it.
