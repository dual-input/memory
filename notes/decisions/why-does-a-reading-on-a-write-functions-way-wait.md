---
title: Why does a reading on a write function's way wait?
about: [sync/engine/readings]
date: 2026-12-02
rests_on: [what-happens-when-a-write-takes-two-presses]
code: [src/engines/sync-engine/src/state.rs]
---

Because it's probably a step of Dual Input's own write, not something the pilot did. Sending it would give the other cockpits a value nobody chose.

A write function is a script in an aircraft's profile that sets a control that a single command can't. It may press a button several times, and the control passes through other values before it reaches the right one. On the Cessna 172, a clock going from mode 0 to mode 2 passes mode 1. In a test, that [1 was sent out as the pilot's change](../findings/what-happens-when-a-write-takes-two-presses.md), while the clock itself went on to 2. In a crew, the two clocks would have ended apart.

## The rule

While a write function's value hasn't been read back, a reading that matches nothing Dual Input wrote is held. What happens next depends on the write:

- **It lands.** The held reading is forgotten, and nothing is sent.
- **It hasn't landed 1.5 seconds after its last action.** The write is [reported as failed](../how-it-works/how-is-a-write-checked.md), and the control's latest reading is treated as the pilot's change. If the control is back at the value the crew already has, nothing is sent.

This was decided on 2026-12-02, just before write functions gained `wait()`, which puts longer gaps between a script's actions and so makes such readings more likely.

## What it was chosen over

- **Sending the reading at once,** as Dual Input did before. That is what sent the clock's middle mode.
- **Dropping the reading for good.** If a pilot presses the button during a crew member's write, the write may never land. Sending the latest reading afterwards brings both clocks to the same value instead of leaving them apart.

## Why only write functions

Other kinds of write tell the engine every value they set, so each reading along the way [matches one it expects](../how-it-works/how-does-the-engine-tell-a-pilots-change-from-its-own-write.md). A function gives only the value it ends at. The engine has no way to know what comes between.

## What it costs

- **A pilot's change can be late.** If they move the same control before the write lands, their change goes out only once the engine gives up on the write.
- **A rounded result is late too.** If the sim rounds what a function wrote, the reading doesn't match, so it's held until the write is reported as failed. A function avoids this by calling `expect()` with the value the control will read.

In the code, `on_its_way` in `src/engines/sync-engine/src/state.rs` decides whether a reading is held, and `check` sends it if the write fails. [The Sync log](../../parts/profile-extension/sync-log.md), which profile authors use to see what the engine did, shows a held reading as `passes`.
