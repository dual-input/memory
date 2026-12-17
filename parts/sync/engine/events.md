---
title: An event entry fires on the other PCs when it fires on one, and three filters keep one press from applying twice
kind: overview
name: Event entries
also: [event entry, token, ignore, double-fire, pulse]
date: 2026-12-17
code: [src/engines/sync-engine/src/events.rs]
---

[How an event entry syncs](../../../notes/how-does-an-event-entry-sync.md) has the whole path.
The filters, in the order the engine asks them:

1. [The double-fire filter](../../../notes/how-is-an-input-event-reported-twice-filtered.md): did the sim report one press twice?
2. [Tokens](../../../notes/how-does-an-event-entry-sync.md): did our own write fire this?
3. [`ignore`](../../../notes/how-does-ignore-work.md): does the profile say another entry's action fires this too?
