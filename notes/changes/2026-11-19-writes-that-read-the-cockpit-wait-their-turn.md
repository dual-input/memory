---
title: Linked autopilot modes no longer undo each other
about: [sync/engine/writes]
for: [pilots]
date: 2026-11-19
commits: [927c2f7c]
code: [src/engines/sync-engine/src/state.rs]
---

When one pilot switches the autopilot from vertical speed to altitude hold, the other pilot's autopilot now ends up in altitude hold too. Before, the two changes arrived together and could undo each other, as they did in a Baron 58P on our first flight with friends.

Turning on altitude hold also turns vertical speed off, but that takes a moment to show. Dual Input looked too early, saw vertical speed still on, and pressed its button to turn it off. That turned it back on, and altitude hold off.

Now a write that looks at the cockpit before it acts waits until the writes to other controls show there. There are three kinds:

- a toggle, which presses a button only if the switch isn't already right;
- a stepping write, which turns a knob click by click from where it stands;
- a write function, a script in the aircraft's profile.

[Why do writes that read the cockpit wait in the sync engine?](../decisions/why-do-writes-that-read-the-cockpit-wait-in-the-engine.md) has the measurements, and why we didn't check inside the sim instead.

We tested it on the bench, where a stand-in for the sim copies how the two modes affect each other. The test fails without the wait and passes with it.

**Watch for:** a control that follows up to 1.5 seconds late, or a [catch-up](../how-it-works/how-does-a-catch-up-run.md), which sets a whole cockpit to the pilot flying's values, that takes many seconds. Both mean that a write ahead never landed, since the others wait until it's given up on. The log names it, in a line "a write never landed".
