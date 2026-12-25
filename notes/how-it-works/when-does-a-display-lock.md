---
title: When does a display lock?
about: [pointer-sync]
date: 2026-11-23
code: [src/platform/panel-bridge/src/locks.ts, src/features/pointer-sync/panel/src/module.ts, src/features/pointer-sync/core/src/lib.rs]
---

A cockpit display locks while another pilot's press plays on it. On every PC but the pilot flying's, all the synced displays also lock while that PC has lost the pilot flying or is catching up with them. A synced display is one that [the aircraft's profile lists](which-displays-does-a-profile-sync.md), so that a press on it plays in every cockpit.

While a display is locked, its own pilot's press does nothing there and isn't sent to the others. Dual Input keeps two displays the same only by [repeating each press](how-does-a-press-on-a-display-reach-the-other-pilots.md), so a press at the wrong moment could leave them on different pages.

| When | What locks | What the pilot sees |
| --- | --- | --- |
| Another pilot's press plays on a display | That display, on any PC | Nothing, until they press it. Then it flashes red-orange until they let go |
| This PC has no connection to the pilot flying | Every synced display | A red-orange layer: "Lost the connection to the pilot flying. Take control to keep flying, or wait for the connection to come back." |
| This PC is catching up | Every synced display | A red-orange layer: "Catching up with the pilot flying's cockpit. This display unlocks when it's done." |
| Dual Input stops responding during either of those two | Nothing: this is a warning | A gray layer: "Dual Input stopped responding, so presses on this display aren't shared with the other pilot." |

A lock is a layer over the display, with the display visible through it. The red-orange is 60% opaque and the gray 55%, and the words are white, in the middle.

## While another pilot's press plays

The lock runs from the button going down to it coming up, and each part of the press that arrives renews it.

**It's invisible so the pilot can watch the display change.** Before Dual Input, we worked on a fork of FS Copilot, another developer's shared-cockpit app. The lock we added there once covered the display while it replayed a press, and hid just what its pilot was looking at.

**It flashes because a press that does nothing looks like a broken display.** The flash ends as the pilot lets go, so it reads as their own press's doing. It has no words, since the other pilot's [figure](../../parts/figures.md) reaching for the display says who is pressing. Figures are off unless a pilot turns them on, so many pilots see only the flash. [Saying who is working a display](../items/show-who-is-working-a-display.md) is an idea nobody has decided on.

**A lock never cuts a press in two:**

- A pilot who is already pressing the display keeps their press, on their own display and on the others'. The lock comes when they let go. The two visible locks wait the same way.
- A lock that a pilot is pressing stays until they let go, even if the other pilot's press is over. Otherwise the release could land on a button behind it.

A lock covers everything the sim counts as one display, which can be several screens. The Synaptic A220's five screens are one, so a press on any of them locks all five for the other pilots.

## While the PC is cut off or catching up

These two locks come only once preflight, the shared setup before the flight, has ended, and never on the pilot flying's own PC.

- **No connection** counts from 5 seconds after the last data arrived. [What happens while the link is lost](what-happens-while-the-link-to-the-pilot-flying-is-lost.md) says why the displays lock then. They also lock when the pilot flying leaves and this PC never hears them hand control over. Taking control lifts the lock, since the pilot who takes it is now the one flying.
- **Catching up** is either a [catch-up](how-does-a-catch-up-run.md), which sets this cockpit's switches to the pilot flying's, or a [replay](how-does-a-replay-after-a-cut-link-work.md), which plays what this PC missed during a cut. In a crew of three or more, a replay from any pilot locks the displays, not only one from the pilot flying. During most catch-ups the others' presses [are skipped here](how-does-a-display-play-another-pilots-press.md#what-a-catch-up-skips), so without a lock this pilot's presses would reach the others while theirs didn't come back.

## When Dual Input stops responding

The core, the Dual Input program on each PC, sends every panel something [at least every 2 seconds](../decisions/why-do-the-core-and-each-client-send-something-every-2s.md). After 8 seconds of silence, a red-orange lock turns into the gray warning, which lets every press through to the display. If the core speaks again, the lock comes back.

Only a display that was locked with words shows the warning. One that wasn't locked shows nothing when Dual Input stops.

## Why a lock can't be left on

A lock left behind would take every press on that display, with no way for the pilot to clear it. So for each thing that could go wrong, something ends the lock:

- **The invisible lock** ends 2 seconds after the press's last part. Only pointer sync's code in the panel renews it. The core's regular messages don't, since they would keep it on after that code had failed.
- **A lock the pilot is pressing** ends after 10 seconds if the panel never hears them let go.
- **A lock with words** turns into the warning after the 8 seconds, and goes at once if the core exits.
- **All of a panel's locks** go when pointer sync's code there stops. The panel bridge, the code of ours that draws the locks and runs apart from pointer sync, removes them itself.
- **The last resort** is [`window.DUALINPUT_BRIDGE_UNLOCK()`](how-does-our-vcockpit-js-load-the-panel-bridge.md#the-way-out), which removes them all.

A press whose pilot never lets go [ends after 30 seconds](how-does-a-press-on-a-display-reach-the-other-pilots.md#whats-sent-and-when), so it can't lock the others' displays for good either.

While the core still answers, a lock with words has no time limit. It stays for as long as the connection is down or the catching up takes.

## On the test bench

With pretend panels on real cores, on 2026-10-25 (`experiments/areas/pointer-sync/results/2026-10-25-stage-19-bench.txt`):

| What | Expected | Measured |
| --- | --- | --- |
| Displays lock after the connection is cut | 5s | 4,999ms |
| The invisible lock ends after the sender's core is killed mid-drag | 2s | 2,016ms |
| It ends after pointer sync's code in the panel fails | 2s | 1,999ms |
| The warning comes after a frozen core's last message | 8 to 10s | 8,094ms |

[Does a played press work like a pilot's own?](../findings/does-a-played-press-work-like-a-pilots-own.md) has what was seen in the sim.

## In the code

- `locks.ts` in `src/platform/panel-bridge/src/` draws the locks and ends them.
- `LOCK_TEXT` in pointer sync's `module.ts` has the two locks' words, and `renew` and `lockAll` ask for the locks.
- `lock` in pointer sync's `lib.rs` decides when all the synced displays lock.
- The 2 seconds are in two places, `UNSEEN_HOLDS_MS` in `locks.ts` and `LAPSES_MS` in `module.ts`. Change them together, or the rest of a press could play on an unlocked display.

## History

- 2026-11-23: From 2026-11-01, the locks were to be a hatched, see-through layer under a card with an icon, a title, and a message, with a Dismiss button on the warning and a flash in our error red. Nobody had built it, and we kept what was there. The drawings are in `experiments/areas/interface/bench/src/frames/locks.tsx`.
- 2026-10-17: Displays were to lock while the connection was lost and during a replay, but not during a catch-up.
