---
title: When does a write wait?
about: [sync/engine/writes]
date: 2026-12-02
code: [src/engines/sync-engine/src/state.rs]
---

A write waits when making it now could set the control wrongly, because the cockpit hasn't been read yet or is still changing from an earlier write. Most writes don't wait: Dual Input sets the control as soon as another pilot's change arrives.

## The four cases

| A write waits when | Until |
| --- | --- |
| Its control [hasn't been read yet](../decisions/why-does-a-write-wait-for-the-first-reading.md) | The first reading |
| It depends on what the cockpit reads, and another control's write hasn't been confirmed | That write [lands or is given up on](how-is-a-write-checked.md) |
| Another write is already waiting | The one ahead has gone |
| Its control's own [write function](how-does-a-write-function-run.md) is still sending actions | The last action has gone |

In the second case, the writes that depend on the cockpit are a `toggle`, an `inc` and `dec`, and a write function. [The other forms](what-does-each-form-of-write-send.md) just set a value, so once their control has been read, they wait only behind a write that's already waiting.

## An example

On the Baron 58P, turning on altitude hold also turns off vertical speed mode. When one pilot does this, two changes reach the other PC together: altitude hold is on, and vertical speed is off.

The 58P's profile sets vertical speed mode with a toggle. If Dual Input checked it at once, it would still read "on", because the autopilot takes a couple of frames to react. Dual Input would then toggle it, and leave the autopilot in the wrong mode. Instead, the toggle waits until altitude hold reads "on". By then vertical speed is already off, and nothing needs to be sent.

[Why do writes that read the cockpit wait in the engine?](../decisions/why-do-writes-that-read-the-cockpit-wait-in-the-engine.md) explains why the wait is there and not in the sim.

## When its turn comes

- **It goes at the second frame after the way is clear,** not the first, if it depends on the cockpit, so that every reading from the same frame has arrived.
- **It writes the newest value.** If another change to that control came in meanwhile, from the crew or from this pilot, that's the value written. It keeps its place in the queue.
- **It looks at the cockpit again.** If the control already has the value, a toggle or a stepping write sends nothing.

## What never waits for another write

- **A control being [put back](../decisions/why-is-a-following-pilots-change-put-back.md), or set as control passes.** These restore this PC's own cockpit, so they go at once.
- **[Events](how-does-an-event-entry-sync.md).** The engine doesn't hold them, though one that arrives behind a waiting write is held in the cockpit stream, as described below.

Also, on another pilot's PC, nothing waits for a write to be confirmed if its control belongs to the pilot flying, such as the trim. That PC's own autopilot may keep moving the control, so the write might never be confirmed.

## What it costs

While a crew member's change waits for another write, every later change from the crew waits behind it, in the [cockpit stream](how-does-the-cockpit-stream-keep-order.md) that carries them. The exception is a newer change to the same control, which takes the waiting one's place. This is usually over in a few frames.

It's slow when the aircraft ignores a write. Whatever waits for that write waits the full 1.5 seconds before it's given up on. In a [catch-up](how-does-a-catch-up-run.md) with many such writes, this adds up: with a simulated 58P that took none of them, one took 24.6 seconds and another 26.1 (2026-11-23). We accepted this as a known limit.

A write waiting for its control's first reading doesn't hold up later live changes. If the sim refuses to read that control, the write is dropped. In a catch-up, it's given up on 1.5 seconds after the catch-up starts. [Shadow values](how-does-a-shadow-value-work.md), which Dual Input counts itself, have no first reading to wait for.

## In the code

`write` and `release` in `src/engines/sync-engine/src/state.rs` decide what waits and what goes. The test `a_toggle_that_arrives_with_another_entrys_write_decides_once_that_write_reads_back` follows the example above.

## History

- 2026-12-02: A newer value started its function's run at once and cut the older one short, so it aimed from a value the dropped actions never reached.
- 2026-11-19: Only the first reading was waited for. Altitude hold and vertical speed mode, arriving together, [undid each other](../findings/how-soon-does-the-sim-show-an-autopilot-events-effect.md).
