---
title: Of two changes to one entry every PC keeps the same one, and a change a PC may not send is put back
kind: overview
name: Who sends
also: [conflict rule, stamp, put back, owner]
date: 2026-12-17
---

Who sends is the set of rules for whose change to a cockpit control counts. Either pilot can move most controls, and if both move the same one at once, every PC keeps the same change. Some controls, such as the engine levers and the trim, belong to the pilot flying. If anyone else moves one, their PC puts it back and sends nothing.

The aircraft's profile, the file that lists what syncs, says which controls belong to the pilot flying. The rules are part of the [sync engine](../../../parts/sync/engine.md), which decides what each PC sends and writes.

## The rules

- [Which of two changes to one entry wins?](../../../notes/which-of-two-changes-to-one-entry-wins.md) An entry is one control in the profile.
- [What happens to a change a PC may not send?](../../../notes/what-happens-to-a-change-a-pc-may-not-send.md) It also covers a PC that is still catching up, which may not send anything.
- [What happens to the pilot flying's entries when control passes?](../../../notes/what-happens-to-the-pilot-flyings-entries-when-control-passes.md) They keep the old pilot's values until the new one moves them.

## The reason

- [Why is a following pilot's change put back?](../../../notes/why-is-a-following-pilots-change-put-back.md) Otherwise their engines could run differently from those of the aircraft being flown.

## Related

- [What does a change of control drop?](../../../notes/what-does-a-change-of-control-drop.md)
- [How does the engine tell a pilot's change from its own write?](../../../notes/how-does-the-engine-tell-a-pilots-change-from-its-own-write.md)
- [When does an entry stop syncing?](../../../notes/when-does-an-entry-stop-syncing.md)
