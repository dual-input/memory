---
title: Sync for crews of three and more
about: [sync/cockpit-stream, sync/catch-up]
date: 2026-10-16
type: feature
status: later
---

[A crew of up to 25 works](../findings/does-a-session-work-with-more-than-two-pilots.md) on the test bench since 2026-12-19, when we fixed the four faults it found. [Nobody has flown with three or more](fly-with-a-crew-of-three-or-more.md) in the real sim yet. One question is still open:

- **Who sends on a change when its sender has left?** Say only the connection between pilots A and C drops, while both still reach B. A's change reaches B but not C, and then A leaves. B's PC has the change, but nothing tells it to send it to C, and C's PC would hold back any later change made by someone who had seen the missing one. It takes one connection out of several dropping, and its other end leaving before it's back, within seconds of a change.

When C's whole internet drops instead, B sends the change on as C comes back, which works on the bench. So the likely fix is for each PC to send what a leaver sent to anyone who hasn't confirmed it, in `member_gone` in `src/platform/cockpit-stream/src/lib.rs` (unverified). The bench can't cut one connection of several yet, which a test of it needs.
