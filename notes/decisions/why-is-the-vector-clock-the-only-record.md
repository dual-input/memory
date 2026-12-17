---
title: Why is the vector clock the only record?
about: [sync/cockpit-stream]
date: 2026-10-17
rests_on: []
code: [src/engines/messages/src/cockpit.rs, src/platform/cockpit-stream/src/lib.rs]
---

Because several parts of Dual Input need to know which cockpit changes a PC has already applied, and two separate records of that could disagree. With one record, a change can't count as done in one place and not in another.

A vector clock is a short list of counts, one for each sender: "I've applied 120 messages from Anna and 87 from Ben". Each PC keeps one for the [cockpit stream](../../parts/sync/cockpit-stream.md), which carries every cockpit change between the PCs. Its count for itself is the number it has sent.

We decided this on 2026-10-11 and 2026-10-12.

## What the one clock does

- **Keeps order.** Each message carries its sender's clock, so a receiver knows [what must be applied first](../how-it-works/how-does-the-cockpit-stream-keep-order.md).
- **Spots copies.** A message the clock already counts is dropped.
- **Confirms.** Each PC sends its clock to the others once a second, so they know which messages they can stop keeping for [a replay](../how-it-works/how-does-a-replay-after-a-cut-link-work.md).
- **Says what a catch-up covers.** A PC that [catches up](../how-it-works/how-does-a-catch-up-run.md) gets the flying pilot's clock along with the values, and takes over every count but its own. Any waiting message those values already include is then a copy.
- **Judges a change of control.** It shows [what the new pilot flying hadn't seen](../how-it-works/what-does-a-change-of-control-drop.md).

## What it was chosen over

**A separate count of applied messages, beside the clock.** With this, a late joiner could apply a message twice: once as part of the catch-up's values, and again from the queue. For a one-time event, such as a toggle, the second time undoes the first.

**Counting a message once it's received or handed over.** FS Copilot, an earlier shared cockpit tool, confirmed a message when its app received it, before the cockpit had acted on it. In our own version of it, in the A220, the restarted app was seen to drop a press because it had no display to give it to yet (2026-09-17). Counting a display press that early could also let the next event land before the click.

## What counts as applied

A message counts once its work is done:

- a value has been written, including the last step of a knob turned in steps;
- an event has been fired;
- the release of a press on a display has been played, or the display hasn't answered within 1 second of being sent it. The press and any drag before it are messages of their own, and count once they're handed to the display.

Two cases count sooner. A newer message for the same control or display counts an unfinished one as applied. A value for a control Dual Input hasn't read yet counts at once, though [its write waits for the first reading](why-does-a-write-wait-for-the-first-reading.md).

"Written" doesn't mean it worked. Whether the control moved is [checked separately](../how-it-works/how-is-a-write-checked.md).

A message that's skipped on purpose counts too. Otherwise every later message that depends on it would wait forever.

## What it costs

- **A message that never finishes holds up the stream.** Code that handles a message in several steps must always say when it's done, even if it's interrupted. Reviews found two bugs of this kind in writes made in steps, both fixed (2026-10-24 and 2026-11-10).
- **Messages are larger.** The clock names each sender in full, by pilot ID and the number of times their core, the Dual Input program on their PC, has restarted. With that and the control's full name, a sample change took 84 bytes, against 27 with short numbers (2026-10-10). That's about 1.1 KB a second more at 20 changes a second. In return, a message can be read without a shared list of numbers that would have to be rebuilt after a reconnect.
- **It's lost if the core crashes.** The clock is only in memory. A restarted core sends under a new count and [comes back as a late joiner](why-does-a-crashed-core-come-back-as-a-late-joiner.md).

## In the code

`VectorClock` is in `src/engines/messages/src/cockpit.rs`. `commit` in `src/platform/cockpit-stream/src/lib.rs` is where a message becomes applied.
