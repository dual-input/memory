---
title: How does the cockpit stream keep order?
kind: how it works
about: [sync/cockpit-stream]
date: 2026-10-25
code: [src/platform/cockpit-stream/src/order.rs, src/engines/messages/src/cockpit.rs]
---

Every cockpit message says which earlier messages its sender had already applied, and a PC that receives it applies those first. The cockpit stream is the part of Dual Input that carries each switch change, event, and display press between the pilots' PCs.

For example, pilot A opens a page on a display, and pilot B sees it and presses a button on that page. If B's press reaches pilot C first, C's PC holds it until A's page change has arrived and been applied. Otherwise the press would land on the wrong page.

## How a PC knows what to wait for

Each PC numbers the messages it sends. It also keeps a **vector clock**: for each pilot, the number of the last message it applied from them. Every message carries a copy of its sender's clock.

A message is applied once both of these are true:

- it's the next number from its sender;
- the receiver has applied everything else the message's clock lists.

If the receiver's clock already covers a message, it's a copy, and is dropped. That makes it safe to send messages again in [a replay after a cut link](how-does-a-replay-after-a-cut-link-work.md).

With two pilots, each sender's own order is all there is to keep, because a PC has always applied its own changes. Waiting for another pilot's message matters from three pilots up.

## What keeps the order intact

- **Everything shares one stream.** The network keeps no order between separate streams, so switches, events, and presses all use the same one.
- **Held values go first.** A PC holds a changed value for up to 50ms, to send only the newest. Before it sends an event or a press, it sends whatever it's holding, so a lever's position arrives before the starter press that followed it.
- **One message finishes before the next starts.** If a write turns a knob in steps, later messages wait for the last step. They also wait behind a write that is itself [waiting for another to land](when-does-a-write-wait.md). After a press on a display, they wait until the display has played it, for up to 1 second. The exception is a newer message for that same knob or display, which the stream hands over at once. If a [write function](how-does-a-write-function-run.md) is turning the knob, the new value still waits for its last step.
- **A skipped message counts as applied.** Otherwise everything after it would wait forever. Messages are skipped, for example, when [a change of control drops them](what-does-a-change-of-control-drop.md).

After these rules, each message may still wait to keep [the pause its sender left](how-are-cockpit-messages-spaced.md).

## When nothing is applied

Messages queue while the PC's pilot is out of the flight, for example in the sim's menu, and during [a catch-up](how-does-a-catch-up-run.md) until its writes are made.

In the flight with no profile loaded, the file that lists what syncs, messages don't queue. Changes to switches and other controls are skipped, and count as applied.

## What it doesn't order

Two changes made at the same moment, neither pilot having seen the other's, have no order between them, and different PCs may apply them in different orders. If both are to the same control, a separate rule [picks the same winner](which-of-two-changes-to-one-entry-wins.md) on every PC.

## After a core restarts

A core is the Dual Input program on each PC. One that restarts has lost its count, so it numbers its messages from 1 again under a new restart number, and the clock counts each restart separately. Its new messages can't be mistaken for copies of the old ones.

Another pilot's message may still list messages the core sent before it restarted. The restarted core doesn't wait for those, since they were made in its own cockpit.

## In the code

`next` in `src/platform/cockpit-stream/src/order.rs` picks the message to apply. Its tests run three pretend PCs, and include the example above. `pump` in `lib.rs`, beside it, applies messages one at a time. It stops at 50 for each input to the core's loop (`MOST_A_INPUT`) and goes on in the next, because a long replay could otherwise queue more calls than the kernel allows, which would stop the core. `VectorClock` is in `src/engines/messages/src/cockpit.rs`.

See also [why the vector clock is the only record](why-is-the-vector-clock-the-only-record.md) of what a PC has applied.
