---
title: How does a catch-up run?
about: [sync/catch-up]
date: 2026-11-19
code: [src/platform/cockpit-stream/src/lib.rs, src/engines/sync-engine/src/state.rs, src/features/state-sync/core/src/lib.rs]
---

A catch-up brings one pilot's cockpit to the state of the cockpit of the pilot flying. The PC that's behind asks, the flying pilot's PC answers with every value it syncs, and the PC that asked writes the ones that differ. It's for a cockpit that never had the changes, such as a late joiner's. A PC that only lost its connection gets [a replay](how-does-a-replay-after-a-cut-link-work.md) instead.

## When a PC asks

Only a PC whose pilot isn't flying asks, and only once preflight, the shared setup before the flight starts, has ended. It asks when:

- preflight ends;
- its aircraft's profile, the file that lists what syncs, becomes ready after preflight, as for a late joiner, a pilot back from a crash, or a profile reloaded in flight;
- control passes to another pilot during its catch-up, so it starts again from the new pilot flying;
- a change of control [drops a change it had already applied](what-does-a-change-of-control-drop.md);
- its link to the pilot flying comes back while it still waits for the answer.

A profile is ready 1.5 seconds after it loads, which gives every switch time to be read once. The flying pilot's PC waits for its own profile in the same way before it answers.

[Why does the PC that's behind ask for its catch-up?](../decisions/why-does-the-pc-thats-behind-ask-for-its-catch-up.md) has the reason it works this way round.

## What happens, in order

1. The PC asks. Changes that reach it from now on wait in a queue.
2. The flying pilot's PC sends each entry (one synced thing, such as the battery switch) with its value, and its vector clock, the record of which changes those values already include. It leaves out entries it has no reading for, entries that [stopped syncing](when-does-an-entry-stop-syncing.md), and entries that are only watched and never written, so a difference in one of those goes unnoticed until it next changes.
3. The PC that asked takes over that clock, except the count of its own changes, so a queued change the values already include is dropped as a copy.
4. It skips each entry its cockpit already matches and writes the rest once, at their final values, [in the order the flying cockpit first took them](in-what-order-does-a-catch-up-write.md). An APU that was started, stopped, and started again starts once.
5. When every write has been made, the queued changes apply on top, [spaced as their sender made them](how-are-cockpit-messages-spaced.md).
6. The catch-up ends when its writes are made and [the aircraft has settled](when-does-an-aircraft-count-as-settled.md), whichever comes later.

"Made" means sent to the sim, including the last step of a knob turned in steps. Whether a write landed is [checked separately](how-is-a-write-checked.md), and a write that fails isn't retried.

An entry that hasn't been read yet [holds its write until its first reading](../decisions/why-does-a-write-wait-for-the-first-reading.md). If none has come 1.5 seconds after the answer arrives, the write counts as made and is reported as never landed, so it can't keep the catch-up open.

## What the pilot notices

- What they move in the cockpit isn't sent, and is put back to the flying pilot's value. The same happens to switches the aircraft restores by itself after loading. A one-time event, such as a button press, isn't sent either, but there's nothing to put back.
- Their synced displays are locked, and presses from the other pilot that come up while the catch-up runs are skipped. In the catch-up at the end of preflight those presses play instead, once its writes are made, because nobody has touched a display yet.
- They can't take control while their link to the pilot they're catching up with is up.
- The banner says "Catching up with" and the pilot's name, then "Caught up with". The catch-up at the end of preflight shows neither.

If control reaches the pilot anyway, because the pilot flying left, their catch-up stops: their cockpit is now the one the others follow.

## What it can't bring back

A catch-up carries only values the profile can read or [count](how-does-a-shadow-value-work.md). Button presses and other one-time events from before it aren't recovered, so a display's page or a route typed into the flight computer can still differ.

## How long it takes

On the test bench, with a simulated sim that took every write, a catch-up at the end of preflight took about a third of a second (2026-11-23). Writes that never land slow it down, because some writes wait up to 1.5 seconds for the one before. With a simulated Baron 58P that took none of them, it took about 25 seconds.

The code is in `src/platform/cockpit-stream/src/lib.rs` (asking, answering, the queue) and `give` and `take` in `src/engines/sync-engine/src/state.rs` (the values and the writes).

## History

- 2026-11-10: State sync could answer the moment its profile loaded, before any watch had read, so a catch-up asked just before the load came back with almost nothing.
- 2026-11-09: A write that waited for a first reading held the catch-up open. Six `instrument()` entries no panel could read held one open for good, and nothing that pilot did reached the crew.
