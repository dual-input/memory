---
title: Which of two changes to one entry wins?
kind: how it works
about: [sync/engine/who-sends]
date: 2026-11-19
code: [src/engines/messages/src/sync.rs]
---

The one made by someone who had already seen the other. If neither pilot had seen the other's change, the pilot flying's wins. Every PC applies the same rule to the same facts, so all the cockpits end on the same value.

An entry is one control that syncs, such as the battery switch. Say the pilot flying turns the battery off while the other pilot turns it on, a moment before either change arrives. Without a rule, each PC would apply the other's change, and the two switches would stay swapped. With it, both end up off, and the other pilot sees their switch move back.

## The rule, in order

1. **A change made after seeing the other wins.** "Seeing" means that the sender's PC had already applied it.
2. **Otherwise, the pilot flying's change wins.** What counts is who was flying when each change was made, so a handover on the way can't alter the result.
3. **If both came from the same pilot,** the one made after their Dual Input core, the program on each PC, restarted wins.
4. **Otherwise, the change from the lower pilot ID wins.** IDs are random, so this only makes sure every PC picks the same one. It's mainly for crews of three or more, when two pilots who aren't flying change the same control.

The time of day plays no part. If the link is cut and both pilots move a switch, the pilot flying's change wins even if it was made first. That holds only while the same pilot keeps flying: if the other pilot takes control during the cut, the old pilot flying's changes are [dropped](what-does-a-change-of-control-drop.md) instead.

## How a PC knows

Each PC keeps a stamp with every entry's value: who sent it, who was flying then, and the sender's [vector clock](how-does-the-cockpit-stream-keep-order.md), which lists the messages their PC had applied. When a change arrives, the PC compares the two stamps. A change that loses is skipped, but counts as applied so that later messages don't wait for it.

A PC may still be holding its own change, since it sends each entry at most every 50ms. That change counts as made without seeing the one that arrived. If it loses, it's never sent.

## Where the rule doesn't apply

- **Entries that belong to the pilot flying**, such as the engine levers. Only one PC sends them, and [anyone else's change is put back](what-happens-to-a-change-a-pc-may-not-send.md).
- **[Event entries](how-does-an-event-entry-sync.md).** They have no value to compare, so both events happen. Two pilots who press the same toggle at once cancel each other out.
- **Entries that are only read.** Dual Input doesn't write them, so two cockpits can stay different, and only the log says so.

The rule picks one value, but can't make an aircraft accept it. If [a write fails](how-is-a-write-checked.md), that cockpit can still differ.

## In the code

`Stamp::wins` in `src/engines/messages/src/sync.rs` is the rule, and `arrived_change` in `src/engines/sync-engine/src/state.rs` applies it. The test `two_pilots_changing_one_entry_at_once_end_on_one_value` runs the battery example.
