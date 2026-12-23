---
title: What can an AI tool do through the MCP server?
about: [profile-extension/mcp-server]
date: 2026-12-17
code: [src/apps/mcp-server/src/tools.rs, src/apps/mcp-server/src/main.rs]
---

It can try out a profile in the sim much as its author does in VS Code: read live values, run one control's write, build the profile into the session, read what synced, and record the cockpit and play it back. A profile is the file that says which of an aircraft's controls Dual Input syncs, with an entry for each one. The [MCP server](../../parts/profile-extension/mcp-server.md) is what connects an AI tool, such as Claude Code, to the Dual Input running on the author's PC.

The AI edits the profile's files with its own tools, and the server shows it what the edits do. The docs teach authors to work this way, in [Use an AI tool](https://docs.dualinput.app/profile-authors/use-an-ai-tool).

## The tools

There are 13. Each is a feature the author already has in VS Code, and its note says how that feature works.

| Tool | What it does | In VS Code |
| --- | --- | --- |
| `status` | Says whether Dual Input runs, where its session stands, which aircraft is loaded, which profile the session flies, and whether the files differ from it | [The status line](how-does-the-dual-input-panel-work.md#the-status-line) |
| `values` | Gives the live value or error of each `read:` and `on:` line in a file, or of one entry's | [Live values](how-does-the-extension-show-live-values.md) |
| `run` | Runs one entry's write in the sim, with a value or a number of steps | [Run](how-does-run-try-one-entry-in-the-sim.md) |
| `build` | Builds the profile into [the local folder](what-is-the-local-folder.md), from which a running session reloads it, and gives its errors and warnings | [A save](what-happens-when-an-author-saves-a-profile.md) |
| `format` | Lays out the file in the profile format's layout, and says how many lines changed | [The formatter](what-does-the-formatter-change.md) |
| `tests`, `check_test` | List a file's test notes, which are comments saying what to try on a test flight, and check one off | [Test notes](what-is-a-test-note.md) |
| `sync_log` | Gives what Dual Input did with each change to a control | [The Sync log](what-does-a-row-in-the-sync-log-show.md) |
| `panels` | Lists the cockpit's displays, by the names a profile's `displays:` takes | [The display picker](how-does-the-display-picker-work.md) |
| `instrument_paths` | Lists the fields a cockpit gauge holds in its own JavaScript, with live values | [The instrument inspector](how-does-the-instrument-inspector-work.md) |
| `record`, `stop`, `play` | Record what the author does in the cockpit, and play it back as another pilot's changes | [The recorder](how-does-the-recorder-play-a-recording-back.md) |

All but `status` and `sync_log` take the full path of a profile's `.yaml` file, or of a module's, a file that several profiles share.

## Trying an edit

**Writing a file reloads nothing.** `run` takes the entry from the files as they are on disk, so an AI can try ten versions of a write with no reload in between. Only `build` puts the profile into the session.

- **`run`** answers once the write has sent its last action and the entry's readings have held still for 1.2s. That's a little longer than the 1s in which Dual Input watches for the aircraft putting the value back, so the answer can say `reverted`. It gives the outcome, what was sent, and the readings.
- **`build`** waits while the session loads the new profile, then says in `inSim` whether the session runs it. If it doesn't, `whyNot` gives [the reason](how-does-the-dual-input-panel-work.md#why-a-save-isnt-in-the-sim), where Dual Input knows it. `status` gives the same two for the file last named.
- **`values`** reads only names that are in the file. To read a new one, the AI first puts it on a `read:` or `on:` line.
- **`play`** refuses while the files hold an edit that isn't built, and says that the recording is kept. The session would otherwise play the recording into the old profile, and the AI would think it had tested its edit.

In a session, `status` also gives the folder of the aircraft's package on the PC, when it has one, so the AI can read the aircraft's own files.

## Reading the Sync log

`sync_log` gives the newest 100 rows, and `earlier` says how many come before them. Calling it again with `before` set to the first row's `id` gives the 100 before those, and `entry` keeps to one entry. Empty fields are left out.

It gives less at once than its feature shows, because a flight's whole log was [more than Claude Code takes as one result](../findings/how-does-claude-code-talk-to-an-mcp-server.md#a-result-thats-too-long). `instrument_paths` gives less too: it always leaves out [the common fields](how-does-the-instrument-inspector-work.md#common-fields), which the inspector can show.

The rows start when this server started. They're its own, so clearing the log in VS Code leaves them. `play` empties them first, so afterwards they show that playback alone. The tool answers only during the flight, while the log in VS Code can still be read after it.

## When they work

| Tools | Work |
| --- | --- |
| `status`, `build`, `format`, `tests`, `check_test` | Anywhere, with no session too |
| `values`, `run`, `sync_log`, `panels`, `instrument_paths` | In a session's flight, alone or with a crew, in an aircraft the profile covers |
| `record`, `stop`, `play` | In a session's flight, alone, [once preflight is done](how-does-the-recorder-play-a-recording-back.md#when-the-buttons-are-off) |

Outside that, a tool answers with what's missing and what to ask the author for. The AI can't start a session itself. [Why does the MCP server run a language server of its own?](../decisions/why-does-the-mcp-server-run-a-language-server-of-its-own.md#why-its-tools-need-a-session) says why the tools need one.

Whether a tool may act without asking the author is up to the AI tool's own permission prompts. The server has no switch for it.

## What the AI is told

The server describes itself in a few lines that MCP sends when an AI tool connects, `INSTRUCTIONS` in `tools.rs`. They say:

- to read how profiles are written before changing one, from [the docs' list of pages](https://docs.dualinput.app/llms.txt)
- that how Dual Input works underneath is in [this memory](https://memory.dualinput.app/llms.txt), and that [reading about sync first](../changes/2026-12-17-ai-tools-read-about-sync-first.md) is a good idea
- how files, `run`, `build`, and the Sync log fit together
- which tools need a session's flight, and that the author is the one who starts it

The docs are the only copy of how a profile is written. The server carries none of it, so there's no second copy to keep right. Each tool's own description explains the fields of its answer.

## What it leaves out

- **Finding out what an aircraft's controls are called.** The AI reads the aircraft's files for that, as an author does. Whether it can work out hard controls this way is [still to be tried](../items/can-a-fresh-ai-sync-hard-c172-controls.md).
- **Hosting a session.** The extension never starts one for the author, and neither does the AI.
- **Making up a crew member's change.** A recording played back is the way to see one, and it takes the author to move the controls.
- **A history of each value.** `values` gives what a name reads now, not what it read while a control moved.

## In the sim

On 2026-11-28, Claude Code 2.1.330 ran each of that day's tools once in the Black Square Baron 58P, in MSFS 2024, and each did its job. A write edited on disk ran with no build. A recording of the beacon switched on and off played back with its two changes 2.127s apart, as recorded. Its results are in `experiments/areas/profiles/results/2026-11-28-mcp-in-the-sim.txt`. `instrument_paths` answered with live values in the Cessna 172 the next day. `tests` and `check_test` came later, and don't need the sim. Nobody has written down `status` giving a package's folder yet: the bench has no packages, and the three answers we kept, all from the Cessna 172, say there's none.

Three things the AI found unclear that day still work the same way, and the tools' descriptions now explain them:

- `sent` in the Sync log means the change went to the session, whether or not anyone else is in it.
- A Run's own change has the cause `local-change` in the Sync log, as a change made by hand does. A note on the row, `ran`, says how long before it the entry was run.
- A build that comes out the same as the profile the session runs changes nothing, so if that profile didn't come from the local folder, `status` goes on giving its `local` as false. `inSim` still says `yes`.

## In the code

- `tools()` in `tools.rs` has every tool with its description, and `call_tool` runs them.
- `QUIET_FOR` is `run`'s 1.2s. Change it with `REVERT_WINDOW` in `src/features/authoring/core/src/live.rs`.
- `LOG_PAGE` is the 100 rows.

[How is the MCP server built?](how-is-the-mcp-server-built.md) has what happens between the call and the answer.

## History

- 2026-12-17: The AI wasn't told where the docs or this memory are, so the author had to find the docs' list and hand it over.
- 2026-12-05: `check_test` took a note's text alone, so it couldn't pick between two notes with the same words. It takes a line too.
- 2026-12-04: Neither `status` nor `build` said whether the session runs what was built, or why not.
- 2026-11-29: `sync_log` gave every row since the server started. There were no tools for test notes.
- 2026-11-28: `values` gave each row's line without its entry, about 200 rows on the 58P. `status` didn't give the aircraft's folder, and there was no `instrument_paths`.
