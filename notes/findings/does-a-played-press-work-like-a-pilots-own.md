---
title: Does a played press work like a pilot's own?
about: [pointer-sync, sim/pages]
date: 2026-11-12
evidence: measured
seen_on: [MSFS 2024 SunRise 12.2.282174.999, bksq-aircraft-baronpro 0.1.1, "Synaptic A220, version not recorded"]
code: [src/features/pointer-sync/panel/src/module.ts, src/platform/panel-bridge/src/locks.ts, tools/sim/state-sync.ts]
---

Yes, as far as we've tried it. In the sim, a tap, a 3-second hold, and a drag made by another pilot each reached the display as one press, and in a flight on two PCs, taps and a drag on the Baron 58P's tablet worked on the other pilot's tablet. What a display does with a press that breaks off halfway, and whether a hold acts as a long press, is still unverified.

When a pilot presses a synced cockpit display, Dual Input plays the press on the other pilots' displays by sending them mouse events from a script ([how](../how-it-works/how-does-a-display-play-another-pilots-press.md)). A display could treat those differently from a real mouse.

## In the sim, with a pretend second pilot

On 2026-11-09 and 2026-11-10, Dual Input ran with the sim, and a second copy of its core on the same PC stood in for the other pilot, with a pretend display. A script noted each mouse event the real display's page heard, on two displays: the Black Square Baron 58P's tablet, and the panel that holds the Synaptic A220's five screens.

| What was done | What happened, on both displays |
| --- | --- |
| The second pilot tapped | One `mousedown`, one `mouseup`, and one `click` |
| They held a press for 3 seconds | The same three |
| They dragged, a step every 100ms | A `mousedown`, four moves, and a `mouseup` |
| They dragged with every move in the same instant | A `mousedown` at the start and a `mouseup` at the end, with no moves between. No hand drags that way |
| Our pilot pressed the display while the second pilot held a press on it | It flashed, so [the lock](../how-it-works/when-does-a-display-lock.md) took the press |
| Our pilot pressed, dragged off the display, and let go | The press played on the second pilot's display and ended there, leaving it unlocked |

The first runs in the A220 played nothing either way. The pretend display was named `DisplayUnits`, while the sim's name for the real one includes the livery, `DisplayUnits|config=C-GUAC`. That's a [known limit](../how-it-works/how-does-a-press-on-a-display-reach-the-other-pilots.md#finding-the-same-display). With the same name on both, everything passed.

**These runs show that the events arrive, not that the display acts on them.** In one run on 2026-11-09, the script asked our pilot whether whatever is in the middle of the tablet had reacted to the tap, and got no yes. The report doesn't say what was there, or whether it was something to press. Later runs didn't ask.

## Between two PCs

In the first flight with friends, on 2026-11-11, two pilots flew the Baron 58P on two PCs, over a link that ran through a relay the whole time ([the flight](does-a-following-aircraft-move-smoothly-between-two-real-pcs.md)). They tried the tablet each way and judged it by eye:

- A tap on one tablet worked on the other.
- A drag played on the other tablet, and they saw nothing wrong with it.
- While one pilot's press held a display, the other's press on it was held off.

## What our work on FS Copilot had shown

FS Copilot is another developer's shared-cockpit app, whose fork we worked on before Dual Input. We had made the fork play presses the same way, and measured these on MSFS 2024 (FS Copilot fork, `record/pointer-forwarding/docs/build/log.md`):

- **A script can work a display.** On 2026-08-30, a click from a script worked the A220's screens, and replayed drags worked too. On 2026-09-17, a press sent by another pilot's side switched its navigation display to plan mode.
- **A real press can be told from a played one.** The browser marks real input as trusted. Of 627 events that one real interaction brought, 571 were trusted, and the other 56 were the sim's own signals that the mouse had entered or left.
- **An invisible layer can take the presses.** On 2026-09-18, one painted nothing, and the browser named it as what was under the point at the display's center. Our invisible lock is built the same way.
- **Some replayed drags drifted**, visibly, and nobody found out why. Played back offline, drags ran up to 12% short, because the fork cut each pause between two points to 250ms. Dual Input keeps [pauses up to 2 seconds](../how-it-works/how-are-cockpit-messages-spaced.md), which removes only that cause.

## What's still unverified

[An item](../items/try-the-rest-of-pointer-sync-in-the-sim.md) puts these into one session in the sim.

- **Whether a played event gets past the lock.** The lock comes with the button going down, so everything after it plays under the lock. For each event, the code makes the lock ignore the mouse for an instant and asks the browser what's under the point. If the sim's browser didn't apply that at once, the event would land on the lock, and our script would still have heard it. The drag that played on the tablet between two PCs suggests it does work, since the lock passes nothing on to the display (inference). *To settle it:* have the script note which element each event lands on, during a hold and a drag.
- **Whether a broken-off press ends without pressing anything.** After 2 seconds with nothing more, the display gets a `mouseup` on the page as a whole. *To settle it:* on both displays, hold a button and make a drag from the second pilot, stop their core partway through each, and watch what the display does.
- **Whether a hold acts as a long press.** *To settle it:* hold a control that does something else on a long press, from the second pilot.
- **Whether both PCs give a display the same size and shape.** The taps landed where they were made, and nothing logs more than that. *To settle it:* read the display's rectangle through the sim's inspector on both PCs in a later flight. On our PC, the A220's panel of five screens is 7410 by 1110 pixels, and the Baron's tablet about 700 by 1024, worked out from where a tap at the middle landed.
- **What a press that starts off a display does when it's let go on it.** Nobody has tried it. Dual Input sends nothing for a release with no press before it, so a display that acts on the release alone would act in one cockpit only. *To settle it:* press beside the display, drag onto a button, and let go, and see whether the button acts.
- **Whether WASM displays take a played press.** [Which displays does a profile sync?](../how-it-works/which-displays-does-a-profile-sync.md) says what's known and how to test one.

## Where to check

- The runs in the sim, in `experiments/areas/sync/results/`: `2026-11-09-stage-14-session-reruns.txt` has the A220 passing in the run named `22-43-18`, and the question about the tablet in `22-01-18`. `2026-11-10-stage-14-h-retest.txt` has every case passing on the tablet. Its drag shows three more moves, between the played ones and off their line, which are most likely our pilot's own mouse.
- The script is `pointerCases` in `tools/sim/state-sync.ts`. The reports call the A220's display "the ND", its navigation display, but the script's points are fractions of the whole panel of five screens.
- On the test bench, with pretend displays at both ends, all 9 of pointer sync's cases passed on 2026-10-25: `experiments/areas/pointer-sync/results/2026-10-25-stage-19-bench.txt`.
- What the pilots saw between two PCs is their word. The logs don't hold it.
