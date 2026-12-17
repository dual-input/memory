---
title: Why is a write checked after 1.5 seconds?
about: [sync/engine/writes]
date: 2026-11-10
rests_on: [how-soon-does-a-write-show-in-the-cockpit, what-do-the-fenix-a320s-lights-show]
code: [src/engines/sync-engine/src/lib.rs]
---

To give even the slowest reading plenty of time to show the new value. When Dual Input sets a control to match the other cockpit, it waits for the control to read that value. If 1.5 seconds pass without it, the write counts as failed, and the pilot sees "Couldn't sync" with the control's name.

The 1.5 seconds is a deadline, not a delay. A write is confirmed as soon as a matching reading arrives, usually much sooner. The time counts from the write's last action, so a knob turned in many steps isn't cut off halfway.

## What it has to cover

| What | Time | Measured |
| --- | --- | --- |
| A simple variable or stock event | [1 or 2 frames](../findings/how-soon-does-a-write-show-in-the-cockpit.md), up to 34ms | 2026-10-05, six aircraft |
| A switch on the Fenix A320 | usually about 130ms, up to 289ms | 2026-11-09 |
| A Baron 58P knob set through its preset | up to 302ms | 2026-11-18 |

Some values exist only inside a gauge's own code, and Dual Input reads those just once every 250ms. They are the slowest readings it has, and 1.5 seconds leaves a wide margin.

## The reason changed

The figure was first chosen, on 2026-10-16, for a lamp. A battery lamp on the Fenix lit 1.2 seconds after its switch was written, the slowest response we had timed.

A test on 2026-11-09 showed that [the Fenix's lamps](../findings/what-do-the-fenix-a320s-lights-show.md) don't simply show their own switch. Turning battery 1 on lit battery 2's OFF light. A profile should therefore read the switch, not the lamp, and the lamp's delay no longer matters. The next day we kept the 1.5 seconds, for the reason above.

## What it was chosen over

- **Half a second,** an earlier figure. It suits a control that reads back the variable it writes, but would have failed the lamp.
- **A longer time only for slow controls.** The engine can't tell which controls those are. This was left for testing to call for, and hasn't been built.

## What it costs

- **A value that lands later is reported as failed, though it worked.** In the first flight with friends, on 2026-11-11, 14 writes were reported. A replay of the recordings blamed none of them on the 1.5 seconds.
- **Failed writes hold up others.** A toggle [waits until the write before it is confirmed or given up](../how-it-works/when-does-a-write-wait.md). With a simulated aircraft that accepted nothing, a catch-up took about 25 seconds (2026-11-23). A longer deadline would make this worse.

Trying again isn't part of the check: [a write gets one attempt](why-does-a-write-get-one-attempt.md).

## Before changing it

The number is `CHECK` in `src/engines/sync-engine/src/lib.rs`. It also sets:

- how long a PC waits after a profile loads before it takes part in a [catch-up](../how-it-works/how-does-a-catch-up-run.md);
- how long a catch-up waits for [a control that hasn't been read](why-does-a-write-wait-for-the-first-reading.md);
- when a control that is only compared, never written, is compared with the other cockpit's.

The profile tool has its own copy, `CHECK` in `tools/profile-builder/src/serve/sync_log.rs`. When an author tries out a write with Run, the Sync log marks changes to that control for this long afterwards. Change both together.

## History

- 2026-11-10: The number was there for the Fenix's battery lamp, which lit 1.2s after its switch was written. The lamp turned out to show something else, and a profile reads the switch it writes, not a lamp.
- 2026-10-16: 500ms was the first idea, for an entry that reads the variable it writes.
