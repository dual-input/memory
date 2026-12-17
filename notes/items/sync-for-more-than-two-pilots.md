---
title: Sync for crews of three and more
about: [sync/cockpit-stream, sync/catch-up]
date: 2026-10-16
type: feature
status: later
---

The first version of Dual Input is for two pilots. Much of sync was designed for any number: [the order changes are applied in](../how-it-works/how-does-the-cockpit-stream-keep-order.md), [which of two changes wins](../how-it-works/which-of-two-changes-to-one-entry-wins.md), and [the replay after a lost connection](../how-it-works/how-does-a-replay-after-a-cut-link-work.md). The order is also tested with three simulated PCs. A bigger crew still needs an answer to three questions:

- **Who replays a change when its sender has left?** Say pilot A's change reached B but not C, and then A leaves. B's PC still has the change, but nothing tells it to send it to C. C's PC would also hold back any later change made by someone who had seen the missing one.
- **Who gets control when the pilot flying leaves?** Their PC passes it to the first other pilot it finds in the flight, without checking whether that pilot is still [catching up](../../parts/sync/catch-up.md). Everyone would then follow a cockpit that's behind. With several pilots to choose from, it should go to one who's up to date.
- **What if Dual Input restarts on two PCs while a third keeps running?** With two pilots, a restarted PC that hears from the other one, and isn't told who's flying, can assume nobody is, so [it claims control](../decisions/why-does-a-crashed-core-come-back-as-a-late-joiner.md#when-theres-nobody-to-catch-up-from). With three, it might hear first from the other restarted PC, while the third still knows who's flying.

The code for the first is `link_up` in `src/platform/cockpit-stream/src/lib.rs`. The other two are `pass_on` and `make_after_restart` in `src/platform/session/src/control.rs`.
