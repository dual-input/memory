---
title: Why is the Claude Code that drafts release notes pinned?
about: [architecture/releases]
date: 2026-12-23
rests_on: []
code: [tools/lib/notes.ts]
---

So that a new Claude model drafts our release notes only once we've seen that it's a good one, and we raise the version by hand (user, 2026-12-23).

The release workflow runs Claude Code, Anthropic's command-line program, to draft each release's notes. It asks for the model by the name `opus`, and the version of Claude Code decides which Opus that is. So the pin, `CLAUDE` in `tools/lib/notes.ts`, holds the model as well as the program. Measured on 2026-12-23, by running each version with `--model opus`:

| Claude Code | `opus` is |
| --- | --- |
| 2.1.347, the pin until 2026-12-23 | Opus 5.5 |
| 2.1.352, npm's `stable` that day | Opus 5.5 |
| 2.1.357, npm's `latest` that day, and the pin since | Opus 5.6 |

Nothing raises the pin or says it's behind, so the notes stay on an older Opus until someone thinks of it.

We weighed installing npm's `stable` each time instead, which would keep up by itself. The user edits the notes before they're published, so a worse draft wouldn't go out, but a bad update to Opus would reach us without anyone choosing it.

To raise it, run the new version with `--model opus --output-format json`, whose `modelUsage` names the model that answered.
