---
title: How does a change reach the other cockpits?
about: [sync]
date: 2026-11-23
code: [src/features/state-sync/core/src/lib.rs, src/platform/cockpit-stream/src/lib.rs]
---

When a pilot moves a switch, their PC reads its new value from the simulator and sends that value to every other PC in the session. Each of those PCs sets its own switch to the value, then reads it back to check that it moved.

Each pilot's PC runs Dual Input's core, the program that does this work. The core knows which controls to watch from the aircraft's profile, a file with an entry for each control that says how to read it and how to write it. A control with no entry doesn't sync.

Say one pilot turns the beacon light on:

1. **The sim reports it.** The pilot's core watches the beacon and gets its new value, 1. It makes no difference whether the pilot used the mouse, a key, or a hardware switch.
2. **The sync engine decides whether to send it.** The engine is the part of the core that makes sync's decisions. It first checks that the value isn't just [one it wrote itself](how-does-the-engine-tell-a-pilots-change-from-its-own-write.md). It sends nothing until preflight, the crew's preparation before the flight, has ended, or while its pilot is out of the flight. Some entries, such as the engine levers and the trim, belong to the pilot flying, so when anyone else moves one, the engine [puts it back](../decisions/why-is-a-following-pilots-change-put-back.md).
3. **The value goes out.** It travels on the [cockpit stream](../../parts/sync/cockpit-stream.md), which carries every cockpit change between the PCs. The stream holds a value for up to 50ms and sends only the newest, so a moving lever sends at most 20 values a second.
4. **The other PCs wait for its turn.** Each message says which earlier messages its sender had already applied, and a PC [applies those first](how-does-the-cockpit-stream-keep-order.md). Messages that arrive bunched up are also [spaced out again](how-are-cockpit-messages-spaced.md).
5. **Each PC checks for a conflict.** If two pilots changed the beacon at the same moment, every PC [picks the same winner](which-of-two-changes-to-one-entry-wins.md).
6. **Each PC writes the value.** The profile says how: set a variable, send an event, flip a toggle only if the beacon is off, or [run a function](how-does-a-write-function-run.md). Some writes [wait for another to land](when-does-a-write-wait.md) first.
7. **Each PC reads the beacon back.** A reading that matches the written value confirms the write, and isn't sent back to the crew. If none matches within 1.5 seconds, the core logs it and tells its pilot "Couldn't sync Beacon". It [doesn't try again](../decisions/why-does-a-write-get-one-attempt.md).

## What travels differently

- **Events.** Some controls have no value to read, only a moment when something happens. Their entries send that it happened, and the other PCs [fire it too](how-does-an-event-entry-sync.md). Events skip the 50ms hold, and any held values go out ahead of them.
- **Presses on cockpit displays.** These cross as presses, on the same stream, so they stay in order with the switches.
- **The aircraft's movement.** Position, attitude, and the yoke, rudder, and toe brakes don't use the cockpit stream. The pilot flying's PC sends them separately.

## When a PC misses changes

A PC whose connection was cut for less than 30 minutes, with its sim and core still running, gets the missed changes [replayed in order](how-does-a-replay-after-a-cut-link-work.md). A PC that joins late or restarts takes the pilot flying's current values in a [catch-up](how-does-a-catch-up-run.md).

## In the code

- `src/features/state-sync` connects the engine to the sim and the stream.
- `src/engines/sync-engine` makes the decisions in steps 2, 5, 6, and 7.
- `src/platform/cockpit-stream` does steps 3 and 4.
- `src/platform/sim-variables` does the reading and writing in the sim.

See also [why changes cross as values](../decisions/why-do-changes-cross-as-values.md).
