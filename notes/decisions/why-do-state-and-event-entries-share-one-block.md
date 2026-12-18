---
title: Why do state and event entries share one block?
about: [profiles]
date: 2026-11-30
rests_on: []
code: [src/engines/profile-engine/src/check.rs, src/engines/profile-engine/src/blocks.rs, src/engines/profile-engine/src/bundle.rs]
---

So a profile can be laid out the way the cockpit is, with a panel's switches and its buttons together under one heading. A profile has two kinds of entry. A state entry is for a control with a value, such as a switch, which every cockpit keeps the same. An event entry is for something that only happens, such as a press, which the other cockpits repeat. Both go in the block `state:`, and each entry's own line says which kind it is: `read:` for a state entry, and `on:` for an event entry.

From the Baron 58P's test profile, a switch and a button of its autopilot:

```yaml
state:
  # ═══ AUTOPILOT ══════════════════════════════════════════════════════════════════════════════════
  ap_master:
    name: Autopilot
    read: A('AUTOPILOT MASTER', 'Bool')
    write:
      toggle: K('AP_MASTER')
  go_around:
    name: Go around
    on: K('AUTO_THROTTLE_TO_GA')
    write: K('AUTO_THROTTLE_TO_GA')
```

[Reading and writing](https://docs.dualinput.app/profile-authors/reading-and-writing) teaches authors when to choose each, and [what a profile entry tells the sync engine](../how-it-works/what-does-a-profile-entry-tell-the-sync-engine.md) says what each kind does.

## Why one block

**Sections.** The entries of a long profile are grouped under headings, comments such as `# ═══ AUTOPILOT`, which the profile extension shows as an outline. With a block for each kind, the 58P's autopilot modes and its go-around button sat 650 lines apart. A block of each kind under every heading would have kept them apart inside each section, and YAML refuses a key repeated in one map, so a profile can't hold two `state:` blocks anyway.

**The kind on its own line.** Both kinds used to name what they follow with `watch:`, and the block said which kind it was. Now the word says it. `read: L('X')` is a value, and `on: L('X')` is a pulse, where each rise of the variable from 0 counts as one press.

We chose both on 2026-11-28, and named the block on 2026-11-30.

## Why it's called `state`

It's named for state sync, the part of Dual Input that reads it, as `displays:` holds the screens pointer sync plays presses into and `seats:` the seats the [crew's figures](../../parts/figures.md) sit in. For two days it was `entries:`, which named what the block holds rather than who reads it.

The name fits an event entry badly, since a press isn't state. Inside a write function, `state` holds only the entries with `read:`, since an event entry has no value. So TypeScript refuses `state.go_around`.

## What the checker does

- **An entry with both `read` and `on`** fails the load with `entry-kind`.
- **An entry with neither** fails with an error that names both, since either may be what the author left out.
- **An entry's key can't be `state`,** since that's a block's name. It can be `entries`.
- **A bundle keeps the kinds apart.** A bundle is the one file a pilot's core loads, built from a profile and its modules. Under `state:` it writes the state entries first and the event entries after them, each kind in the order its source gave.

## History

- 2026-11-30: The one block was named `entries:`.
- 2026-11-28: A profile held state entries in `state:` and event entries in `events:`, and both kinds named what they follow with `watch:`.
