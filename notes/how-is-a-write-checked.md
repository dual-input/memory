---
title: A write gets one attempt, and if no reading matches it within 1.5s it's logged and the pilot is told once
kind: how it works
about: [sync/engine/writes]
date: 2026-11-17
code: [src/engines/sync-engine/src/state.rs, src/features/state-sync/core/src/notices.rs]
---

A value is pending from the moment it's written.
1.5s (`CHECK`) after the write's last action, a value still pending is dropped, and:

- the core's log gets `a write never landed`, with the entry, the value wanted, and the reading
- the pilot gets a "Couldn't sync" card, once for each entry in each load

Nothing is sent again ([why one attempt](why-does-a-write-get-one-attempt.md), and [why 1.5s](why-is-a-write-checked-after-1-5-seconds.md)).
If several values of one entry run out in the same frame, they make one log line, for the last of them.

**Different rules for some:**

- On a following machine, an entry the pilot flying owns is dropped at its check with no warning ([why](why-does-a-following-machine-not-warn-about-the-pilot-flyings-entries.md)).
- A function's value is checked even if the function wrote nothing, such as one that skips while the battery is off. The engine can't tell a deliberate skip from a bug, so it judges by the cockpit.
- A catch-up's write that still waits for its first reading 1.5s after the catch-up started is flagged and counts as made. A live change in the same spot [waits with nobody told](a-change-to-an-entry-that-never-reads-waits-silently.md).
- A read-only entry is compared 1.5s after another PC's value arrives, and a difference goes in the log only.
- A shadow value, an event, and a put-back aren't checked, since there's nothing to read or nothing to say.

**What gets past it:** a write that sets the readout and not the cause reads back right while the system stays wrong.
[The L-1011's fuel pumps](how-do-the-l-1011s-fuel-pumps-turn-on.md) do that if only their switch is written.

## History

- 2026-11-17: An entry was flagged once in each load, so the log had one line for it. [That one line hid 39 writes of the 58P's heading bug](what-made-the-58p-drift-after-a-handover.md) that never landed, behind a first that looked like rounding.
- 2026-11-17: A following machine flagged the pilot flying's entries too.
