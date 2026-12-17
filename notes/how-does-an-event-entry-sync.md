---
title: How does an event entry sync?
kind: how it works
about: [sync/engine/events]
date: 2026-12-02
code: [src/engines/sync-engine/src/events.rs, src/engines/sync-engine/src/runs.rs]
---

When an [event entry](../parts/sync/engine/events.md) fires in one pilot's cockpit, Dual Input sends the entry's key to the other pilot's PC, which carries out the entry's `write` there.
The firing's value goes along if it had one.

## On the PC where it fired

1. Dual Input hears what the entry's `on` names:
   - a `K:` event, one of the sim's key events;
   - a `B:` input event, which belongs to one of the aircraft's controls;
   - an `H:` event, which goes to the cockpit's JavaScript displays;
   - a variable (`L:`, `Z:`, or `O:`) that works as a pulse, where each rise from 0 counts as one firing, with the value it rose to. Dual Input reads it once a frame, so it can miss a pulse that comes and goes within a frame.
2. The sync engine checks that the report is a new press, and not [a second report](how-is-an-input-event-reported-twice-filtered.md), the result of Dual Input's own write, or an event [the profile ignores](how-does-ignore-work.md).
3. The firing goes out at once. Any state changes still waiting to be sent go first, so the other cockpit gets everything in the order it happened.

## On the other PC

1. The firing waits until everything it depends on has been applied. It also keeps the sender's timing: if it arrives too soon after that sender's last message, it waits out the rest of the gap, up to 2s.
2. The sync engine leaves a token, described below, and carries out the entry's `write`.
3. If the `write` takes several frames, such as a push, a wait, and a release, later messages wait until its last action has gone. The exception is when the sender's next message is a new firing of the same entry, which replaces the write at once, so the actions it had left never go.

An event entry's `write` is a name, [with or without a calculation](what-does-each-form-of-write-send.md#a-name-with-a-calculation), or a function. It can't be a `toggle` or a map of `inc` and `dec` steps, because those compare the cockpit with a wanted value, and an event has none.

## The token

Repeating a press usually makes the sim report that press on the second PC too.
Without a guard, the second PC would send it back as its own pilot's press, and the two PCs could pass it back and forth for good.

So each time the sync engine carries out a firing, it leaves one token for the name in the entry's `on`.
The next report of that name uses up the token and isn't sent.
This works even when `write` names something else, such as an entry that listens for an `H:` event and writes a `B:` one.
Only that name gets a token. Anything else the write sets off needs [`ignore`](how-does-ignore-work.md).

A token lasts while the write runs and for 1s after its last action:

- It has to end, because some aircraft never report the event, and a leftover token would swallow the pilot's next real press.
- It has to outlast the write, because an aircraft might report a held button only when it's released.

If an aircraft always reports later than that, the press does go back.
The sync engine then stops the entry on that PC until the aircraft is loaded again, once the entry has fired there in every 3s window for 30s while firings also came from the other PC.

## When a firing goes nowhere

- **Not sent:** it happened before preflight ended, while that PC was catching up with the pilot flying, or after the entry stopped syncing there.
- **Not applied:** the entry has stopped syncing on the receiving PC, its `write` needs a value and the firing had none, or its write function failed.
- **Missed before a catch-up:** a catch-up brings a PC the current values, but none of the firings it missed.
- **Dropped when control changes hands:** the pilot flying made it, and the new pilot flying's PC [hadn't applied it](what-does-a-change-of-control-drop.md) when they took control.

The engine's side is in `src/engines/sync-engine/src/events.rs` (`event_fired`, `occurred`, `arrived_firing`) and `runs.rs`. The order of messages is in `src/platform/cockpit-stream/src/order.rs`.

## History

- 2026-12-02: A token lasted 1s from the arrival, which a write with a long `wait()` outlived.
