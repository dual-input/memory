---
title: What happens to the C172's autopilot through quick handovers?
about: [aircraft/c172, sim/autopilot]
date: 2026-12-06
evidence: measured
seen_on: ["MSFS 2024, version not recorded", "Asobo C172 G1000, version not recorded", Dual Input 0.3.0 built from 30804f3a]
code: [experiments/areas/flight-model/p41-handover-replay/]
---

Each PC's autopilot took control with a push of its own, and the push grew with each quick handover, until one rolled the aircraft over and it dived into the water. On 2026-12-05, two pilots flew a [Cessna 172](../../parts/aircraft/c172.md) G1000 in cruise with the autopilot on, and passed control back and forth: the first six takeovers felt smooth, and the seventh, 32 seconds after the first, banked the aircraft 72° right within about 9 seconds.

It's the effect the [Baron 58P](what-happens-to-the-58ps-autopilot-while-it-follows.md) showed, made worse. While a PC follows, Dual Input freezes its aircraft and places it where the flying one is, but its autopilot goes on steering and [builds up an effort](why-does-the-sims-autopilot-wind-up-in-a-frozen-aircraft.md) that's released when that PC takes control.

## What the recordings show

Both PCs ran Dual Input 0.3.0, built from 30804f3a. The numbers come from replaying the two PCs' recordings with logging added. "The host" below is the PC that hosted the session, and "the joiner" the other.

- **The autopilot was engaged on both PCs through every handover:** autopilot and flight director on, vertical speed mode at 400 ft/min, and NAV mode. Control passed 8 times in 57 seconds, with 1.1 to 25.0 seconds between passes.
- **Neither PC started from the controls it took over.** At each of the seven takeovers below, the old pilot flying's last aileron read between −330 and +893, in units of ±16,384, negative to the right. The new one's first readings were its own autopilot's:

  | Takeover | Joiner's aileron | Joiner's trim in 0.2s | Host's aileron | Host's trim in 0.2s |
  | --- | --- | --- | --- | --- |
  | 1st | −1,525 | −558 | +575 | +444 |
  | 2nd | −1,546 | −905 | +2,011 | +634 |
  | 3rd | −3,154 | −1,276 | +2,272 | +923 |
  | 4th | −4,858 | −1,557 | | |

  The first six moved the bank 0.8° to 2.8° within 3 seconds, which the pilots felt as smooth.
- **The joiner's fourth takeover rolled the aircraft into the water.** Its aileron eased back to −654 within a second, then ran to nearly full right within about 2 seconds and stayed there for about 7, while the bank reached 72° right. The aircraft then rolled back left past inverted and dived, and hit the water about 26 seconds after the takeover, at about 197 kt. The joiner's first pitch input came 7 seconds after the takeover, with the bank past 41°, so no pitch input started it. With the autopilot on, the aileron reading is likely the autopilot's output, so a roll input from the joiner wouldn't show in it (unverified). The host's presses of autopilot off, ALT, and on reached the joiner's PC during the dive, and the host took control back at 207 ft above sea level.

## Why the push grew

Each takeover's push banked the aircraft a little. The PC that had just handed over then followed that bank with its own autopilot working against it, and at its next takeover it released a bigger push: the host's aileron went +575, +2,011, +2,272, and the joiner's −1,546, −3,154, −4,858. The joiner's longest stretch of following, about 29 minutes of steady flight before the first handover, the last 4.5 of them with the autopilot on, gave its smallest push, so the push likely grows with how much the aircraft moved while a PC followed, not with how long it followed (inference).

While each PC followed, its autopilot pushed the trim one way at a steady rate, and Dual Input [put it back](../decisions/why-is-a-following-pilots-change-put-back.md) each frame. Each trim reading stood about 190 from the value just put back, whatever that value was: nose-down on the joiner's PC, through 21,645 put-backs, and nose-up on the host's, through 3,765. The two PCs pushed opposite ways, so their autopilots likely aimed at slightly different targets, each from its own sim's flight plan and weather (unverified). The aileron isn't one of the profile's entries, so nothing put it back, and each takeover started from the follower's own.

## What we decided

Nothing is built. On 2026-12-06 we parked it until ordinary flying shows whether a single handover, or a handover and back after a while, sets it off. If only quick passes do, it stays a known limit, perhaps with a guard against passes in quick succession, such as holding the take-control button for a few seconds, or a notification. If ordinary handovers do, the ways to fix it are on [the 58P's item](../items/the-58p-banks-and-trims-by-itself-after-a-handover.md).

FS Copilot follows the same way and does nothing for the autopilot at a handover (read in the FS Copilot fork, `FsCopilot.Bridge.Wasm/wasm_module.cpp` and `FsCopilot/Simulation/MasterSwitch.cs`). Passing control there a few times, spaced out, with the autopilot on, gave no trouble.

## Where to check

- The tables from both replays: `experiments/areas/flight-model/results/2026-12-05-c172-handovers.txt`
- The logging patch and the scripts that read the replays: `experiments/areas/flight-model/p41-handover-replay/`

The two recordings, 43.6 MB and 27.1 MB, with the profiles in use and the desktop app's log, stay out of the tree, since they hold a pilot's session name. Replaying them takes a build of 30804f3a with the patch applied. The joiner's replay matched all 4,029 checkpoints. The host's parted from its recording at second 1,674, as the session started, and was run on past that point; its units still took the recorded inputs.
