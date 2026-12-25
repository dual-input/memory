---
name: Masking
also: [mask, notification group, group priority, SIMCONNECT_GROUP_PRIORITY_HIGHEST_MASKABLE, maskable, soft takeover, mixed flight controls]
date: 2026-12-18
---

Masking is how a program connected through [SimConnect](../simconnect.md) catches one of the sim's key events before the aircraft acts on it, so the aircraft never gets it. With it, a program could keep a pilot's own yoke or throttle out of the sim, and pass the input on changed, or not at all.

A program hears key events through a notification group, which it gives a priority. Groups hear an event in order of their priority, and a group marked maskable at the highest maskable priority, 10,000,000, can stop the event there.

Dual Input masks nothing yet. One idea would use it: [picking up the levers as control passes](../../../notes/items/pick-up-the-levers-as-control-passes.md). Its core takes a masking group as soon as it connects to the sim all the same, so that a later feature's mask sits ahead of an aircraft's own.

## What a mask does

- [Can a program keep the pilot's own controls out of the sim?](../../../notes/findings/can-a-program-keep-the-pilots-own-controls-out-of-the-sim.md) Yes, for controls bound in the sim, and they come back when the program dies.
- [How does a program get its mask ahead of an aircraft's?](../../../notes/findings/how-does-a-program-get-its-mask-ahead-of-an-aircrafts.md) By taking its priority first, as Dual Input's core does.
- [At which priority does a sent-back input reach the aircraft?](../../../notes/findings/at-which-priority-does-a-sent-back-input-reach-the-aircraft.md)
- [Does masking hold back a lever SPAD.neXt drives?](../../../notes/findings/does-masking-hold-back-a-lever-spad-next-drives.md) No.
- [Does clearing a notification group cut off another?](../../../notes/findings/does-clearing-a-notification-group-cut-off-another.md) On the same connection it does.

[How late can a pilot's own pitch and roll input be?](../../../notes/findings/how-late-can-a-pilots-own-pitch-and-roll-input-be.md) is what [mixing both pilots' controls](../../../notes/items/mix-both-pilots-flight-controls.md), an idea we dropped, would have had to fit in.
