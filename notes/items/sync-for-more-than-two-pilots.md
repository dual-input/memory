---
title: Sync for crews of three and more
about: [sync/cockpit-stream, sync/catch-up]
date: 2026-10-16
type: feature
status: later
---

The first version of Dual Input is for two pilots. Much of sync was designed for any number: [the order changes are applied in](../how-it-works/how-does-the-cockpit-stream-keep-order.md), [which of two changes wins](../how-it-works/which-of-two-changes-to-one-entry-wins.md), and [the replay after a lost connection](../how-it-works/how-does-a-replay-after-a-cut-link-work.md). On the test bench, [a session of five works](../findings/does-a-session-work-with-more-than-two-pilots.md) until somebody's Dual Input crashes. The likeliest crash has [a bug of its own](a-third-pilot-stops-getting-changes-after-a-crash.md), and [nobody has flown with three or more](fly-with-a-crew-of-three-or-more.md) in the real sim.

Beyond those, a bigger crew still needs an answer to four questions, the likeliest to come up first:

- **Who gets control when the pilot flying leaves?** Their PC passes it to the first other pilot it finds in the flight, without checking whether that pilot is still [catching up](../../parts/sync/catch-up.md). On the bench, a pilot 2 seconds into a catch-up got control. They already had the right values, so nothing went wrong, but a real aircraft takes longer to accept them. With several pilots to choose from, it should go to one who's up to date.
- **How do seven or more share the relay?** If every pilot is on the relay, and one of them flies and shares AI traffic and ATC audio, that pilot's cockpit changes arrive 9 to 13 seconds late with seven pilots, and over 30 seconds late with eight. Up to six, they arrive at once.
- **What if Dual Input restarts on two PCs while a third keeps running?** A restarted PC may hear first from the other restarted one, while the third still knows who's flying. In one of two runs on the bench with three pilots, it found nobody in the flight that way and ended the session for its pilot, with the third still flying. With two pilots, a restarted PC that isn't told who's flying can assume nobody is, so [it claims control](../decisions/why-does-a-crashed-core-come-back-as-a-late-joiner.md#when-theres-nobody-to-catch-up-from).
- **Who replays a change when its sender has left?** Say only the connection between pilots A and C drops. A's change reaches B but not C, and then A leaves. B's PC still has the change, but nothing tells it to send it to C, and C's PC would also hold back any later change made by someone who had seen the missing one. When C's whole internet drops instead, B sends it on as C comes back, which works on the bench.

The code for the first is `pass_on` in `src/platform/session/src/control.rs`, and for the last, `link_up` in `src/platform/cockpit-stream/src/lib.rs`. For the restarts, it's `make_after_restart` in `control.rs`, and the check in `src/platform/session/src/members.rs` that ends a session with nobody in the flight.
