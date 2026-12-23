---
name: Sync log
also: [SyncLog, dualInput/syncLog, dualInput.syncLog, Show Sync log, Hide playback catch-up, Clear when you press Play, keep_log, take_log, LogStep, words.ts, landed, never landed]
date: 2026-12-23
code: [src/apps/profile-extension/sync-log, src/apps/profile-extension/src/sync-log.ts, src/apps/profile-extension/src/sync-log-text.ts, src/apps/profile-extension/src/words.ts, tools/profile-builder/src/serve/sync_log.rs, src/engines/messages/src/sync.rs]
replaces: [record/areas/profiles/06-the-sync-log.md]
---

The Sync log is a live list of what Dual Input decided about each change to a control on this PC: where the change came from, what was sent or set, and whether it worked. It's a view in VS Code's bottom panel, and part of the [profile extension](../profile-extension.md), which people use to write profiles, the files that say which of an aircraft's controls to sync.

A profile's author opens it to find out why a control did or didn't follow. The decisions are those of the [sync engine](../sync/engine.md), the part of Dual Input that works out what to send to the crew and what to set in the cockpit, and the log shows them in the engine's own words.

It fills during a session's flight. Alone, an author gets a crew member's side of it by recording their own changes and playing them back with [the recorder](recorder.md). An AI tool can read the same kind of rows through [the MCP server](mcp-server.md), which keeps a log of its own.

- [What does a row in the Sync log show?](../../notes/how-it-works/what-does-a-row-in-the-sync-log-show.md) Start here with a row you don't understand.
- [How does the Sync log's view work?](../../notes/how-it-works/how-does-the-sync-log-view-work.md) Filtering, clearing, and exporting it, and what it shows after a Run.
- [How does a sync decision reach the Sync log?](../../notes/how-it-works/how-does-a-sync-decision-reach-the-sync-log.md) The way from the engine to VS Code, how long rows are kept, and what the log costs.
- [Why does the Sync log show the engine's own steps?](../../notes/decisions/why-does-the-sync-log-show-the-engines-own-steps.md)
- [The Sync log shows each decision](../../notes/changes/2026-11-26-the-engine-logs-its-decisions.md), the change that added it.

The docs show authors the log in [Testing](https://docs.dualinput.app/profile-authors/testing).
