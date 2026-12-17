---
title: Why is a cut link replayed?
about: [sync/cockpit-stream, sync/catch-up]
date: 2026-10-12
rests_on: []
---

Because a replay brings back things Dual Input can't read from the cockpit, such as the page a display shows or a route typed into the flight computer. When the connection between two pilots drops and returns within 30 minutes, each PC sends the other the changes it missed, and they're carried out in order.

This works because only the connection failed. The returning pilot's simulator kept running, so their cockpit still has its pages and its route. If they aren't the pilot flying, their synced displays also lock while the link is lost, so the pages stay as they were and each missed press lands on the page it was meant for.

We decided this on 2026-10-11, and the rest of the recovery rules by 2026-10-12.

## What it was chosen over

**Copying the current values.** This is a [catch-up](../how-it-works/how-does-a-catch-up-run.md), which late joiners get. It's quicker, but it carries only what the aircraft's profile, the file that lists what syncs, can read. An earlier plan replayed cuts of up to 5 minutes and treated a longer one as a late join. We raised the limit to 30 minutes, judging that a few minutes of replay beat a quick catch-up that leaves pages and routes different. A flight cut off for longer than that has usually ended.

**Setting every control to its newest value, and replaying only events and presses.** This would shorten the replay, but the controls would no longer match the moment of each press. A starter press would run with the mixture where it is now, not where it was when the pilot flying pressed the starter.

## Why it takes time

Some steps need time between them. If one press opens a page and the next uses a button on it, the second must wait for the page to draw. So a replay keeps the gaps the sender left, but cuts each one to at most 2 seconds. With the full gaps, a 5-minute cut would take 5 minutes to replay.

It also skips ahead where that's safe. Controls that belong to the pilot flying, such as the engine levers and the trim, can change many times in a row. When nothing else happened in between, only the last value of each is applied.

## What it costs

- **Waiting.** A replay can take up to 2 seconds per change, so after a busy cut it can last nearly as long as the cut did. While it runs, the pilot can't take control over a working link. If they aren't the pilot flying, their synced displays are locked too.
- **Steps that need more than 2 seconds.** If the pilot flying started the APU and opened its bleed air a minute later, the replay would open it too early, and we expect that step to fail, though we haven't tried it in an aircraft. The 2 seconds is a starting value, to be tuned from real sessions.
- **Memory.** Each PC keeps the messages the other hasn't confirmed. At 20 changes a second, a 30-minute cut comes to about 3.4 MB (calculated from a 95-byte message, 2026-10-24).

## When there's no replay

- **After 30 minutes without a connection.** Each PC counts the other pilot out. With two pilots, that ends the session for both, and a pilot who joins again comes back as a late joiner.
- **After a sim, PC, or core goes down.** The core is the Dual Input program on each PC. A restarted sim has lost its pages, so old presses would land on the wrong ones. A restarted core has lost its record of what it applied. Both [come back as a late joiner](why-does-a-crashed-core-come-back-as-a-late-joiner.md).
- **For a late joiner.** [Why not replay the session for a late joiner?](why-not-replay-the-session-for-a-late-joiner.md) has the reasons.
- **For what someone did alone before losing control.** If the other pilot took control during the cut, those changes are [dropped](../how-it-works/what-does-a-change-of-control-drop.md).

[How does a replay after a cut link work?](../how-it-works/how-does-a-replay-after-a-cut-link-work.md) has the steps.

## History

- 2026-10-11: A cut ended the session for that pilot after 5 minutes, as in FS Copilot.
