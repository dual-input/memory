---
title: How does a display play another pilot's press?
about: [pointer-sync]
date: 2026-10-25
code: [src/features/pointer-sync/panel/src/module.ts, src/features/pointer-sync/core/src/lib.rs]
---

As if its own pilot had pressed it: Dual Input sends the display mouse events at the same spot, as each part of the other pilot's press arrives. [How a press reaches the other pilots](how-does-a-press-on-a-display-reach-the-other-pilots.md) says what those parts are and how the right display gets them. A press here is anything from the button going down to it coming up: a tap, a drag, or a long hold.

| Part that arrives | What the display gets |
| --- | --- |
| `Down` | `mousedown` on whatever is under the point. The display [locks](when-does-a-display-lock.md) to its own pilot |
| `Move` | `mousemove` on whatever is under the point now |
| `Held`, once a second while the button is held still | Nothing. It keeps the lock on |
| `Up` | `mouseup`, then `click` if the press was one. The lock goes |

Whatever is under the point is found by looking past our own locks. If a `Down` finds nothing there, none of that press plays. If a `Move` or an `Up` finds nothing, it goes to what the `Down` landed on.

These four are the only events a display gets. It's never told that the mouse entered it, which [some WASM displays need](which-displays-does-a-profile-sync.md).

One press plays on a display at a time. A new `Down` ends the one before it first.

## When the rest never comes

If nothing more of a press arrives for 2 seconds, as when the other pilot's connection drops in the middle of a drag, the display gets a `mouseup` with no click and unlocks. That `mouseup` goes to the page as a whole rather than to a button on it, so that the drag or hold ends without pressing anything. Whether displays take it that way is [still unverified](../findings/does-a-played-press-work-like-a-pilots-own.md).

- **If the rest comes after all**, the press starts again with a new `mousedown` where the late part is, or at the last point played if it's a `Held`, which carries none, and plays on. On the test bench, a tap whose release came 2.5 seconds late still clicked.
- **If it never comes**, the display stays as the last part left it.

## What waits for a press

Only the `Up` holds anything back. Whatever comes after it on the [cockpit stream](../../parts/sync/cockpit-stream.md), a switch as much as a press on another display, waits until every panel that shows the display says it has played the `Up`, so nothing lands before the click. Only the next press on that same display doesn't wait: the panel gets it at once, behind the `Up`. A panel that closes or reloads isn't waited for, and after 1 second the `Up` counts as played whatever the panels say. A fault in one panel can't hold up the rest of the cockpit for longer.

## After a cut link

A [replay](how-does-a-replay-after-a-cut-link-work.md) plays the presses a PC missed while its connection was down, in order and with the pilot's own pauses, up to 2 seconds each. A long hold keeps its length, since it sent a `Held` every second: on the bench, a 5-second hold made during a cut replayed as 5,008ms. Every move of a drag plays, where a lever's in-between positions are skipped.

A drag that the cut broke off ends after 2 seconds, as above, and starts again from its next move once the replay comes. If another pilot took control meanwhile, the old pilot flying's presses from the cut [are dropped](what-does-a-change-of-control-drop.md).

## What a catch-up skips

A [catch-up](how-does-a-catch-up-run.md) sets a cockpit's switches to the pilot flying's, but can't set a display's page. So presses that come up while one runs are skipped, since this display may be on another page than the one they were made on. If a press's `Down` was skipped, the rest of it plays nothing, even after the catch-up ends.

The catch-up at the end of preflight, the shared setup before the flight, is the exception. Nobody is meant to have touched a display yet, so presses made during it wait for its writes and then play.

## Known limits

- **The displays have to show the same page.** Pointer sync can't tell when they don't ([what a profile can't sync](what-cant-a-profile-sync.md)).
- **Two pilots who press one display at the same moment** each see their own press act first, so the displays can end up different. That takes two presses within the time a message needs to cross. After that, the first press has locked the other display. Pressing the page's button again puts both on one page, since it's at the same spot on both.
- **A press by the pilot flying in the first instant of the flight** can be missed by the others. As preflight ends, each PC asks the pilot flying's for a catch-up. The answer counts every press made before the request arrived as already applied, so those presses never play. That's about one crossing between the PCs, and we accepted it on 2026-10-25, since the pilot flying rarely presses a display then.
- **Two pilots on different liveries** can play none of each other's presses on some displays ([why](how-does-a-press-on-a-display-reach-the-other-pilots.md#finding-the-same-display)).

## In the code

- `play`, `begin`, `restart`, and `lapsed` in `src/features/pointer-sync/panel/src/module.ts`. `LAPSES_MS` is the 2 seconds.
- `play` in `src/features/pointer-sync/core/src/lib.rs` decides what's skipped and waits for the `Up`. `UP_WAITS` is the 1 second.
- The bench's cases are in `tools/bench/scenarios/pointer-sync.ts`, and their results in `experiments/areas/pointer-sync/results/2026-10-25-stage-19-bench.txt`.
