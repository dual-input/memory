---
title: The Sync log shows each decision
about: [sync/engine]
for: [profile authors]
date: 2026-11-26
commits: [82c0d5c0]
code: [src/engines/sync-engine/src/lib.rs, src/engines/messages/src/sync.rs]
---

People who write aircraft profiles can now see why a control did or didn't sync on their PC. The Sync log, a new view in our [VS Code extension](../../parts/profile-extension.md), lists every change and each step Dual Input took for it.

The steps come from the [sync engine](../../parts/sync/engine.md), the part of Dual Input that decides what to send and what to write. It logs each decision as it makes it.

## Reading the log

Each row is one cause, such as a change that arrived from a crew member, and opens to show its steps. These are some of them:

| Step | What it means |
| --- | --- |
| `arrived` | A crew member's change reached this PC |
| `waits for` | The write [waits](../how-it-works/when-does-a-write-wait.md), for example for another control's write to show |
| `writes` | What was sent to the sim |
| `pending` | The value the control should now read |
| `read back` | The control read that value |
| `landed` | The write is done and confirmed |

## Words that changed in the code

The log and the code use the same words, so a word someone quotes from the log can be found in the code. Some of the code's words changed for that:

| Now | Before | What it is |
| --- | --- | --- |
| `synced` | `held`, "the value it holds" | The value this PC keeps for a control, from the last change sent or received |
| `waiting` | `held` | A write waiting its turn behind another |
| `awaiting_reading` | `waiting`, "held" | A write waiting for [its control's first reading](../decisions/why-does-a-write-wait-for-the-first-reading.md) |
| read back | "echo" | A reading that confirms a write |

Older text, such as the design in `record/`, still uses the old words.

## What it costs

While no extension is connected, the log costs one check for each decision. Rows are numbered whether the log is on or not, so replaying a flight's recording with the log on gives each row the number it had in the flight.
