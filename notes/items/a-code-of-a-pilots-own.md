---
title: A code of a pilot's own
about: [session]
date: 2026-10-04
type: feature
status: dropped
---

Each pilot would have a permanent invite code, or a username, that never changes, so friends who fly together often wouldn't need a new code each time. Pilots would get them first come, first served. We left it out because Dual Input would then have to know a pilot from one session to the next, as an account does, and nothing else in it needs that.

Today every session has a new code, and a pilot is known by [an ID drawn for that session alone](../decisions/why-are-sessions-and-pilots-named-by-random-ids.md). The key their connections are made with is new each time too, so that our servers can't link one pilot's sessions. A permanent code would give that up. Anyone who ever had it could also keep trying to join.

A pilot doesn't need the code again [after a crash of Dual Input](../how-it-works/what-comes-back-after-something-goes-down.md#how-a-core-comes-back), since their PC rejoins the session by itself.

We'd look again if something else gave pilots an account.

## History

- 2026-10-04: Dropped, since nothing else needs to know a pilot from one session to the next.
