---
title: Move the recorder, the Sync log, and the MCP server
about: [project-memory, profile-extension]
date: 2026-12-23
type: upkeep
status: done
project: move-the-old-record
led_to: [how-does-the-recorder-play-a-recording-back, how-does-a-playback-fly-the-recorded-path, why-does-a-playback-arrive-as-another-pilots-changes, how-closely-does-a-playback-follow-the-recording, what-does-a-row-in-the-sync-log-show, how-does-the-sync-log-view-work, how-does-a-sync-decision-reach-the-sync-log, why-does-the-sync-log-show-the-engines-own-steps, what-can-an-ai-tool-do-through-the-mcp-server, how-is-the-mcp-server-set-up, how-is-the-mcp-server-built, how-does-the-mcp-server-stay-on-the-cores-release, why-does-the-mcp-server-run-a-language-server-of-its-own, how-does-claude-code-talk-to-an-mcp-server, recordings-can-be-saved, the-recorder-doesnt-say-a-join-stopped-it, the-hover-on-no-value-leaves-out-a-case]
---

These three tell an author, or their AI tool, what a profile really did: the recorder plays their own flying back as another pilot's, the Sync log lists each change, and the MCP server hands both to an AI.

Each has a part of its own now, inside the [profile extension](../../parts/profile-extension.md): the [recorder](../../parts/profile-extension/recorder.md), the [Sync log](../../parts/profile-extension/sync-log.md), and the [MCP server](../../parts/profile-extension/mcp-server.md).

`record/areas/profiles/05-the-recorder.md`, `06-the-sync-log.md`, and `08-the-mcp-server.md` are gone, and the profiles log lost its 30 entries on them, which leaves the ones on getting and submitting profiles. Four raw results moved to `experiments/areas/profiles/results/`. The code's comments lost their links to the pages and to those entries, and the docs pages name the notes in their sources.

This was the first piece whose check also looked for what the old pages have that the notes don't, in place of a second read by another agent. It found 12 things. 11 are in the notes and items now. One stays behind: in the first run of the Sync log's test in the sim, the pilot took the 58P's heading, which moved by itself as the battery came on, for the script turning the knob. The guess was that the compass card swings as its gyro spins up, and nobody has checked it.
