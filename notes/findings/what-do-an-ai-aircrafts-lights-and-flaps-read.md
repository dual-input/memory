---
title: What do an AI aircraft's lights and flaps read?
about: [sim/objects, sim/variables, traffic]
date: 2026-11-15
evidence: measured
seen_on: [MSFS 2024 12.2.282174.999, BeyondATC, FSLTL, our fork of FS Copilot]
code: [src/features/traffic/core/src/wire.rs, src/features/traffic/core/src/receive.rs]
---

Its light switches, such as `LIGHT TAXI`, read what the sim draws, but `LIGHT TAXI ON` and the others like it read on even when the aircraft stands dark, and on the airliners we tried, no flap variable read what the sim drew, since their models work their flaps out themselves.

An AI aircraft is one that the sim or an add-on flies around the pilot. A program can ask the sim about each one through its [variables](../../parts/sim/variables.md), and Dual Input does, since it shows one pilot's [traffic](../../parts/traffic.md) in the other pilots' sims. A copy with the wrong variables behind it looks wrong: a pilot who tested our fork of FS Copilot, another developer's shared-cockpit app, saw every parked copy with its landing lights on.

All the aircraft we looked at in the sim were flown by BeyondATC, an air traffic control app with traffic of its own. The airliners we looked at one by one came from FSLTL, a pack of airliners for AI traffic.

## Lights

The sim has two variables for each light. One is the switch, such as `LIGHT NAV`. The other says whether the light is on, such as `LIGHT NAV ON`. We read both for the strobe, landing, taxi, beacon, and nav lights, while our test pilot looked at the aircraft (San Francisco, 2026-11-15):

| Aircraft | Switches that read on | What the pilot saw |
| --- | --- | --- |
| 68 parked | Nav on 22, beacon on 8, taxi on 5 | Dark, apart from the logo lights |
| Embraer 170, waiting at the runway | Taxi, beacon, nav | Beacon, nav, and a light in front. No strobes |
| Boeing 737-900, waiting at the runway | Taxi, beacon, nav | Taxi, beacon, nav |
| Another 737-900, entering the runway | Taxi, beacon, nav, then all five | Strobes came on at the runway |

The five `ON` variables read on for all 68 parked aircraft, for the two waiting at the runway, and for all eight that were moving when we counted.

Our fork's recordings from 2026-09-06 say the same: in each of seven, all 64 to 104 parked aircraft read all five `ON`, though in the six that recorded engines, at most two had one running. Our fork read the `ON` variables and wrote them to its copies' switches, which is why they lit up. That tester's traffic came from SayIntentions, another air traffic control app, so this isn't only BeyondATC's.

The `ON` variables aren't stuck, though. In four of those recordings, one moving aircraft read `LIGHT LANDING ON` as off.

**One thing doesn't fit yet.** 22 parked aircraft had their nav switch on, and nobody noted whether those 22 showed nav lights. To settle it, read the switches of one parked aircraft and look at that same one.

## Flaps

On these aircraft, the flaps move without any flap variable moving:

| Aircraft | Flaps the pilot saw | The four surfaces | Flap handle's position |
| --- | --- | --- | --- |
| Embraer 170, waiting at the runway | Up | 0 | 1 |
| Boeing 737-900, waiting at the runway | Up | 0 | 1 |
| The same 737-900, lining up at 18 kt | Out | 0 | 0 |
| Boeing 737-800, lined up | Out | 0 | 0 |

So the handle even read the wrong way round. On the two with their flaps out, everything that could have shown it read 0: the handle's position and percent, the percent, angle, and position of the leading and trailing edge surfaces, and `FLAPS EFFECTIVE HANDLE INDEX`. The 737-900's still did at 106 kt, on its takeoff roll. Both aircraft do say they have flaps: `FLAPS AVAILABLE` read 1, and `FLAPS NUM HANDLE POSITIONS` 8.

**The model decides by itself.** While the flap surfaces read 0, FSLTL's 737-800 puts its flaps where its landing light, height, vertical speed, and spoilers say they'd be (read in files: `fsltl-traffic-base` 1.6.1, `SimObjects/Airplanes/FSLTL_B738/model.scimitars/FAIB7378S.xml`, component `Flaps`, on 2026-12-24):

| Landing light | Height above the ground | Flaps |
| --- | --- | --- |
| Off | Any | Up |
| On | Under 2,000ft | 40%, and all the way out while descending or with the spoilers out |
| On | 2,000ft to 4,000ft | 60%, or up while climbing |
| On | Higher | Up |

Once the left trailing edge surface reads 1% or more, the flaps follow that instead, up to 4,500ft.

That fits what our test pilot saw. The 737-800 that was lined up had its landing light on, and the two waiting with their flaps up had theirs off. It isn't only the 737s: of the pack's 131 model files, 106 have flaps that move, and every one of those looks at the landing light. The other 25 are small aircraft whose files hold nothing about flaps.

## What a copy keeps

An aircraft that a program creates and [freezes](../../parts/sim/freezing.md), so the sim doesn't move it, keeps what's written to it. One write is enough:

- **Lights stay.** With all five switches written on, the strobe, landing, beacon, and nav switches read on for all 102 parked copies, and taxi for 98. Every copy showed its lights. When one light changed, the others stayed as they were.
- **Flaps stay, as far as the variables go.** With the four surfaces written at 60%, they read 60% on 97 of 101 parked copies and on all four that moved. The handle stayed at 0. Nobody noted whether the flaps showed. To settle it, write them on one FSLTL copy and look.
- **Velocities stay.** Dual Input writes a copy's speeds only when they change, and every moving copy still read one in between. Those only drive what shows and sounds, since a frozen aircraft doesn't move by them. [One that isn't frozen does](does-the-sim-move-an-object-by-the-velocity-written-to-it.md).
- **Engines stay off.** In our fork, 100 parked copies had each engine written off, and read off afterward.

Some writes are refused. `FLAPS HANDLE PERCENT` can only be read, and the parking brake wouldn't take a write. Ground vehicles take no gear, flaps, or lights at all: the sim answers each write with `DATA_ERROR`.

## What Dual Input does with this

It reads the five switches and the four surfaces, and writes the same ones on each copy. So the lights match. An FSLTL copy's flaps most likely come out as well, since it gets the original's landing light and height, and its surfaces are written as 0, which leaves the model to decide. Nobody has looked yet ([an item](../items/try-the-rest-of-traffic-and-atc-in-the-sim.md)). A copy's vertical speed and spoilers aren't written, so its flaps may be less far out on the way down to land than the original's.

## Not checked

- **Other traffic.** Traffic packs other than FSLTL, and the sim's own AI aircraft, may differ. To settle it, read both kinds of variable on one while looking at it, parked and lining up.
- **Which versions these were.** Nobody noted those of BeyondATC and FSLTL.

## Where to check

- The aircraft, what our test pilot saw, and the writes: `experiments/areas/traffic-atc/results/p03-sim-session-2026-11-15.txt`, under "Lights and flaps" and "Writes onto copies".
- Every flap variable of the two 737s with their flaps out: `p03-flaps-2026-11-15-17-07-45.ndjson`, `-17-15-33.ndjson`, and `-17-16-12.ndjson`, beside it.
- Our fork's seven recordings: `p02-fsc-capture-lights-2026-11-15-10-40-26.txt`, beside it.
- The engines and the refused writes: our FS Copilot fork's `record/traffic-atc/docs/build/log.md`, under "First visual replay", "Stage 0 capture read", and "Jitter measured, not eyeballed".
- In the code, `wire.rs` says what's read, and `dress` in `receive.rs` writes it.
