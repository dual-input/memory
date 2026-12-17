---
title: How is a write checked?
about: [sync/engine/writes]
date: 2026-11-17
code: [src/engines/sync-engine/src/state.rs, src/features/state-sync/core/src/notices.rs]
---

After Dual Input sets a control in the cockpit, it waits for the control to read the value it should now have. If that hasn't happened 1.5 seconds after the write's last action, it reports that the write never landed. It [doesn't try again](../decisions/why-does-a-write-get-one-attempt.md).

The check runs on the PC that made the write, such as a copilot's PC setting its beacon switch to match the captain's.

## What happens, in order

1. **The value becomes pending.** The sync engine, the part of Dual Input that decides what to write, remembers the value it expects to read.
2. **Readings come in.** One that matches a pending value means the write landed. It clears that value and any older ones still pending for the same control. It also tells the engine that [the change was its own](how-does-the-engine-tell-a-pilots-change-from-its-own-write.md), not the pilot's.
3. **Or time runs out.** The engine drops the value and reports it. Any later reading of it counts as the pilot's own change.

A match means equal as a 32-bit float, or closer than the entry's [tolerance](how-does-a-tolerance-work.md) if it has one.

The reason for the length of the wait is in [why is a write checked after 1.5 seconds?](../decisions/why-is-a-write-checked-after-1-5-seconds.md)

## Which value it waits for

This depends on [the form of the write](what-does-each-form-of-write-send.md):

| Form of `write` | Value expected |
| --- | --- |
| A name or a `toggle` | The value wanted |
| A name with a calculation in it | The value wanted, not the calculated one |
| `inc` and `dec` | The value after each step |
| A [function](how-does-a-write-function-run.md) | The value wanted, or the one the function gives to `expect()` |

`expect()` is for aircraft that round. The Baron 58P's heading bug, set to 1°, [reads 1.0107°](../findings/what-does-the-58ps-heading-bug-round-to.md). Without `expect()`, that reading would match nothing, and a write that worked would be reported as failed.

A function's value is waited for even if the function wrote nothing, because the engine can't tell a deliberate skip from a mistake.

If the control already reads the value, there's nothing to wait for.

## What a failed write leaves behind

- **In the log:** a line "a write never landed", with the entry, the value wanted, and the last reading. Later failures of the same control are logged too. If several of its values run out in the same frame, as the steps of one `inc` or `dec` write do, they share one line, for the last of them.
- **For the pilot:** a card such as "Couldn't sync Beacon", shown once for each control until the aircraft is loaded again.

The entry keeps syncing, and its next change is written as usual.

## What isn't checked this way

- **The pilot flying's controls, on another pilot's PC.** These are checked, but a failure isn't reported, because [that PC's own autopilot keeps moving them](../decisions/why-does-a-following-machine-not-warn-about-the-pilot-flyings-entries.md).
- **A write still waiting for [its control's first reading](../decisions/why-does-a-write-wait-for-the-first-reading.md).** In a catch-up, it's given up on and reported 1.5 seconds after the catch-up started. A live change goes on waiting, and nobody is told.
- **A control being put back, or set as control passes.** Nothing is pending.
- **[Shadow values](how-does-a-shadow-value-work.md) and [events](how-does-an-event-entry-sync.md).** They have nothing to read.
- **Entries with `write: none`.** Nothing is written. 1.5 seconds after another PC's value arrives, the two cockpits are compared, and a difference goes in the log.

## What it can miss

The check only knows what the control reads. If a profile sets a switch but not the thing that makes the switch work, the check passes and the system stays off. The L-1011's [fuel pumps](../findings/how-do-the-l-1011s-fuel-pumps-turn-on.md) need an event as well as the switch, for example.

It can also be too strict: a control that takes longer than 1.5 seconds to read its new value is reported even though it gets there.

A pilot's hardware can also undo a write, if it keeps sending its own position. In a test on the 58P on 2026-11-17, it put the gear handle and the parking brake back between writes, and the sim had bound that hardware by itself (`experiments/areas/sync/results/p31-handover-2026-11-17-17-57-21.txt`). By the code, what follows depends on when the control goes back:

- **Before the new value is read,** the write is reported as failed, as if the aircraft had ignored it.
- **After it's read,** the check passes. The hardware's position then counts as the pilot's own change, and goes to the crew if the control is shared and this PC isn't catching up.

## In the code

`check` in `src/engines/sync-engine/src/state.rs` closes the wait, and `reading` in the same file does the matching. The 1.5 seconds is `CHECK` in `lib.rs` beside it. The log line comes from `src/features/state-sync/core/src/carry.rs`, and the card from `notices.rs` beside it.

## History

- 2026-11-17: An entry was flagged once in each load, so the log had one line for it. [That one line hid 39 writes of the 58P's heading bug](../findings/what-made-the-58p-drift-after-a-handover.md) that never landed, behind a first that looked like rounding.
- 2026-11-17: A following machine flagged the pilot flying's entries too.
