---
name: Catch-up
also: [catching up, late join]
date: 2026-12-17
---

Catch-up is how Dual Input brings a cockpit that missed changes into line with the pilot flying's. The PC that's behind asks for the pilot flying's current values, then writes each one that differs into its own cockpit, once.

Each value belongs to an entry, one thing the aircraft's profile lists to sync, such as the battery switch. Anything the profile doesn't list, such as a display's page, isn't caught up. Neither are one-time events, such as a button press, or entries the profile only reads and never writes.

A catch-up runs when preflight ends, when a pilot joins late, and when one returns after their sim or Dual Input itself went down. It also runs when a change of control undoes something a pilot did. A short break in the connection is handled differently: the missed changes are [replayed in order](../../notes/how-it-works/how-does-a-replay-after-a-cut-link-work.md).

While it runs, any synced control the pilot moves in that cockpit is put back, and they [can't normally take control](../../notes/how-it-works/how-does-a-pilot-take-control.md).

## How it works

- [How does a catch-up run?](../../notes/how-it-works/how-does-a-catch-up-run.md)
- [In what order does a catch-up write?](../../notes/how-it-works/in-what-order-does-a-catch-up-write.md)
- [When does an aircraft count as settled?](../../notes/how-it-works/when-does-an-aircraft-count-as-settled.md) A catch-up can't end before it has.
- [What comes back after something goes down?](../../notes/how-it-works/what-comes-back-after-something-goes-down.md)

## Why it works that way

- [Why does the PC that's behind ask for its catch-up?](../../notes/decisions/why-does-the-pc-thats-behind-ask-for-its-catch-up.md) Only that PC always knows it needs one.
- [Why not replay the session for a late joiner?](../../notes/decisions/why-not-replay-the-session-for-a-late-joiner.md) It would take too long or go wrong.
- [Why does a crashed core come back as a late joiner?](../../notes/decisions/why-does-a-crashed-core-come-back-as-a-late-joiner.md) A crash is a bug to fix, not a state to recover from.
- [Why does settling take 30 seconds?](../../notes/decisions/why-does-settling-take-30-seconds.md) Aircraft move their own switches after loading.
- [Why does a catch-up use the order values were first taken?](../../notes/decisions/why-does-a-catch-up-use-the-order-values-were-first-taken.md)
- [Why does a write wait for the first reading?](../../notes/decisions/why-does-a-write-wait-for-the-first-reading.md)
