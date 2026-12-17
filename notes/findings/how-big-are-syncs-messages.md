---
title: How big are Sync's messages?
about: [sync/cockpit-stream, sync/catch-up]
date: 2026-10-25
evidence: measured
seen_on: [our development machine]
code: [src/platform/cockpit-stream/src/order.rs, src/engines/sync-engine/tests/engine.rs]
---

One cockpit change, such as a lever's new position, takes about 95 bytes to send to another pilot's PC. The largest message is the answer to [a catch-up](../how-it-works/how-does-a-catch-up-run.md), which carries every synced control's value at once: 4 to 8 KB on a real flight in the Baron 58P.

## What was measured

| Message | Size | Where it comes from |
| --- | --- | --- |
| A lever change | 95 bytes | The cockpit stream's own test, 2026-10-24 |
| One movement of a drag on a display | 106 bytes | Pointer sync's own test, 2026-10-25 |
| A catch-up's values, Baron 58P | 4,421 to 7,699 bytes | Core logs of the first flight with friends, 2026-11-11 |
| A catch-up's values, 500 made-up controls | 44,638 bytes | The sync engine's own test, 2026-10-24 |

These are sizes before network headers, which add about 58 bytes to each packet. The catch-up sizes also leave out the sender's clock and a few other fields sent with the values, about 60 bytes for a crew of two (calculated). The two single messages are samples for a crew of two. Their size changes with the length of the control's name and the size of the value.

## What the sizes show

**Most of a change is IDs.** A pilot ID is 16 bytes, and a message holds four of them: its sender, the pilot flying, and one for each pilot in the [vector clock](../how-it-works/how-does-the-cockpit-stream-keep-order.md), the record of which changes the sender had already applied. That's 64 of the 95 bytes. The value itself takes 9.

**Shorter messages were possible, and turned down.** An experiment on 2026-10-10 packed an early design of the message two ways. With the control's name and the pilot IDs in full, it took 84 bytes. With a number for the control and a position in the member list for each pilot, it took 27. The full names stayed, because the short form can be read only if both PCs hold matching lists, which would have to be rebuilt after a reconnect. The difference is about 1.1 KB a second at 20 changes a second.

**Keeping changes for a replay is cheap.** Each PC keeps the changes it sent or applied until the others confirm them, in case it has to [replay them after a cut link](../how-it-works/how-does-a-replay-after-a-cut-link-work.md). At 20 changes a second, an assumed rate for a busy pilot, a 30-minute cut adds up to 3.42 MB. The budget is 4 MB.

**A catch-up grows during a flight.** On the flight with friends, the answer was 4,421 bytes at the end of preflight and at least 7,310 in the later ones. The likely reason is that a control nobody has changed yet is sent with only its name and value, while a changed one also carries a record of who changed it and when in the order. The 500-control test, where one pilot had changed every control and nobody else had sent anything, came to about 89 bytes each, inside its 64 KB budget.

## The limit

A control's text value over 4 KB isn't sent. Numbers and switches never come near that.

## Where to check

- The lever test is `kept_messages_for_a_30_minute_cut_stay_under_4_mb` in `src/platform/cockpit-stream/src/order.rs`.
- The drag test is `a_moves_cockpit_message_is_about_100_bytes` in `src/features/pointer-sync/core/src/lib.rs`.
- The 500-control test is `a_catch_up_answer_for_500_entries_takes_under_64_kb` in `src/engines/sync-engine/tests/engine.rs`.
- The experiment is `experiments/areas/network/p02-formats.mjs`.
- On a real flight, the core logs each answer's size in the line "the flying machine answers a catch-up".

The messages are packed with postcard, a compact binary format. Their fields are in `src/engines/messages/src/cockpit.rs`.
