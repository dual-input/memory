---
name: Session tab
also: [home, start card, Host, Join, session card, crew rows, preflight, Ready, countdown, differences, checklist, authors' notes, aircraft picker]
date: 2026-12-18
code: [src/platform/efb-shell/src/session]
---

The Session tab is the EFB app's first tab, where a pilot hosts a session or joins one, sees the crew, and gets ready to fly. It's home until a session starts, and the session's page after that. What a session is underneath is [its own part](../session.md).

[Home](../../notes/decisions/what-does-the-session-tab-show-before-a-session.md) names the loaded aircraft, holds Host and Join, and shows the notes the aircraft's profile has for pilots. Once a session starts, the same card becomes [the session card](../../notes/decisions/what-does-the-session-card-show.md), with the invite code and the crew. [During preflight](../../notes/decisions/what-does-the-session-tab-show-in-preflight.md), each pilot marks themselves Ready there, sees how their setups differ, and has the profile's checklist under the card.

How pilots use it is in the docs: [Start a flight together](https://docs.dualinput.app/pilots/start-a-flight-together) and [Preflight](https://docs.dualinput.app/pilots/preflight).
