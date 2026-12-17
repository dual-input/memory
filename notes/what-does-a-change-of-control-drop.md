---
title: What does a change of control drop?
kind: how it works
about: [sync/cockpit-stream]
date: 2026-10-25
code: [src/platform/cockpit-stream/src/order.rs, src/platform/cockpit-stream/src/lib.rs]
---

When control passes from one pilot to another, Dual Input drops whatever the old pilot flying did in the cockpit that the change of control didn't take into account. In a takeover, that's anything the new pilot's PC hadn't applied yet. It covers switches, knobs, one-time events, and presses on displays.

Control decides who is the pilot flying, whose cockpit the others follow.

## What that means in practice

| What happened | What is dropped |
| --- | --- |
| The connection was cut, and the other pilot took control | Everything the old pilot flying did alone, from the cut until their PC learned of the takeover |
| The old pilot flipped a switch just as the other took control | That switch, if it hadn't reached the new pilot's PC |
| The pilot flying left the flight, so their own PC passed control on | Nothing they did before passing it |

Changes made by anyone other than the old pilot flying are never dropped this way.

## How a PC decides

Every message on the [cockpit stream](../parts/sync/cockpit-stream.md), which carries cockpit changes between the PCs, says who was flying when it was made. A change still waiting to be sent as control passes says so too, so it's judged as the old pilot's. The change of control travels on the stream too. It carries the vector clock of the PC that made it, which is [that PC's record of the messages it has applied](why-is-the-vector-clock-the-only-record.md).

When a PC gets a message the old pilot flying made before their PC learned that control had passed, it checks that clock:

- If the clock includes the message, the message applies.
- If it doesn't, the message is skipped. It still counts as applied, so nothing waits for it.
- If the change of control hasn't arrived yet, the message waits for it.

The rule is the same for a live message and for one [replayed after a cut](how-does-a-replay-after-a-cut-link-work.md).

## Undoing what was already applied

Some PCs may have applied a dropped change before they heard of the takeover. The old pilot's own PC always has, since the change was made there. Each of them asks the new pilot flying for a [catch-up](how-does-a-catch-up-run.md), after any replay it's receiving has ended, and that sets its controls to the new pilot's values. A PC with no profile loaded, the file that lists what syncs, can't catch up.

A catch-up can't undo what a profile can't read, such as a display's page or a route typed into the flight computer. A pilot who reconnects to find control gone is told: "What you changed in that time was undone, and your pages and FMS entries may differ from" the new pilot's.

## Why it goes by the clock

The first rule dropped the old pilot's messages whenever they arrived in a replay. That would have lost good changes: if the pilot flying left while the other was still receiving a replay, their last changes would have been dropped, though they came before the handover. We chose the clock rule in October 2026.

## In the code

- `next` in `src/platform/cockpit-stream/src/order.rs` makes the decision. The test `a_change_of_control_drops_what_the_new_pilot_flying_hadnt_seen` shows it.
- `control_applied` and `ask_after_drop` in `src/platform/cockpit-stream/src/lib.rs` start the catch-up.

## History

- 2026-10-12: The rule was to drop the old pilot's messages that arrived in a replay. A pilot who left while the other was still replaying would have lost their last changes.
