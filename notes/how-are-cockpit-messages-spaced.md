---
title: How are cockpit messages spaced?
kind: how it works
about: [sync/cockpit-stream]
date: 2026-10-25
code: [src/platform/cockpit-stream/src/lib.rs, src/platform/cockpit-stream/src/order.rs]
---

A PC applies another pilot's cockpit changes with the same pauses that pilot left between them, except that it never waits more than 2 seconds to keep one. Each message (one switch change, event, or press on a display) carries the time since its sender's previous one. The receiving PC waits whatever is left of that time, or of 2 seconds if that's shorter, counted from when it applied the previous one.

Spacing matters when messages arrive in a bunch, as after a cut connection. Say a pilot opened a display page, then pressed a button on it a second later. Applied back to back, the press could land before the page had drawn.

## What that looks like

Three changes were made at 0, 0.5, and 10 seconds, and all arrive together:

| Change | Pause its sender left | When it's applied |
| --- | --- | --- |
| First | none | at once |
| Second | 0.5s | 0.5s after the first |
| Third | 9.5s | 2s after the second |

In normal flying, messages arrive already spaced, so the wait is usually over when a message comes in, and spacing adds no delay. A pause longer than 2 seconds then passes in full, because the next message hasn't arrived yet.

The same rule covers live messages, [a replay after a cut link](how-does-a-replay-after-a-cut-link-work.md), and the changes that queue during [a catch-up](how-does-a-catch-up-run.md).

## Details

- **Each sender is timed separately.** A message waits on its own sender's previous message, not on another pilot's. The [order between pilots](how-does-the-cockpit-stream-keep-order.md) is a separate rule.
- **The wait starts when the previous message is finished.** A knob that turns in steps finishes at its last step.
- **A newer value for a knob that's still turning doesn't wait.** It takes over at once, unless a [write function](how-does-a-write-function-run.md) is turning the knob. That finishes its own steps first.
- **Skipped lever moves cost no time.** In a replay, only the last of a run of changes to one control that belongs to the pilot flying, such as an engine lever or the trim, is applied. It doesn't wait for its own pause, unless another such control's change was applied just before it.
- **Only the core paces.** The core is the Dual Input program on each PC. The cockpit's display panels play a press as soon as the core hands it over, because pacing there too would wait each pause twice.

## How often a PC sends

The sender limits its own rate too. It holds a changed value for up to 50ms and sends only the newest, so each control sends at most 20 values a second. Without this, a jittery hardware lever would send a message every frame. Events and presses aren't held, and any held values go out just before them, even if the 50ms aren't up. If a control goes back to its last sent value while the new one is still held, nothing is sent.

On the test bench, a lever changed 120 times in about 2 seconds went out as 30 messages (2026-10-24).

## Why 2 seconds

The limit keeps a replay short: 30 missed changes take about a minute at most, however long the cut was. The cost is that an action that needs a longer wait can come too early. An APU bleed valve opened a minute after the APU was started would be replayed 2 seconds after it, and fail.

Both the 2 seconds and the 20 values a second are starting values, meant to be tuned from recordings of real flights. On the bench, a 3.2-second pause was replayed as 2.0 seconds (2026-10-24).

## In the code

In `src/platform/cockpit-stream/src`, `order.rs` has the 2-second limit (`GAP_CAP`) and the wait (`next`), and `lib.rs` has the 50ms hold (`HOLD_FOR`) and measures each pause as a message goes out (`send_message`).
