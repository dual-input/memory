---
title: Joining a crew in flight no longer ends the session
about: [architecture/network, efb-app/session-tab]
for: [pilots]
date: 2026-12-19
commits: [def1c258]
code: [src/platform/session/src/members.rs]
---

A third pilot who joins two others in flight now always stays in the session. Before, if their PC happened to connect first to a pilot who wasn't in the flight, such as one still loading, it decided that nobody was flying and left the session at once.

[A session with nobody in the flight ends](../how-it-works/what-comes-back-after-something-goes-down.md#who-flies), and the joiner's PC judged that from the first pilot it reached. Now it waits until it has heard from everyone in the crew, or 10 seconds from the first. It also counts a pilot it can't reach as flying when another member says they are.

It came up by chance in a bench test of crashes, whose third pilot joined just then. A crew of two never meets it, since there's only one pilot to hear from.

**Watch for:** "so the session ends" in the log of a pilot who has just joined.
