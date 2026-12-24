---
title: Counting a pilot out can reach too far
about: [session]
date: 2026-12-24
type: bug
status: new
code: [src/platform/session/src/members.rs, src/platform/session/src/control.rs]
---

When a PC can't reach another pilot's for 30 minutes, it counts that pilot out of the session. In a crew of two that's right, since nobody else is left. In a crew of three or more, it can go wrong in three ways:

- **One lost connection puts a pilot out for everyone.** Say Adam and Rosa lose each other, while James still reaches both. After 30 minutes, Adam's PC lists Rosa as having left. James's PC reads that and counts Rosa out too, though it's still connected to her PC (`learn` in `members.rs`). That rule is there for a pilot who really left, whose goodbye may not reach everyone.
- **A pilot can be put out alone.** Rosa joins James and Adam but never reaches Adam, and James then leaves. About 30 minutes after she joined, her PC counts Adam out, sees nobody else, and leaves the session, though she's flying (`member_out`).
- **Nobody flies.** If the pilot flying is the one counted out, control stays with them until someone takes it ([who flies](../how-it-works/who-flies-and-when-does-control-pass.md#known-limits)).

We found these by reading the code on 2026-12-24, and nobody has seen one happen. Each takes a connection that stays down for half an hour while others hold. We think that's rare, since our relay carries a connection that can't go direct.

A crew of three or more hasn't [flown for real](fly-with-a-crew-of-three-or-more.md) yet.
