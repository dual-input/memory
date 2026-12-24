---
title: Draft release notes from the change notes
about: [architecture/releases, project-memory]
date: 2026-12-18
type: upkeep
status: new
minor: true
---

Claude drafts a release's notes from every commit since the last release, 81 for 0.4.0, and could draft them from the release's change notes instead, which already say what changed, for whom, and what it was like before. The commits would stay what it checks them against.

It's worth doing once a release or two shows that every change since 2026-12-17 gets its note, since a change with no note would then have no line. The draft is made in `tools/release.ts` and `tools/lib/notes.ts`, by the guide in `.claude/skills/release-notes/SKILL.md` of Dual Input's repository, and [why do releases keep their own notes?](../decisions/why-do-releases-keep-their-own-notes.md) says what the notes do that the Changes page doesn't.
