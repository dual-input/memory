---
title: Take out what's left of the old record
about: [project-memory]
date: 2026-12-25
type: upkeep
status: done
project: move-the-old-record
led_to: [how-is-the-submission-bot-built, what-does-ci-run, what-does-the-a220-send-on-the-commbus]
---

`record/` is gone. Its last four files were three finished plans and the index. An agent compared the plans with the notes first, and found three small facts that no note had.

Nothing in the code, the docs, or the agents' instructions names an old page anymore. The comments in `experiments/` that do stay as they are, and [the README](https://github.com/dual-input/memory#the-old-record) says where to read those pages. The notes no longer cite decisions by number.

The memory's tool lost what only the move needed: the `missing` command, which compared an old page with the notes, and `replaces`, by which a part named the pages it took the place of. That list had come to cover only some of them.
