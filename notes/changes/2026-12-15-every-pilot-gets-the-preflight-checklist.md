---
title: Every pilot gets the Preflight Checklist, and authors can add to it
about: [sync/state-sync, efb-app/session-tab, profiles]
for: [pilots, profile authors]
date: 2026-12-15
commits: [23bd3364]
code: [src/engines/profile-engine/src/features/state_sync.rs, src/features/state-sync/core/src/lib.rs, src/platform/efb-shell/src/session/checklist.tsx]
---

Every pilot in the crew now gets the Preflight Checklist, where only the pilot flying did, and the author of an aircraft's profile can add items to it.

- **Every pilot gets it,** because each PC steps its counted controls from its own count, a control's [shadow value](../how-it-works/how-does-a-shadow-value-work.md). One pilot's knob at its default says nothing about another's.
- **Authors can add items,** in a `checklist:` block in the profile, for what Dual Input can't sync, such as a display's page. Each has a `name`, a `value` and, if it helps, a `description`. They come after the counted controls.
- **Older versions refuse it.** Dual Input 0.4.0 and older can't load a profile with that block, so published profiles had to wait for the next release to use one.
- **A pilot who joins later** doesn't see a checklist.

It landed on the same day as [the fix that keeps controls set during preflight where a pilot left them](2026-12-15-shadow-values-wait-for-preflights-end.md).
