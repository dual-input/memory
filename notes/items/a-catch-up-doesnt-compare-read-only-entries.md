---
title: Catch-up leaves read-only entries out
about: [sync/catch-up]
date: 2026-12-17
type: question
status: new
minor: true
code: [src/engines/sync-engine/src/state.rs]
---

When a pilot joins late and a read-only control differs from the pilot flying's, Dual Input's log doesn't show it until that control next changes, and the pilot is never told. Should a [catch-up](../how-it-works/how-does-a-catch-up-run.md) compare these controls too?

A read-only entry is a control that the aircraft's profile lists with `write: none`. Dual Input never sets it. It only compares the cockpits, and puts a difference in the log. That comparison runs when a change arrives from another pilot's PC, so a difference that was there before the pilot joined goes unnoticed.

The design had a catch-up compare them as well (`record/areas/sync/03-catch-up.md`, "Catching up state"), but the code doesn't. The pilot flying's PC leaves them out of the values it sends, so the PC that's behind has nothing to compare. That happens in `give`, in `src/engines/sync-engine/src/state.rs`, and `take` in the same file skips them too.

It matters little today, because a difference only goes to the log. It will matter once a checklist shows the pilots which controls still differ between their cockpits, which is planned for after the first version.
