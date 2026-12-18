---
title: Can a program set the sim's rate, time, and date?
about: [sim/time-and-pause]
date: 2026-10-03
evidence: measured
seen_on: [MSFS 2024 SunRise 12.2.282174.999, aircraft not recorded]
code: [experiments/areas/environment/p01-clock.mjs, tools/bench/scenarios/rate-and-pause.ts]
---

Yes, all three, through SimConnect's key events, with one exception and one surprise. The simulation rate moves only in steps, with `K:SIM_RATE_INCR` and `K:SIM_RATE_DECR`, since `K:SIM_RATE_SET` does nothing. The time events set the time of day and hold it. `K:ZULU_DAY_SET` sets the date, but it takes a day of the year, not a day of the month.

The sim's clock gives each flight a time of day and a date, which decide where the sun is and can choose the weather, and a simulation rate, how many times faster than real time it flies. A probe sent each event below on 2026-10-03, with the aircraft parked, and read the sim's `E:` variables back, such as `E:SIMULATION RATE` and `E:ZULU TIME`.

## The simulation rate

| Sent | `E:SIMULATION RATE` |
| --- | --- |
| `K:SIM_RATE_INCR`, three times from 1 | 2, then 4, then 8 |
| `K:SIM_RATE_DECR` | One step back each time, to 1 |
| `K:SIM_RATE_SET` 1, at a rate of 4 | Stayed 4 |
| `K:SIM_RATE_SET` 256, at a rate of 8 | Stayed 8 |

So the rate doubles or halves with each step, and a program reaches a rate one step at a time. Whether calculator code can write `E:SIMULATION RATE` directly, as the SDK says, is untested.

## The time of day

| Sent | What it did |
| --- | --- |
| `K:ZULU_HOURS_SET` 20 | Zulu time went from 17:34 to 20:34 within a second, and was still 20:34 and running 20 seconds later. Local time moved with it, 6 hours behind, and the date stayed |
| `K:ZULU_MINUTES_SET` 51 | Zulu time went from 20:34 to 20:51 within a second, and held for the 15 seconds watched |
| `K:CLOCK_HOURS_SET` 16 | Local time went from 14:51 to 16:51, and zulu time from 20:51 to 22:51, and held |

Each sets one field and leaves the seconds, and the clock ran on afterwards. Forum reports say these events get reverted a second later, or reset the date; neither happened on this version.

## The date

From 2026-10-03, day 276 of the year:

| Sent | The date |
| --- | --- |
| `K:ZULU_DAY_SET` 316 | 2026-11-12 within a second, day 316 |
| `K:ZULU_DAY_SET` 10 | 2026-01-10, day 10 |
| `K:ZULU_YEAR_SET` 2027 | 2027-01-10 |
| `K:ZULU_YEAR_SET` 2026, then `K:ZULU_DAY_SET` 276 | Back to 2026-10-03 |

So `K:ZULU_DAY_SET` takes a day of the year, whatever its name suggests, and a program that wants a calendar date has to count the days to it. Each date held for the 6 seconds watched, the local date moved with the zulu date, and the time of day ran on untouched.

## What Dual Input does with them

The pilot flying's simulation rate reaches every PC in the flight. A following PC steps its own rate toward it with `K:SIM_RATE_INCR` or `K:SIM_RATE_DECR`, one step at a time, each once the last shows in `E:SIMULATION RATE`, which also steps back a following pilot's own change (`src/features/rate-and-pause/core/src/lib.rs`).

Dual Input doesn't set the time of day or the date, though the events would allow it. As each pilot enters the flight, it reads every sim's date and time, and warns the crew when their dates differ or their times are more than 10 minutes apart, such as "[name]'s sim is 20 minutes ahead of yours", with that crew member's name (`src/features/rate-and-pause/core/src/time.rs`).

The bench's rate-and-pause scenario plays both through two cores, with a stand-in sim whose rate moves between 1 and 2 as the step events do.

## Where to check

In `experiments/areas/environment/results/`:

- the rate and the time of day: `p01-clock-2026-10-03-17-32-54.txt`
- the date: `p01-clock-2026-10-03-17-49-38.txt`
