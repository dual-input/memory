---
title: Why does a crashed core come back as a late joiner?
about: [sync/catch-up]
date: 2026-12-19
rests_on: []
---

Because a crash is treated as a bug to fix, not a state worth building a special recovery for. The core is the Dual Input program that runs beside the simulator on each pilot's PC and keeps the two cockpits in step. If it crashes while the sim keeps running, the desktop app starts it again, and it rejoins the way a pilot who arrives mid-flight does: through a [catch-up](../../parts/sync/catch-up.md), which sets its cockpit to the values in the pilot flying's.

This was decided on 2026-10-12. The same path already brings back a pilot whose sim crashed, so a core crash needs almost no code of its own.

## What it was chosen over

The first choice, made on 2026-10-09, was to recover in place: the restarted core would carry on where it stopped and replay what it missed, as happens [after a cut link](why-is-a-cut-link-replayed.md).

After a cut link, the core still knows what it has applied. A crashed core has lost that, because it was only in memory. Recovering in place would have needed:

- a journal written to disk before every message sent
- four lost structures rebuilt from it
- a comparison of the result with the sim
- a wait for the cockpit's panels to reconnect

That is a lot of machinery for something that should never happen.

## What it costs

- **The pilot flying usually loses control.** Their restarted core passes it to another pilot, if one is in the flight or preflight hasn't ended. Their aircraft then follows the other one, so it jumps back by the seconds the core was down.
- **Presses are lost** if either pilot made them while the core was down. That covers presses on displays and buttons that sync as one-time events.
- **A control Dual Input can only count may be wrong.** For some controls it keeps a [shadow value](../how-it-works/how-does-a-shadow-value-work.md), its own tally of the turns. The restarted core copies the pilot flying's tally without turning the control, which is right only if neither pilot turned that control in the meantime.

## How it differs from an ordinary late join

The aircraft never reloaded, so Dual Input assumes that nothing in it is still restoring itself. The core counts it as [settled](../how-it-works/when-does-an-aircraft-count-as-settled.md) at once, without [the usual 30 seconds](why-does-settling-take-30-seconds.md). It also copies shadow values instead of turning the controls to match them, because the controls stayed where they were.

## When there's nobody to catch up from

Two cases were added on 2026-11-24, after a core that restarted alone flew on for over 3 minutes with nobody holding control:

- **A core alone in its session** takes control again, as a host does.
- **Every core in the session restarted.** Each claims control for its own pilot, once it has heard from everyone who was in the session, or 10 seconds from the first. The claim naming the lowest pilot ID wins, and the other PCs catch up from that one.

In both cases the winning core has nobody to copy shadow values from, so they start at the profile's defaults.

For every kind of failure side by side, see [what comes back after something goes down](../how-it-works/what-comes-back-after-something-goes-down.md). The restart is in `src/platform/session/src/joining.rs` and `control.rs`.

## History

- 2026-12-19: A restarted core claimed control as soon as the first pilot it reached didn't know who flies, which in a crew of three could be another restarted core, with the third still flying.
- 2026-11-24: A restarted core always passed control on. Alone in its session, it flew for over 3 minutes with nobody holding control (measured on MSFS 2024, 2026-11-24).
- 2026-10-12: The first choice was recovery in place (user, 2026-10-09).
