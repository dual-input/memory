---
title: A message carries its sender's vector clock, and waits until the receiver has applied everything that clock had seen
kind: how it works
about: [sync/cockpit-stream]
date: 2026-10-25
code: [src/platform/cockpit-stream/src/order.rs, src/engines/messages/src/cockpit.rs]
---

A vector clock counts, for each sender, how many of its messages a PC has applied.
A sender is a pilot ID with its core's restart count, so a core that restarts counts afresh.

Say Ana opens a page, Ben sees it and presses the display, and Ben's press reaches Cem first.
Ben's clock on the press says he had Ana's message, and Cem's doesn't, so the press waits for the page.

`Inbox::next` picks what applies next:

1. A message the clock already covers is a copy, and drops.
2. From each sender, only its next number can apply, and only once every other count on its clock is covered.
   A count of this pilot's own earlier core never blocks, since those changes were made in this same cockpit.
3. [A change of control may drop it](what-does-a-change-of-control-drop.md).
4. It waits [what's left of its gap](how-are-cockpit-messages-spaced.md).
5. [A replay may collapse it](how-does-a-replay-after-a-cut-link-work.md).

Then its handler answers `Done`, `Skipped`, or `Unfinished`.
After `Unfinished`, such as a stepping write, nothing else applies until the feature says it's finished.
The one exception is the next message for the same entry, which goes at once, as a new value cuts a stepping write short.

**A skipped message counts as applied**, so nothing waits on it and its sender can forget it.

The clock is the only record of what applied ([why](why-is-the-vector-clock-the-only-record.md)).
Each PC sends its clock to the others once a second, and a message is kept until every member's clock covers it.

Nothing applies while this pilot is out of the flight, while its catch-up waits for an answer, or until that catch-up's writes are made.
In the flight with no profile loaded, messages still apply, and state sync skips its own.

At most 50 messages apply in one input of the core's loop, and the rest go in the next, since the kernel stops the core past 1,000 queued calls and one read of a replay can hold about 540.
