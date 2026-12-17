---
title: "An entry names what to read or hear, how to write it, and who may send it, and the sync engine decides the rest"
kind: how it works
about: [sync/engine]
date: 2026-12-02
code: [src/engines/profile-engine/src/format.rs]
---

A profile holds its entries in one block, `entries:`, and `read:` or `on:` says which of two kinds each is:

- A **state entry** reads a value, so it can be compared, checked, and caught up: `read: L('BATTERY')`.
- An **event entry** hears something happen, so it's forwarded live and never caught up: `on: H('AP_PRESSED')`.

What the engine takes from each:

| Field | On | Says |
| --- | --- | --- |
| `read` | state | An `L:`, `Z:`, `O:`, or `A:` variable, an input event's value, an `instrument()`, or events to count into a [shadow value](how-does-a-shadow-value-work.md) |
| `on` | event | A `K:`, `H:`, or `B:` event, or a variable whose every rise from 0 is one firing |
| `write` | both | How to change the control, in one of [the forms a write takes](what-does-each-form-of-write-send.md), or `none` for an entry that's only compared |
| `owner` | state | `shared`, the default, or `pilot_flying`, for what only the flying machine may send |
| `default` | state | The value a shadow value starts at |
| `tolerance` | state | [How close two values count as the same](how-does-a-tolerance-work.md) |
| `ignore` | both | [Events this entry's action also fires](how-does-ignore-work.md) |

`write` is required, so a forgotten one fails the load instead of quietly making an entry read-only.

An entry should read the cause, the variable the aircraft works the control out from, and not a readout the aircraft computes.
The aircraft can rebuild a readout over what we wrote.

Controls whose meaning is their sequence are events.
The A380's refuel selector starts refueling only after AUTO, OFF, AUTO (documented in iniBuilds' A380 manual 1.2, page 28, not measured), and a catch-up would write only the last AUTO.
