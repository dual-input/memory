---
title: Controls set during preflight stay put
about: [sync/engine/shadow-values, sync/state-sync]
for: [pilots]
date: 2026-12-15
commits: [02e8afab, 23bd3364]
code: [src/engines/sync-engine/src/state.rs, src/features/state-sync/core/src/lib.rs]
---

A knob that a pilot sets during preflight, as the Preflight Checklist asks, now stays there when the flight starts. Before, Dual Input could turn it back. Every pilot in the crew now gets that checklist too, where only the pilot flying did, and the author of an aircraft's profile can add items to it.

## Why a knob turned back

Some controls never show their value, so Dual Input counts their steps from a default. That count is the control's [shadow value](../how-it-works/how-does-a-shadow-value-work.md), and it's only right if the control was at its default when the count began. That's why the checklist asks for it.

But turns during preflight were counted as well. Take a knob whose default is 80, and that loaded at 83. The pilot turns it down 3 steps to 80, and the count goes from 80 to 77. At the start of the flight, Dual Input turned it up 3 steps to make up for that, back to 83.

Now a pilot's turns don't count until preflight ends. The Sync log, Dual Input's list of what it did, still shows them, as `not sent during preflight`. A test of the sync engine found this. No published profile counted a control yet, so no crew met it.

## The checklist

- **Every pilot gets it,** because each PC steps its controls from its own count. One pilot's knob at its default says nothing about another's.
- **Authors can add items,** in a `checklist:` block in the profile, for what Dual Input can't sync, such as a display's page. Each has a `name`, a `value` and, if it helps, a `description`. They come after the counted controls.
- **Older versions refuse it.** Dual Input 0.4.0 and older can't load a profile with that block, so published profiles had to wait for the next release to use one.
- **A pilot who joins later** doesn't see a checklist.

**Watch for:** a counted control that's off by the same amount all flight. Its pilot left it off its default at the start.
