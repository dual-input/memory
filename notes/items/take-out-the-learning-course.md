---
title: Take out the learning course
about: [project-memory]
date: 2026-12-17
type: upkeep
status: later
project: move-the-old-record
---

`record/learn/` is a course of 32 chapters on the sim and on networking, which agents wrote for the user to learn from. The user doesn't need it anymore, and nobody ever checked it in full, so it doesn't move.

About a dozen comments in `src/` and `tools/` rest on a fact from a chapter, such as how the sim names an aircraft's path. Check each of those facts, and if no note has it yet, make it a finding. `docs/profile-authors/find-variables-and-events.mdx` lists a chapter among its sources, and [Write Coming from FS Copilot](write-coming-from-fs-copilot.md) starts from two.

The `/learn` skill, the `chapter-writer` agent, and `.claude/rules/chapter-guide.md` go with it. The `study-aircraft` skill and the `fact-checker` agent stay, so take the course out of what they say.
