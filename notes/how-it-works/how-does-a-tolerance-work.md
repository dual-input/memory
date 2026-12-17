---
title: How does a tolerance work?
about: [sync/engine/readings]
date: 2026-11-30
code: [src/engines/sync-engine/src/state.rs]
---

A tolerance tells Dual Input to treat two nearly equal values of a control as the same value. It's for controls the aircraft moves slowly by itself, which would otherwise send a change to the other cockpits at every tiny movement.

The Cessna 172's heading indicator is the example it was built for. Its setting is the gyro's drift, which rose about 7° an hour in one run with the engine idling. With its profile's tolerance of 0.5°, that drift goes out about every 4 minutes. Without one, it would go out up to 20 times a second, all flight.

An aircraft's profile lists its controls as entries, and an entry can set `tolerance`, a positive number in the units it reads:

```yaml
read: A('GYRO DRIFT ERROR:0', 'Degrees')
tolerance: 0.5
```

## When a movement counts

The sync engine, the part of Dual Input that decides what to send, keeps a last counted value for each entry. A new reading is a change only if it's at least the tolerance away from that value. With a tolerance of 0.1:

| Reading | Last counted value | Result |
| --- | --- | --- |
| 5.00 | 5.00 | |
| 5.04 | 5.00 | Nothing |
| 5.08 | 5.00 | Nothing |
| 5.11 | 5.00 | A change, and 5.11 is now the last counted value |

Small steps therefore add up to a change, however slowly they come.

The last counted value starts as the entry's first reading. It also moves when a write from another PC is read back, to the value that was written. Sending the write doesn't move it, so drift before the write lands counts for nothing.

## Where it applies

- **Checking a write.** A reading within the tolerance of a written value confirms the write. If several written values are that close, the nearest one is confirmed, along with any written before it.
- **Skipping a write.** A control already within the tolerance of the wanted value usually isn't written. When a crew member's change arrives, though, a write function still runs and decides for itself, and a knob turned in steps goes by its own count. A catch-up skips both.
- **[Putting a control back](../decisions/why-is-a-following-pilots-change-put-back.md).** A following pilot's control is put back only once its movement counts as a change and it's outside the tolerance of the crew's value.
- **[Spotting an entry the aircraft drives](../decisions/why-does-an-entry-the-aircraft-drives-stop-syncing.md).** Only movements that count as changes are counted.

Two things still use every exact reading: the values a [write function](how-does-a-write-function-run.md) sees, and the [order a catch-up writes in](in-what-order-does-a-catch-up-write.md).

## What it costs

A pilot's own change smaller than the tolerance may not reach the crew. Two cockpits can also differ by up to the tolerance on each side, plus however far a write lands from its value. On the C172 that is 0.5° on each side plus up to 0.5°, because its write turns the card by whole degrees.

A tolerance smaller than a write can miss by causes needless put-backs. At 0.1°, the C172's first design, a following pilot's card could sit up to 0.5° off and be put back at every 0.1° of its own drift, each time with a turn of 0. The profile's 0.5° is right at that edge.

## Where it's allowed

Only on an entry that reads a number. A profile with a tolerance on an event, on text, or on a value kept by [counting events](how-does-a-shadow-value-work.md) fails to load.

A tolerance is a number, not a function, because each case so far is closeness on a fixed scale, and a function would run in the sandbox at every reading. A later level of the profile format can take a function in the same field.

Without a tolerance, two values are the same when they're equal as 32-bit floats. The comparison is `same_within` in `src/engines/sync-engine/src/state.rs`, and `reading` in the same file applies it.
