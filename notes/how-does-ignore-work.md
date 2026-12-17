---
title: "`ignore` names events an entry's action also fires, and each is ignored once, on every PC that makes the change"
kind: how it works
about: [sync/engine/events]
date: 2026-12-13
code: [src/engines/sync-engine/src/events.rs, src/engines/sync-engine/src/runs.rs]
---

One click can fire several events.
The Bonanza's autopilot button fires `K:AP_MASTER`, and `K:TOGGLE_FLIGHT_DIRECTOR` too when the flight director is off (read in bksq-aircraft-bonanzapro 0.1.1, `BonanzaProfessional_Base_INT.XML`).
If both crossed, the other aircraft could turn its director on by itself and the second event would turn it off again.

```yaml
ap_master:
  on: K('AP_MASTER')
  write: K('AP_MASTER')
  ignore: [K('TOGGLE_FLIGHT_DIRECTOR')]
```

An `ignore` starts when this PC sends the entry's change, and whenever the engine writes the entry here: for a crew member's change, a put-back, a catch-up, or control passing.
The next time that event fires within 1s, it isn't sent.
After a write, the 1s counts from its last action, so what a held button fires at its release is ignored too.

When a newer write replaces one still running, the older one's unused `ignore`s go, since the two set the consequence off once between them.

**The cost:** where the action sets off nothing after all, the `ignore` eats the pilot's own press of that event for 1s.

An entry that reads a value needs no `ignore`, since writing a value twice changes nothing.
The exception is a value each aircraft works out for itself ([an autopilot's own targets](a-following-autopilot-sends-its-own-targets.md)).

As of 2026-12-13, no published profile uses `ignore`, and [whether any aircraft needs it on the receiving side](does-a-written-event-set-off-what-a-click-does.md) is open.

## History

- 2026-12-13: It held only on the PC whose pilot made the change. A replayed press set the consequence off on the other PC, which sent it back as its own pilot's.
