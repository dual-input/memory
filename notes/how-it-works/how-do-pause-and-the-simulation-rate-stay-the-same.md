---
title: How do pause and the simulation rate stay the same?
about: [session, sim/time-and-pause]
date: 2026-11-17
code: [src/features/rate-and-pause, src/engines/messages/src/rate_and_pause.rs]
---

Each pilot's PC watches its own sim for a change and passes it on, and the other PCs set their sims to match. Anyone in the crew can turn active pause on or off for everyone. The simulation rate, how fast the sim's time runs, comes only from the pilot flying, and another pilot's change to it is put back.

Active pause is the one on the sim's toolbar, which stops the sim's clock. A sim left running while another was paused, or running at another rate, would drift away from it. [What each of the sim's pauses does](../findings/what-does-each-of-the-sims-pauses-do.md) has the others.

Both are shared only among pilots who are [in the flight](when-is-a-pilot-in-the-flight.md), and that includes preflight, the crew's setup before the flight starts. A pilot who enters the flight later takes the crew's pause and rate as they come in.

## Active pause

Say James and Adam are flying, and Adam presses pause:

1. Adam's sim reports the pause to the core on that PC. The core is Dual Input's main program, and every pilot's PC runs one.
2. It writes the new state into the session's shared values, which [every core keeps a copy of](how-do-the-cores-agree-on-the-sessions-state.md). If both pilots press at the same moment, those values settle on one press for everyone.
3. James's core sees that its sim differs, and asks Dual Input's EFB app, the one on the sim's tablet, to set the pause. The app works with the tablet closed too.
4. The app makes the same call the sim's own toolbar button makes, since [nothing else we tried sets active pause](../findings/can-a-program-turn-active-pause-on-and-off.md).

**James's own sim now reports a pause too,** and James's core mustn't take that for a press by James. So it remembers each request it makes for 2 seconds, and a report that matches one goes no further.

**Quick presses come out right.** If Adam pauses and unpauses before James's sim has answered the first, James's core compares the shared value with what the sim will show once every request has come back, not with what it shows now.

**With no EFB app connected, nothing can set the pause.** James's core asks again as soon as the app connects.

## The simulation rate

The pilot flying's core reads the rate from their sim and shares it at every change. When control passes, the new pilot flying's rate becomes the crew's.

Every other core moves its own sim toward it. The sim only takes the rate [one step up or down at a time](../findings/can-a-program-set-the-sims-rate-time-and-date.md), so the core sends one step, waits until the sim shows it, and sends the next. If Adam changes the rate while James flies, the same steps bring Adam's sim back to James's.

A rate of 0 is ignored, since the sim has no such rate and it means the read failed.

## What isn't kept the same

- **The pause menu,** the one Esc opens. It's a different pause, and it stays on the PC where it was opened. While the pilot flying has it open, everyone else's [banner](../decisions/which-notifications-show-on-the-banner.md), Dual Input's panel at the top right of the screen, says "James has paused".
- **The time and date.** [The match check](what-does-the-match-check-compare.md) warns the crew when their sims' times are more than 10 minutes apart or their dates differ. Setting them to the pilot flying's is [still to be done](../items/sync-the-time-and-date-to-the-pilot-flyings-sim.md).

## How fast it is

We allow half a second from the shared value arriving to the pause being set.

| Measured on 2026-11-17 | Time |
| --- | --- |
| On the bench, with stand-ins for the sims: from one pilot's press to the other PC's EFB app being asked | 21ms |
| In MSFS 2024, with the tablet closed: from another pilot's press to this sim's active pause changing | 264ms on, 263ms off |

## Known limits

- **A request that changes nothing isn't repeated.** If the app's call fails without a word, that sim stays out of step until someone presses pause again or its EFB app reconnects.
- **A pause already on when its pilot enters the flight isn't shared,** since the core shares only a change (read in the code).

## Where to check

- **The rules** are in `src/features/rate-and-pause/core/src/lib.rs`: `flag_changed` and `apply` for the pause, `follow` for the rate, and `pause_menu` for the banner's line. The EFB app's part is `src/features/rate-and-pause/efb/index.ts`.
- **The shared values** are `PAUSE`, which any pilot in the flight can write, and `RATE`, which only the pilot flying can, in `src/engines/messages/src/rate_and_pause.rs`.
- **On the bench,** `node tools/bench.ts rate-and-pause`. Its run of 2026-11-17 is in `experiments/areas/session/results/2026-11-17-stage-21-bench.txt`.
