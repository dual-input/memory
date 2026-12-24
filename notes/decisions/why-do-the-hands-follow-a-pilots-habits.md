---
title: Why do the hands follow a pilot's habits?
about: [figures/hands]
date: 2026-11-05
rests_on: [which-hand-habits-looked-right-to-a-pilot]
code: [src/features/avatars/core/src/hands.rs, src/features/avatars/core/src/crew.rs, src/features/avatars/core/src/mouse.rs]
---

So that a figure's hands read the way a real crew's do: the pilot flying keeps a hand on the yoke and works the panel with the other, and the crew can see who's flying. So only the pilot flying's figure holds a yoke, with its outboard hand, the left in the left seat and the right in the right, and the hands swap only when a click is on the yoke hand's side of the wheel, where that hand leaves and the other takes the yoke. The times a hand stays out and comes back are the ones our test pilot tuned by eye.

[Hands](../../parts/figures/hands.md) are the part of a figure that shows what its pilot does in the cockpit. The pilot's own PC decides every hand's target, so every PC shows the same hands. [Which hand reaches, and when does it go back?](../how-it-works/which-hand-reaches-and-when-does-it-go-back.md) has the rules in full, and [How does a figure's hand hold the yoke?](../how-it-works/how-does-a-figures-hand-hold-the-yoke.md) how a hand stays on the yoke.

We settled the rules in the cockpit with our test pilot on 2026-10-03, and on 2026-10-17 we gave the yoke to the pilot flying alone and took the times from the tuning in the A350. On 2026-11-05 we kept those times when the figures were first built.

## The rules, in short

- **At rest,** the pilot flying's figure holds the yoke in front of its seat with its outboard hand. Every other figure rests both hands on its thighs. When control passes, the new pilot flying's figure takes its yoke and the old one's lets go at once.
- **A click** more than 5cm to one side of the wheel's center is that side's hand's. If that's the hand on the yoke, it leaves at once and the other takes the yoke. Between the two, the free hand clicks.
- **After a release,** the hand stays 150ms on its spot, then hovers 1.5cm off it, and with no new press the hands go home 500ms later. A run of clicks keeps the hands as they are.
- **Going home,** the hand coming back takes the yoke first, and the one that stood in lets go 0.3s after the other arrives.
- **On the seat's own yoke,** a button is pressed by a thumb while the holding hand keeps hold, and a press on the wheel is a grab.

## Why only the pilot flying holds a yoke

Our early test figures had no pilot flying, so they put a hand on the yoke by seat. In a real flight that's wrong. A figure that isn't flying, holding its yoke all flight, would move with the pilot flying's inputs and look as if it were flying. With only the pilot flying's figure on its yoke, a handover shows: one figure lets go and the other takes hold.

## Why the hands swap as they do

Each rule came from something that looked wrong in the cockpit. All of these were [seen on MSFS 2024](../findings/which-hand-habits-looked-right-to-a-pilot.md) in the Black Square Baron 58P on 2026-10-03, parked, and the last in flight too:

- **Swapping for every click looked busy.** With the hands going home after each click, 16 taps on the left of the panel took 16 swaps. Keeping the hands as they are through a run of clicks, the hand hovering near the panel between them, 115 taps took 9 swaps. Each swap was the first click after a pause, or a click on the other side of the wheel. Our test pilot found that the hands felt right.
- **A hand that waited to leave the yoke arrived late.** At first a hand leaving the yoke to click held on for an overlap, the way someone passing an object from one hand to the other takes it with the new hand first. But the sim acts on a click at once, so the switch moved before the hand had left the yoke. So a hand leaving goes at once, and the overlap is kept only for going home, where nothing waits on it.
- **A thumb mustn't take the yoke.** When a right-thumb press on the yoke handed the yoke to the right hand, the left let go, then took it back as the press ended, and our test pilot saw it. So the hand holding the yoke keeps it through a thumb press.
- **A press on the wheel isn't a button.** The test figures took any press on the seat's own yoke for a button. In the right seat all 3 thumb presses landed on the copilot's wheel itself, not on a button. So a press on the wheel became a grab, on 2026-10-17.
- **The mirror held in the right seat.** With the right hand holding the copilot's yoke, our test pilot made 164 clicks for the figure from the left seat, which took 14 swaps, and found the figure looked good, parked and in flight, apart from some part of it missing a frame now and then.

## How the times were tuned

The probes on the yoke left the hands out much longer: 0.25s on the spot after a release, then hovering 5cm off it, and home 2s after the last release. In the Baron our test pilot found those felt right.

The next day, with the same times on a figure holding the Synaptic A220's sidestick from the right seat, our test pilot found them far too long and far. In the iniBuilds A350, again from the right seat with a sidestick, they tuned them by eye over seven runs, in a file the test program read again whenever it changed ([seen on MSFS 2024 on 2026-10-04](../findings/which-hand-habits-looked-right-to-a-pilot.md#how-quickly-a-hand-should-come-and-go), with the A220's 0.18s from the easing in `experiments/areas/avatars/p26-a220-figure.mjs`):

| | In the A220 | After tuning in the A350 |
| --- | --- | --- |
| On the spot after a release | 0.25s | 150ms |
| Hovering, before the hands go home | 2s, 5cm off | 500ms, 1.5cm off |
| A hand going out | 95% of the way in 0.18s | 95% of the way in 0.15s, on a spring that doesn't overshoot |
| A hand coming back | along a straight line | in 0.3s, on a curve that sags 6cm, down and in toward the body, and slows into place |

Our test pilot found a straight way back too mechanical, which brought the sag. A slow start and a slow stop, as in human reaching, looked uncanny on a figure of balls and sticks, where a snap looks right, which brought a way back that leaves at full speed.

We took the A350's times on 2026-10-17, knowing what they cost. With 500ms the hands went home after 58 of 142 taps, where with 2s they went home 18 times in 175, so more runs of clicks end in a swap. No run records whether our test pilot saw that as a fault, and neither set of times ran in the other's aircraft, so whether the difference came from the controls, the cockpit, or more hours with the figure is unknown. They were to be starting values, tuned again in the 58P once the figures were built.

They stayed. The bench, off the sim, measured the hands keeping them: after a tap, the hand took the yoke back 652ms after the release, against 650ms, and the other let go 604ms after that, against 600ms (on 2026-11-04, by the case of a left tap in `tools/bench/scenarios/avatars.ts`, with no raw result kept). The first sessions with the built figures, on MSFS 2024 1.9.21.0 in the Baron 58P on 2026-11-05, changed none of them, and they're [what Dual Input uses today](../findings/which-hand-habits-looked-right-to-a-pilot.md#how-quickly-a-hand-should-come-and-go). The times are starting points still, and whether reaches look right is open in [Reaches for the controls look janky](../items/reaches-for-the-controls-look-janky.md).

## What it leaves out

**Sidesticks and center sticks,** whose habits differ: a pilot holds a sidestick with the outboard hand and never hands it to the other. Only yokes are found today, so on a sidestick aircraft no figure holds anything at rest.

## History

- 2026-11-05: The times were starting values, to be tuned in the 58P once the figures were built.
- 2026-10-17: Each figure held the yoke in front of its seat, whoever was flying. A press on the seat's own yoke was always a thumb, and the hands went home 2s after the last release, hovering 5cm off the spot after 0.25s on it.
