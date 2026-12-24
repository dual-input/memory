---
title: Why does a press on a display cross as it happens?
about: [pointer-sync, sync/cockpit-stream]
date: 2026-10-17
rests_on: []
code: [src/features/pointer-sync/core/src/lib.rs, src/features/pointer-sync/panel/src/module.ts]
---

So the other pilots see it while it's made. If Dual Input waited for the release and sent the whole press at once, dragging a map would reach the other cockpits late by as long as the drag took.

When a pilot presses, drags on, or holds a synced cockpit display, the button going down, each movement, and the button coming up each cross as a message of their own, and the other pilots' displays play each one as it arrives ([how it works](../how-it-works/how-does-a-press-on-a-display-reach-the-other-pilots.md)). We decided this on 2026-10-17 (decision 062 of the old record).

## What else it gives

- **The display keeps up with the hand.** A pilot's [figure](../../parts/figures.md), where it's turned on, moves its hand along with the drag. Sent whole, the display would only follow once the hand had stopped.
- **The order is what happened.** A switch flipped while a button is held on a display crosses between the button's down and its up. Sent whole, the switch would come before the entire press.
- **A hold lasts as long as the pilot held it**, unless it goes [30 seconds without moving](../how-it-works/how-does-a-press-on-a-display-reach-the-other-pilots.md#whats-sent-and-when).

## What it was chosen over

**Sending the whole press at its release**, as we had built it in our fork of FS Copilot, another developer's shared-cockpit app we worked on before Dual Input. The fork cut a hold to 1.5 seconds and a drag to 240 points. Our plan for the first release had taken this over and left long presses out.

Our own notes on the fork had turned sending live down for "More packets, more reordering risk, and no proven benefit", with no example of the risk (FS Copilot fork, `record/pointer-forwarding/docs/13-pr-prep.md`, 4.7). In Dual Input:

- **Reordering** is already dealt with. Presses share [the cockpit stream](../../parts/sync/cockpit-stream.md) with everything else the pilots do in the cockpit, and it applies each pilot's messages in the order they were made.
- **More packets** is the real cost: about 30 messages a second during a drag, and one a second during a hold.

## What follows from it

- **Each part counts as applied on its own.** The cockpit stream holds later messages back until the current one is done. The button going down and the movements are done as soon as they're handed to the display, so a switch can follow in the middle of a long press. Only the button coming up holds the rest back, until the display has played it or 1 second has passed.
- **The display's panel sends no times.** The fork's timed each hold and drag with a clock of its own. Here the core, the Dual Input program on each PC, measures the pause before every message, and that keeps a press's length in a [replay](../how-it-works/how-does-a-replay-after-a-cut-link-work.md) after a cut link.
- **A press can stop halfway**, since a connection can drop between two of its parts. [A display ends it after 2 seconds](../how-it-works/how-does-a-display-play-another-pilots-press.md#when-the-rest-never-comes).
- **The display locks while a press plays**, so its own pilot can't press into the middle of it ([when a display locks](../how-it-works/when-does-a-display-lock.md)).

With the same decision, the [catch-up](../how-it-works/how-does-a-catch-up-run.md) at the end of preflight, the shared setup before a flight, plays the presses made while it runs. Nobody is meant to have touched a display by then, so the pages still match. Every other catch-up skips them.

## History

- 2026-10-17: A press was to cross as one message at its release and count as applied once it had played to its end. A hold was cut to 1.5 seconds, and every catch-up skipped presses.
