---
title: Log lines from write functions
about: [profiles/sandbox, profile-extension/sync-log]
date: 2026-12-25
type: feature
status: later
code: [src/engines/sync-engine/src/script.rs, src/engines/profile-engine/src/levels.rs, src/engines/messages/src/sync.rs, tools/profile-builder/src/serve/sync_log.rs, src/features/authoring/core/src/live.rs, src/apps/mcp-server/src/tools.rs]
---

People who write a profile, the file that says what syncs in an aircraft, could print a value from their code and see it while they test. A write function is a small piece of JavaScript in a profile that works out what to press or set in the cockpit. Today it can show only what it sent, so when it sends nothing, its author can't see why.

Of the ideas we kept on 2026-12-25, this is the one to build first, since it helps the people writing profiles now. It takes a short design before any code.

## What the user asked for

All of this is from 2026-11-29 (user). An author calls `log()` with whatever they want to see:

```js
log(state.clock_top_mode, presses)
```

Each line then shows up where they already look:

- **In the Sync log,** the list of what synced and how, as a step of the row that ran the function, in order among what it wrote.
- **In the preview of [Run](../how-it-works/how-does-run-try-one-entry-in-the-sim.md),** the button that tries one entry, under what Run would send, as the author types a value.
- **To AI tools,** in what the MCP server's `run` and `sync_log` return, so an agent that writes a profile reads it too.
- **In the editor,** muted after the call itself: the line it printed last, and what made the function run, such as a crew member's change or a Run. Hovering shows the call's earlier lines, and a click on a line that came from a Sync log row opens that row.

## Why

The clock in the Cessna 172 has a button that steps through its modes, so its function counts the presses it needs:

```js
const presses = (value - state.clock_top_mode + 3) % 3
if (presses > 0) write(B('INSTRUMENT_CLOCK_OAT_Push')).repeat(presses)
```

When it sends nothing, the clock may have been right already, or `state` may have been out of date. The Sync log looks the same for both. One `log()` would tell.

The editor once had a hint at the end of one line in every entry, which repeated what the Sync log said, and we took it out on 2026-11-26. This is different, since it shows only where an author asked for it.

## What a design has to take care of

Each was checked against the code on 2026-12-25.

### In the function

- **It must do the same work whether anyone is watching.** A function is stopped [after a set amount of work](../decisions/why-does-the-sandboxs-time-limit-count-work-not-the-clock.md), and a recording has to replay exactly. So `log()` returns nothing, and costs the same with the Sync log on or off. Turning the values into text should happen only while it's on, so that pilots don't pay for it.
- **Making that text can itself count as work.** The engine collects what a function did inside the same call that's being limited (`Script::run` in `src/engines/sync-engine/src/script.rs`), and reading an object can run code of the author's. Whether that can change where a function is stopped is unverified. A test settles it: log an object with a getter, close to the limit, with the Sync log on and then off. It belongs beside `the_log_changes_nothing_the_engine_decides_and_holds_nothing_while_off` in `src/engines/sync-engine/tests/engine.rs`.
- **A function that fails loses its lines.** If it throws or is stopped, the engine never collects what it did. That's when an author needs the lines most, so they have to come back with the error.
- **An object may show its later state.** The engine reads after the function ends, so an object that's logged and then changed would show the change (inference).
- **There's no `JSON` and no `console`.** [Scripts don't have them](../how-it-works/what-javascript-does-a-write-function-get.md), so the engine has to turn objects into text itself. An author who tries `console.log` gets an error, which could name `log()`.
- **A loop could print thousands of lines.** Messages to the editor should stay under 64 KiB, but today a bigger one is only warned about and still sent, so a run needs a cap on its lines.

### In the Sync log and Run

- **A line is a new kind of step.** It needs its own word in the core's messages, the language server, and the extension. A row's result is the word of its latest step, so a log line must not become the result.
- **Order.** A function's writes show together as one step, split where it waits. A line between two writes would split them too.
- **Run has no row in the Sync log.** Its lines have to travel with its preview and its result.
- **Run calls a function more than once.** One press can run it three times, and the preview runs it again whenever the value in the cockpit changes. The design has to say whose lines count.
- **An author sees only their own PC.** A function runs where the cockpit has to change. Alone, that's from Run, a playback, or a value being put back. When their change goes to a crew member, the lines are on that member's PC.

### In the editor

- **Which call printed a line.** Nothing marks that today. The builder would have to add each call's place as it builds the profile, which changes the built file and its hash.
- **How to draw it.** A clickable text after a line is possible in VS Code with an inlay hint (documented, `InlayHintLabelPart.command`). We draw [live values](../how-it-works/how-does-the-extension-show-live-values.md) another way, because inlay hints have one color for everything and an author may have turned them off. That has to be weighed against the click.

## What to decide

- **Whether a published profile may keep its `log()` calls.** On a version of Dual Input without `log()`, the profile loads, but the function fails when it gets to the call and writes nothing. That's [how additions work until 1.0](../how-it-works/when-can-a-live-profile-use-what-a-new-release-adds.md).
- **What happens to a profile that already has a `log` of its own.** The name would become [one that scripts can't declare](../decisions/why-cant-a-script-declare-the-names-dual-input-gives-it.md), so that profile would stop building.

## What it touches

| Where | What |
| --- | --- |
| `src/engines/sync-engine/src/script.rs` and `once.rs` | `log()` itself, and handing its lines back |
| `src/engines/profile-engine/src/levels.rs`, and `src/engines/profile-engine/levels/1/declarations.d.ts`, which is written from it | What the profile format offers, and its types |
| `src/engines/profile-build/src/driver.js` | The reserved name, and marking each call's place |
| `src/engines/messages/src/sync.rs` and `authoring.rs` | The new step, and Run's lines |
| `src/features/state-sync/core/src/lib.rs`, and `src/features/authoring/core/src/live.rs` | Sending both to the editor |
| `tools/profile-builder/src/serve/sync_log.rs`, and `src/apps/profile-extension/src/words.ts` | Showing them |
| `src/apps/mcp-server/src/tools.rs` | The same for AI tools |
| `docs/profile-authors/functions.mdx` | Telling authors |
