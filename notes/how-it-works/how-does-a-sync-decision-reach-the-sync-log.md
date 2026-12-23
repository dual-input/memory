---
title: How does a sync decision reach the Sync log?
about: [profile-extension/sync-log, sync/state-sync]
date: 2026-11-29
code: [src/engines/sync-engine/src/lib.rs, src/features/state-sync/core/src/lib.rs, src/engines/messages/src/state_sync.rs, tools/profile-builder/src/serve/sync_log.rs, tools/profile-builder/src/serve/sim.rs, src/apps/profile-extension/src/sync-log.ts]
---

Dual Input notes each decision as it makes it and sends it straight to VS Code, where it joins the row of the change it belongs to. The [Sync log](../../parts/profile-extension/sync-log.md) is the view that lists those rows, for people who write profiles, the files that say which of an aircraft's controls to sync. While no VS Code or AI tool is connected, nothing is noted or sent.

```text
in the core, Dual Input's program     in VS Code

sync engine   →  state sync        →  language server  →  extension      →  the view
notes a step     sends the steps      keeps the rows      keeps a copy      draws them
```

## The engine notes it

The [sync engine](../../parts/sync/engine.md) decides what to send to the crew and what to set in the cockpit. Each place in its code that decides something also notes a step: which row it belongs to, the time, the entry (one control or event in the profile), and what was decided.

- **A step joins the change that led to it.** Whatever a write leaves behind, such as the value it waits to read, carries its row's number. So when the control reads that value, the step goes on the row of the change that asked for it.
- **The log is off until someone wants it.** A step is only built while it's on.
- **It never affects a decision.** Nothing in the engine reads the log. The engine does use a row's number, to know which write an event it expects belongs to, but that number is the same with the log on or off.
- **Rows are numbered from 1 each time the profile loads,** whether the log is on or not.

## State sync sends it

[State sync](../../parts/sync/state-sync.md) runs the engine inside the core, Dual Input's program on the PC. After each call to the engine, it sends the new steps in one message, `SyncLog`, along with which load of the profile they belong to and who sent the change: a crew member by name, or the recorder's playback.

It turns the log on while at least one profile extension of the core's own version is connected. The MCP server, which gives AI tools the extension's features, counts as one too, since it runs the same language server. A pilot who never uses either never turns the log on.

It's a message sent once, and not a piece of the core's state that clients watch, because [state is sent whole each time it changes](how-does-a-unit-reach-the-cores-clients.md). A growing log would be sent again and again.

## The language server keeps it

The extension's [language server](../../parts/profile-extension/language-server.md) puts each step on its row and keeps the last 10,000 rows, dropping the oldest first.

| The rows stay through | They go when |
| --- | --- |
| a save that reloads the profile, so the rows before and after a fix can be compared | the author presses Clear |
| a restart of the core | [Play is pressed](how-does-the-sync-log-view-work.md#clearing-it) in the recorder, unless that's turned off |
| the end of the session, so a flight can be read afterwards | VS Code closes, or its language server restarts |

It also works out what the engine doesn't say:

- **The time of day,** from when a row's first step arrived. The engine's own times only count up, and give the time between steps.
- **Which rows are still under way,** and the [notes under a row](what-does-a-row-in-the-sync-log-show.md#the-notes-under-a-row).
- **Rows cut off by a reload.** The first step from a newer load marks every unfinished row of an older one.

A step whose row began before the extension connected is dropped, so a write already under way at that moment never shows.

Each language server has rows of its own. Two VS Code windows, or VS Code and an AI tool, each have their own log, and clearing one leaves the other.

## The extension shows it

The server sends the extension each row that changed. The extension keeps a copy of all of them, because VS Code throws a view's page away while it's hidden. It passes changes to the view at most every 100ms, so a moving lever redraws the view 10 times a second and not once a frame. [How does the Sync log's view work?](how-does-the-sync-log-view-work.md) goes on from there.

## What it costs

**While it's off, nothing we could measure.** We timed the engine's calls on our development PC on 2026-11-25, with 200 entries, before the log was added and after. Each pair took turns, and these are the best of 7 runs:

| Version | Before the log | With the log, off |
| --- | --- | --- |
| The first one | 622 to 692ns a call | 710 to 754ns |
| The one that shipped | 627 and 635ns | 453 and 461ns |

The first one copied some values before it checked whether the log was on. The one that shipped checks first. It's faster than before the log only because the same work also made the engine skip an empty list on each frame. That saving is larger than the log's checks, so their own cost can't be told apart from it. The program that timed this wasn't kept.

**While it's on, well inside its budgets:**

| What | Measured | Budget |
| --- | --- | --- |
| From an input reaching the core, such as a reading, to its step reaching a program connected to the core | 0.4ms at the median, 1.2ms at the 95th percentile, 2.1ms at most | 150ms at the 95th percentile, to the view |
| The largest message, with a lever moved for 3 seconds | 253 bytes, of 247 messages | 64 KiB |
| The core's slowest input in that run | 383µs | 1ms |

The first row is from the Black Square Baron 58P in MSFS 2024 on 2026-11-26, over 1,014 steps (`experiments/areas/profiles/results/2026-11-26-sync-log-in-the-sim.txt`). A script stood in for the language server, so it leaves out the last part of the way, where the extension alone can add up to 100ms. The other two are from [the bench](how-is-sync-tested.md), on 2026-11-25.

The 10,000 rows should take under 10 MB, estimated at about 500 bytes a row and not measured. They last a long time in normal use: a 16-minute session of testing a Cessna 172's profile made 2,284. A lever moved without a pause would fill them in under 2 minutes, by calculation, at 89.2 changes a second.

## The log of a recording

Every core records its inputs, so [replaying a pilot's recording](how-is-a-recording-replayed.md) with the log on could show why each control did what it did in a flight that's over. Nothing builds that yet. Three things keep it possible, so keep them true:

1. A step says everything a reader needs, with no help from the language server.
2. The log changes nothing the engine decides, so a replay with it on still matches the flight. The steps would have to leave by a way that isn't one of the core's outputs, since a replay compares those.
3. Rows are numbered whether the log is on or not, so a row has the same number in the replay as in the flight.

## In the code

- `keep_log`, `take_log`, and `row` in `src/engines/sync-engine/src/lib.rs`, and `note_state`, `note_event`, and `note_slot`, which check that the log is on before a step is built.
- `joined`, `left`, and `send_log` in `src/features/state-sync/core/src/lib.rs`.
- `SyncLogRows` in `tools/profile-builder/src/serve/sync_log.rs`, and `show_log` in `sim.rs` beside it, which sends the notification `dualInput/syncLog`.
- `SyncLogMirror` in `src/apps/profile-extension/src/sync-log.ts` is the extension's copy.

What the engine logs in each case is checked by its own tests, in `src/engines/sync-engine/tests/engine.rs`, so a new decision needs its step there too. The bench's scenario `sync-log` checks what needs a core, and `tools/sim/sync-log.ts` runs in the sim, with a person moving the controls.

## History

- 2026-11-29: Pressing Play left the earlier rows in the log.
