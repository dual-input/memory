---
title: A catch-up leaves read-only entries out, so a late joiner never learns that one differs until it next changes
kind: item
about: [sync/catch-up]
date: 2026-12-17
type: question
state: new
code: [src/engines/sync-engine/src/state.rs]
---

The design had a catch-up compare them (`record/areas/sync/03-catch-up.md`, "Catching up state").
In the code, `Engine::give` filters them out of the answer, so the PC that's behind has nothing to compare.

It matters little today, since a difference only goes to the log.
It will matter once a checklist shows which controls still differ between two cockpits, which is planned for after v1.
