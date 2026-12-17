---
title: What happens to a change a PC may not send?
about: [sync/engine/who-sends]
date: 2026-11-17
code: [src/engines/sync-engine/src/state.rs]
---

It stays off the network, and the PC moves the control straight back to the value the crew shares. For example, if the pilot who isn't flying bumps their throttle, their own PC returns it to the pilot flying's setting, and nobody else sees it move.

## Which changes are put back

| Change | Who may send it |
| --- | --- |
| A control that belongs to the pilot flying, such as an engine lever or the trim | Only the pilot flying's PC |
| Any control, while the PC runs its own [catch-up](how-does-a-catch-up-run.md) to the pilot flying's cockpit | Not this PC, until the catch-up ends |
| The simulation rate, which is how fast the sim's time runs | Only the pilot flying's PC |

Each control that syncs has an entry in the aircraft's profile. An entry belongs to the pilot flying if it says `owner: pilot_flying`. Otherwise it's shared, and anyone may move it.

## How a control is put back

For each entry, the PC keeps a **synced value**: the latest one it sent, received, or got in a catch-up. When the sim reports a change that Dual Input didn't make and the PC may not send, the PC writes the synced value back.

- It does this for every such change, so a lever that keeps moving keeps being put back. If a put-back takes several steps, it finishes before another starts.
- It doesn't check that the write worked, and the pilot gets no message about it. During a catch-up, other than the one at the end of preflight, the banner warns that anything they move will be reset.
- During a catch-up, it also undoes the switches the aircraft restores by itself after loading.
- If the entry has a [tolerance](how-does-a-tolerance-work.md), movements are ignored until they add up to that much.
- It can't hold a control that the aircraft keeps moving by itself, as [a following aircraft's autopilot does with the trim](../findings/what-happens-to-the-58ps-autopilot-while-it-follows.md).

The simulation rate isn't a profile entry. The PC steps it back one notch at a time.

## When nothing is put back

Some changes are neither sent nor undone:

- **Before preflight ends.** Preflight is the crew's preparation before the flight, and the rest of sync starts when it ends. The simulation rate is the exception: it's stepped back as soon as the pilot's aircraft has loaded.
- **The entry has [stopped syncing](when-does-an-entry-stop-syncing.md).** Each aircraft then runs its own copy.
- **The entry is only read, never written.**
- **The PC has no synced value yet.** This can happen to the pilot who flew first. If they never moved a lever while flying, and the new pilot flying hasn't moved it either, it stays where they put it.
- **It's an event during a catch-up.** An [event entry](how-does-an-event-entry-sync.md) records that something happened, so there's no earlier value to return to.

## In the code

- `local_change` in `src/engines/sync-engine/src/state.rs` decides whether to send or put back. The test `a_pilot_flying_entry_moved_on_a_following_machine_is_put_back_and_never_flagged` shows it.
- `occurred` in `events.rs`, beside it, handles events.
- `follow` in `src/features/rate-and-pause/core/src/lib.rs` handles the simulation rate.

See also [why a following pilot's change is put back](../decisions/why-is-a-following-pilots-change-put-back.md).
