---
title: A pilot sees sync only when it can't do its job, or while it's catching them up
kind: how it works
about: [sync/state-sync]
date: 2026-12-15
code: [src/features/state-sync/core/src/notices.rs, src/platform/cockpit-stream/src/lib.rs]
---

| When | What they see |
| --- | --- |
| A write never landed, an entry stopped syncing, or an `instrument()` path couldn't be read | A card: "Couldn't sync Beacon", "Yours may differ from Ana's." Once for each entry in each load. |
| More than one within 6s | The same card, as "Couldn't sync 3 controls", with their names |
| A late join's catch-up, or a replay | "Catching up with Ana", "Anything you move in the cockpit now will be reset.", then "Caught up with Ana" |
| The catch-up at preflight's end | Nothing, since every PC does it |
| They press Ready too early | "Ready opens once your aircraft has settled, about 30s after Ready to fly" |
| They ask for control while catching up | "You're catching up with Ana." |
| Preflight | A checklist: each control that's counted, with its default, then what the profile's author wrote |

"Couldn't sync" names the pilot whose change it was, or the pilot flying.

Nothing tells a pilot about a change that lost, a put-back, or a read-only entry that differs.
Profile authors see all of it in the Sync log of the VS Code extension, in the engine's own words.
