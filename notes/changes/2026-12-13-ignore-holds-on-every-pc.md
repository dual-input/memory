---
title: "`ignore` holds on every PC"
about: [sync/engine/events]
for: [pilots, profile authors]
date: 2026-12-13
commits: [e8db19bd]
code: [src/engines/sync-engine/src/events.rs, src/engines/sync-engine/src/runs.rs]
---

When one button sets off another, only the pilot's own press should go to the rest of the crew. An aircraft's profile can say so with `ignore`, a list of the events a control sets off by itself. It only worked on the PC of the pilot who pressed, and now works on every PC that repeats the press.

Say an autopilot's master button also toggles the flight director. One pilot presses it, and Dual Input repeats the press on the second PC, where it could toggle the flight director too. The second PC took that for its own pilot's press and sent it back, which would have turned the first pilot's flight director off again.

Now `ignore` also starts whenever Dual Input itself writes the control, for a crew member's change or any other reason, such as bringing a joining pilot's cockpit up to date. It lasts until 1s after the write's last action, so it covers what a held button sets off when it's released. [How `ignore` works](../how-it-works/how-does-ignore-work.md) has the rules.

We found this by reading the code, to check a page of the docs about side effects. No published profile used `ignore`, so no crew met it. Whether [a repeated event sets off what a click does](../items/does-a-written-event-set-off-what-a-click-does.md) hadn't been confirmed in any aircraft.

**Watch for:** a press of an ignored event that goes nowhere, within 1s of a crew member's change to the control that ignores it. It may have been a pilot's own press.
