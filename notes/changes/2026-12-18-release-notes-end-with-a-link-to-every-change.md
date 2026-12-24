---
title: Release notes end with a link to every change
about: [architecture/releases, project-memory]
date: 2026-12-18
commits: [b869acc9]
code: [tools/release.ts]
---

Every release's notes on GitHub now end with a line that links to this memory's Changes page, memory.dualinput.app/changes, where every change has its card, small ones too. The notes above it stay a short list for pilots and profile authors, as [why do releases keep their own notes?](../decisions/why-do-releases-keep-their-own-notes.md) explains.

`pack`, in `tools/release.ts`, adds the line, `NOTES_END`, below the merged release pull request's description as it writes `release-notes.md`, which `vpk upload github` makes the release's body. So the description stays the user's words alone. The draft step takes the line off the recent releases it shows Claude as examples, so Claude doesn't copy it into a draft.

**Watch for:** the line twice at the end of a release's notes, which means a draft copied it after all, or not at all, which means `pack` ran outside the release workflow.
