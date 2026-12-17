---
title: Why does the PC that's behind ask for its catch-up?
about: [sync/catch-up]
date: 2026-10-16
rests_on: []
code: [src/platform/cockpit-stream/src/lib.rs]
---

Because it's the only one that always knows it needs one. A [catch-up](../../parts/sync/catch-up.md) sets a cockpit that missed changes to the values in the pilot flying's cockpit. The PC that's behind sends a request, and the pilot flying's PC answers with its values.

This was decided on 2026-10-16. The decision names no rejected alternative, but its reasons count against the obvious one: the pilot flying's PC noticing who is behind and sending the values unasked.

## The reasons

- **Control can change hands during a catch-up.** The new pilot flying's PC has no way to know that another PC was halfway through one. The PC that's behind does, so it asks again, this time from the new pilot flying.
- **One trigger covers two cases.** A PC can use a catch-up only once it has loaded the aircraft's profile, the file that lists what to sync. Asking at that moment serves a pilot who joins late. It also serves a crew already in the air when their profile arrives, whose cockpits drifted apart in the meantime.

## When a PC asks

The pilot flying's PC never asks. Any other PC in the flight does:

- when preflight ends, if its profile is ready
- when its profile becomes ready after preflight, as for a late joiner or [a core back from a crash](why-does-a-crashed-core-come-back-as-a-late-joiner.md)
- when control passes to another pilot during its catch-up
- when [a change of control drops](../how-it-works/what-does-a-change-of-control-drop.md) a change it had already applied
- when its link to the pilot flying returns while it's still waiting for an answer

## What asking has to handle

- **The request can come too early.** If the pilot flying's profile isn't ready, their PC remembers the request and answers later. A profile counts as ready 1.5 seconds after it loads, by when its controls have been read. A code review on 2026-11-10 found that, without this wait, an answer could leave out nearly every value.
- **The answer can come too late.** If control has passed since the values were sent, the PC that's behind discards them and asks the new pilot flying.

The requests are in `src/platform/cockpit-stream/src/lib.rs`, in `maybe_ask`, `ask_now`, and `asked`. For what happens once the answer arrives, see [how a catch-up runs](../how-it-works/how-does-a-catch-up-run.md).
