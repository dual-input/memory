---
title: What does each of the sim's pauses do?
about: [sim/time-and-pause]
date: 2026-10-16
evidence: measured
seen_on: [MSFS 2024 SunRise 12.2.282174.999, "aircraft not recorded on 2026-10-03", bksq-aircraft-baronpro 0.1.1 on 2026-10-16]
code: [experiments/areas/environment/p01-clock.mjs, experiments/areas/environment/p02-active-pause.mjs]
---

The pause menu raises the sim pause, and the sim's clock runs on through it. Active pause, from its toolbar button or the pilot's pause key, stops the clock. The full pause stopped even SimConnect's data, and only a program raised it.

The sim reports which pause is on in the `Pause_EX1` system event, as flags: 1 for the full pause, 4 for active pause, and 8 for the sim pause. Whether the sim's clock ran was read from `E:ZULU TIME` against real time.

## What a pilot's actions raise

| The pilot | `Pause_EX1` | The sim's clock |
| --- | --- | --- |
| Opens the pause menu with Esc | 8, the sim pause, then 0 on closing it | Runs at 1.00x |
| Presses the toolbar's active pause button | 4, active pause | Stops |
| Presses the pause key | 4, active pause | Stops |
| Opens the EFB with Tab | Nothing | Runs at 1.00x |
| Opens photo mode | Nothing | Runs at 1.00x |

Nothing the pilot did raised the full pause.

The pilot made each change at a beep, and the probe read the clock across the 4 seconds from it, so a window mixes paused and running time. The button's window read 0.32x. The key's window read 1.00x, and the one after it 0.55x, which fits a press that landed late. Timed exactly by a program, active pause read −0.17x and −0.20x, so the clock stands still. Whether photo mode freezes the aircraft, as a forum report says, a parked aircraft couldn't show.

## What a program can raise

From SimConnect, with the aircraft parked: `K:PAUSE_SET` on 2026-10-03, in an aircraft not recorded, and the others on 2026-10-16, in a Baron 58P:

| Sent | `Pause_EX1` | The sim's clock |
| --- | --- | --- |
| `K:PAUSE_SET` 1, then 0 | 1, the full pause, then 0 | SimConnect sent no frame data at all until it was cleared |
| `K:PAUSE_ON`, then `K:PAUSE_OFF` | 8, the sim pause, then 0 | Runs at 1.00x |
| `K:PAUSE_TOGGLE`, twice | Nothing | Runs |

Active pause takes a call of the sim's toolbar, from two of the sim's documents only, as [can a program turn active pause on and off?](can-a-program-turn-active-pause-on-and-off.md) says.

## What Dual Input does with them

Only active pause stops the clock, so it's the pause that matters to keeping the PCs in step, and Dual Input syncs it from every pilot. The pause menu isn't synced, so a pilot who opens it pauses nobody else's sim. If it's the pilot flying's, their aircraft stops, and so do the others that follow it, as the docs tell pilots. We've only measured the menu with an aircraft parked. When the pilot flying opens it, every other pilot's banner says so, with their name and "has paused", until they close it (`src/features/rate-and-pause/core/src/lib.rs`).

## Where to check

In `experiments/areas/environment/results/`:

- the pilot's actions, the full pause, and the clock: `p01-clock-2026-10-03-17-32-54.txt`
- `K:PAUSE_ON`, `K:PAUSE_OFF`, and `K:PAUSE_TOGGLE`: `p02-active-pause-2026-10-16-16-20-29.txt`
