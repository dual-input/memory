---
title: Shadow values can be wrong after a core restart
about: [sync/engine/shadow-values, sync/catch-up]
date: 2026-11-24
type: bug
status: later
minor: true
---

If Dual Input's main program, the core, crashes and restarts in flight, it can lose track of where some controls stand. From then on, those controls can differ between the cockpits, and nothing shows it.

This only concerns controls with a [shadow value](../how-it-works/how-does-a-shadow-value-work.md), Dual Input's own count of a control whose real value the aircraft doesn't show. The count is kept in memory, so a crash loses it. What replaces it depends on who else is in the session:

- **Another pilot is flying.** The restarted core copies the count from the pilot flying's PC as part of its [catch-up](../../parts/sync/catch-up.md), and doesn't turn the control. That's wrong if either pilot turned the control while the core was down, because the turn reached only one of the two aircraft.
- **There's nobody to copy from,** because the core came back alone or both pilots' cores restarted. This is worse: the core that takes control starts every count at the default in the aircraft's profile, wherever the control really stands. A PC that catches up from it later gets the same wrong count.

Dual Input can't correct the count by itself, since it can't read the control.

Both cases are known limits, because [a core crash is a bug to fix](../decisions/why-does-a-crashed-core-come-back-as-a-late-joiner.md), not a state to recover from. The first has been one since the design, and we accepted the second on 2026-11-24. As of 2026-12-15, no published profile used a shadow value, so no pilot could run into this yet.

In the code, `take` in `src/engines/sync-engine/src/state.rs` copies the counts after a restart, and `add_state` starts them at the default.
