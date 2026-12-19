---
title: Does a session work with more than two pilots?
about: [sync/cockpit-stream, sync/state-sync, flight-model, architecture/network]
date: 2026-12-19
evidence: measured
seen_on: [the bench with Dual Input after 0.6.0, with no real sim]
code: [src/platform/cockpit-stream/src/lib.rs, src/platform/session/src/control.rs]
---

Yes, up to 25 on the test bench, the most we tried and [the most we support](../decisions/how-many-pilots-can-a-crew-have.md). No more than two pilots have ever flown together in the real sim, so [that's still to try](../items/fly-with-a-crew-of-three-or-more.md).

The bench runs each pilot's Dual Input on one PC, with a stand-in for the sim, and sends everything through a relay of its own. So this shows what Dual Input does, and nothing about 25 real sims or 25 home networks.

## What worked with 25 pilots

- **Starting.** All 25 joined, loaded, got through preflight, and caught up, in 7 seconds.
- **Changes.** Each pilot's change reached the other 24 within about 200ms. With all 25 moving a control of their own 20 times a second, every cockpit ended on every last value.
- **Control.** It went to each of the 25 in turn, and all 25 PCs agreed within 82ms. As the pilot flying left, 23 times in a row, the rest always agreed on who flies next.
- **Flying.** Every following aircraft stayed within 17cm of where it should be, through each change of control.
- **Joining late.** A 25th pilot who joined 24 in flight got the cockpit as it was, and a change made while they caught up.

With five pilots, we also had all of them move the same control at the same moment, and every cockpit ended on the same value each time. And Dual Input crashed on one PC or on two, in crews of two, three, and five, and afterwards every change still reached everyone.

## What each pilot sends

Every PC sends its own messages straight to each of the others, so what it sends grows with the crew. But the pilot flying sends by far the most, since only they send the aircraft's path, and usually the AI traffic and ATC audio too.

| In a crew of 25 | Sends |
| --- | --- |
| The pilot flying, in level flight | 77 KiB a second |
| Each of the others, with figures off | 9 to 12 KiB a second |
| A pilot flying who shares AI traffic and ATC audio, at their busiest | 820 KiB a second, 6.9 Mbit/s on average |

That last one is 40% of what [our relay lets each pilot send](../how-it-works/how-does-a-core-send-what-matters-first.md#pacing-through-a-relay), and everything arrived within 3ms. It's also more than some home connections can upload, on the relay or off it.

## What it found

Four faults, none of which a crew of two could meet. All are fixed:

- [A crash cut off some of the others](../changes/2026-12-19-a-crash-no-longer-cuts-off-the-rest-of-the-crew.md), and two crashes at once could end the session for a pilot.
- [Joining a crew in flight could end the session for the joiner](../changes/2026-12-19-joining-a-crew-in-flight-no-longer-ends-the-session.md).
- [Control could go to a pilot still catching up](../changes/2026-12-19-control-goes-to-a-pilot-whos-caught-up.md).
- [Seven pilots on our relay were too many](../changes/2026-12-19-a-crew-of-25-fits-on-our-relay.md).

## Evidence

`experiments/areas/sync/p53-bigger-crews/`, with its results in `experiments/areas/sync/results/2026-12-19-p53-bigger-crews.txt` before the fixes and `2026-12-19-p53-after-the-fixes.txt` after them. All are in Dual Input's repository.

## History

- 2026-12-19: On the same day, before the fixes, the answer was up to six, as long as nobody's Dual Input crashed. With every pilot on the relay, cockpit changes came 9 to 13 seconds late with seven, and 25 never got through preflight.
