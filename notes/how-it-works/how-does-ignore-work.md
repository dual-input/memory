---
title: How does `ignore` work?
about: [sync/engine/events]
date: 2026-12-13
code: [src/engines/sync-engine/src/events.rs, src/engines/sync-engine/src/runs.rs]
---

`ignore` is a field in a Dual Input profile that lists the other events a control sets off, so that they aren't sent to the other pilot as presses of their own.
After the entry fires or is written, Dual Input ignores the next occurrence of each listed name, usually for up to 1s.

## Why it's needed

One click can fire several events.
In the Black Square Bonanza, clicking the autopilot master fires `K:AP_MASTER`, and also `K:TOGGLE_FLIGHT_DIRECTOR` if the flight director is off.
The aircraft also turns the director on by itself once the autopilot engages.

If a profile synced both events, the other cockpit's autopilot would engage, its director would come on by itself, and the toggle could then turn it off again.
So the autopilot's entry ignores the toggle:

```yaml
ap_master:
  name: Autopilot master
  on: K('AP_MASTER')
  write: K('AP_MASTER')
  ignore: K('TOGGLE_FLIGHT_DIRECTOR')
```

When the pilot presses the director's own button, the toggle still syncs.

This example comes from reading the aircraft's files, not from a flight. As of 2026-12-13, no published profile used `ignore`.

## When it starts and ends

It works in both cockpits, for event entries and state entries alike:

| Where | Starts when | Ends |
| --- | --- | --- |
| The PC where the pilot made the change | the change is sent | after 1s |
| A PC where Dual Input writes the entry | the write starts, if it sends anything | 1s after the write's last action |

The second row covers every write, whether it's for the other pilot's change, catching up, putting a control back, or taking control.
It's there because a write might set off the same events a click does, though we haven't confirmed that any aircraft does this.
It counts from the last action so that it also covers what a held button sets off when it's released.

Each change ignores each name once, and a second occurrence goes out as usual.
If a new write replaces one that's still running, the new write's `ignore` takes the place of the old one's, so the two don't add up.

## What to watch for

- **It only stops names that an event entry listens for.** It has no effect on a state entry, whether that entry reads a value or counts events. One that reads a value rarely needs it, since writing the same value twice changes nothing. The exception is a value each aircraft works out for itself, such as [an autopilot's own target](../findings/what-happens-to-the-58ps-autopilot-while-it-follows.md#it-can-also-change-the-flying-pilots-target), which still gets sent.
- **The order matters.** It starts when the entry's own event is seen, so a listed event that fires before it is still sent.
- **It can swallow a real press.** If the listed event never comes, the pilot's own press of it within that time isn't sent.

In [the Sync log](what-does-a-row-in-the-sync-log-show.md), the profile extension's list of what Dual Input did, these show as `ignored` and `ignore expired`.

`ignore` is one of four guards that [keep one press from applying twice](../../parts/sync/engine/events.md).
The code is `start_ignores` and `use_ignore` in `src/engines/sync-engine/src/events.rs`, and `start` and `ended` in `runs.rs`.

## History

- 2026-12-13: It held only on the PC whose pilot made the change. A replayed press set the consequence off on the other PC, which sent it back as its own pilot's.
