---
name: Preflight
also: [Ready, un-ready, countdown, Go without, hold, held still, frozen before the flight, match check, differences, session's aircraft, late joiner]
date: 2026-12-24
code: [src/platform/session/src/preflight.rs, src/platform/session/src/matching.rs]
---

Preflight is the wait before a crew's flight starts. Every pilot's aircraft is held still until each of them has marked themselves Ready, and then a 3-second countdown starts the flight for everyone.

During it, the match check compares the pilots' setups, such as their versions of the aircraft, and lists what differs. The docs show pilots how to use it, in [Preflight](https://docs.dualinput.app/pilots/preflight).

It's part of [the session](../session.md), what a crew flies in.

## Getting ready

- [How does preflight work?](../../notes/how-it-works/how-does-preflight-work.md) Who has to be ready, what the countdown does, and what holds the aircraft.
- [When does an aircraft count as settled?](../../notes/how-it-works/when-does-an-aircraft-count-as-settled.md) What Ready waits for after the aircraft loads.

## Comparing setups

- [What does the match check compare?](../../notes/how-it-works/what-does-the-match-check-compare.md)
- [What does the match check say about the profile?](../../notes/how-it-works/what-does-the-match-check-say-about-the-profile.md) The profile is the file that says what syncs in an aircraft.
- [Which bundle does a session fly?](../../notes/how-it-works/which-bundle-does-a-session-fly.md) How the crew ends up on one profile.

## What a pilot sees

- [What does the Session tab show in preflight?](../../notes/decisions/what-does-the-session-tab-show-in-preflight.md)
- [How does the preflight checklist show an author's entries?](../../notes/decisions/how-does-the-checklist-show-an-authors-entries.md)
