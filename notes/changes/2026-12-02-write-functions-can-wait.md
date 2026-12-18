---
title: Write functions can `wait()`
about: [sync/engine/writes, sync/engine/readings]
for: [profile authors]
date: 2026-12-02
commits: [a6ac0b88, c13a8f06]
code: [src/engines/sync-engine/src/state.rs, src/engines/sync-engine/src/runs.rs]
---

An aircraft's profile can now simply say how long Dual Input holds a button down, or pauses between two presses. It does that in a write function, the JavaScript a profile uses to set a control that one plain write can't, and such a function can now call `wait()` between two actions. Values the control passes on the way are no longer sent to the crew as if a pilot had set them.

The BARO button on the C172's autopilot prompted it, since a long press does something else than a short one. Its function had made time pass with 16 writes to a variable that does nothing, 100ms apart, which cluttered the sim and the Sync log, Dual Input's list of what it did. The log now shows a write's waits, and the values it passed.

## What else changed

A write with a wait in it takes time, and a lot can happen meanwhile. Three rules changed for that, and a fourth now covers waits too:

- **Values on the way stay on the PC.** Turning the C172's clock from mode 0 to mode 2 takes two presses and passes mode 1. With the presses 300ms apart, mode 1 went out as the pilot's change. Now [a reading on the write's way waits](../decisions/why-does-a-reading-on-a-write-functions-way-wait.md), and is dropped if the write lands. If its check gives up, 1.5s after its last action, the latest reading goes out, unless it's the value the crew already has.
- **A newer value waits for the running function.** It then starts from where that function lands. It used to cut the function short and start from a value the control never reached. This is for state entries, the controls synced by their value. A newer firing of an event entry, a control synced by its presses, still replaced the running write.
- **An event is known as Dual Input's own for longer.** The mark that stops it from being sent back as a pilot's press, its token, now lasts until 1s after the write's last action. A held button might report its press only when it's released.
- **Later changes wait their turn.** The cockpit stream, which [keeps the crew's changes in order](../how-it-works/how-does-the-cockpit-stream-keep-order.md), holds every later change to another control until the write's last action, as it already did for a write that sends several steps.

[When a write waits](../how-it-works/when-does-a-write-wait.md) and [how a write function runs](../how-it-works/how-does-a-write-function-run.md) have more.

**Watch for:**

- A pilot's own change reaching the crew late, up to 1.5s after the write's last action, on a control whose write function hadn't read back yet. That's the price of the first rule.
- Everything after one change arriving late. A long `wait()` in that control's function holds the stream.
- A button that stays pressed. [A reload during a held press](../items/a-reload-during-a-held-press-leaves-it-held.md) leaves it held.
