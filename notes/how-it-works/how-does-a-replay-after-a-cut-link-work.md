---
title: How does a replay after a cut link work?
about: [sync/cockpit-stream, sync/catch-up]
date: 2026-10-25
code: [src/platform/cockpit-stream/src/lib.rs, src/platform/cockpit-stream/src/order.rs]
---

When the connection between two pilots drops and comes back, each PC sends the other every cockpit change it missed, and the other applies them in order, with the original pauses cut to 2 seconds at most. This brings back things a [catch-up](how-does-a-catch-up-run.md) can't, such as the page many displays show, because the presses themselves are repeated.

A replay needs the link to return within 30 minutes, with the sim and Dual Input's core (the program on each PC) still running on both sides. [What comes back after something goes down](what-comes-back-after-something-goes-down.md) covers the other cases, and [Why is a cut link replayed?](../decisions/why-is-a-cut-link-replayed.md) has the reasons.

## What happens, in order

1. **Each PC keeps its messages.** It holds every cockpit message it sent or applied until all the other pilots' PCs confirm they have applied it, the PCs it hasn't reached yet since it joined or restarted included. Each PC confirms once a second by sending its vector clock, its count of what it has applied from each pilot. During a cut no confirmations arrive, so the kept messages pile up, [about 3.4 MB in 30 busy minutes](../findings/how-big-are-syncs-messages.md).
2. **The link is lost.** After 5 seconds with nothing heard, both PCs close the connection and redial every 2 seconds.
3. **The link returns.** Each PC sends its own clock, which marks where the replay ends, then every kept message the other hasn't confirmed.
4. **The receiver applies them.** It drops any it already had, and [spaces out](how-are-cockpit-messages-spaced.md) the rest. Changes made after the link returned wait their turn behind them.
5. **The replay ends** when the receiver has applied everything the sender's clock covered.

## What gets skipped

- **Lever movements in between.** Some controls belong to the pilot flying, and can change many times in one movement. The aircraft's profile, the file that lists what syncs, says which: the engine levers and trim, and in the Cessna 172 also the magneto key, the fuel levels, and the payload, among others. In a run of such changes with nothing else between them, only the last for each control is applied, which [can skip an engine start](../items/a-replay-can-skip-an-engine-start.md) in the Cessna 172. Any other switch, event, or press ends the run, so a replayed starter button still finds the mixture where it was at the time. None of these changes is applied until the whole replay has arrived, since a later one could still be on its way.
- **Changes a takeover cancels.** If the other pilot took control during the cut, what the old pilot flying did without the new one seeing it is [dropped](what-does-a-change-of-control-drop.md). The old pilot's cockpit then catches up from the new one.

## How long it takes

The pauses add up to at most 2 seconds for each message, so 30 missed changes take about a minute at most. A cut in which the pilot flying was busy can take nearly as long to replay as it lasted.

## What the pilot notices

- The banner says "Catching up with" and the other pilot's name, then "Caught up with".
- If they aren't flying, their synced displays stay locked until the replay ends.
- They can't take control while the replay runs and the link is up, since their cockpit is still behind. During the cut itself, they can.

The banner also warns that anything they move will be reset. That describes a catch-up. During a replay, their changes to shared controls are still sent, though if the replay still holds a change the pilot flying made to the same control, [that change wins](which-of-two-changes-to-one-entry-wins.md).

## How it was tested

On the test bench, with simulated sims, a 60-second cut was replayed in order. Each run of throttle changes was reduced to its last, a 3.2-second pause took 2.0 seconds, and taking control was refused until the end (2026-10-24). The test is in `tools/bench/scenarios/cockpit.ts`.

## In the code

- `link_up` in `src/platform/cockpit-stream/src/lib.rs` sends the replay, and `prune` drops confirmed messages.
- `next` and `collapses` in `order.rs`, beside it, decide what is applied or skipped.
- `src/platform/network/src/links.rs` has the 5 seconds, 2 seconds, and 30 minutes.
