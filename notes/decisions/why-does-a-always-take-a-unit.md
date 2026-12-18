---
title: Why does A() always take a unit?
about: [profiles, sim/variables]
date: 2026-11-29
rests_on: []
code: [src/engines/profile-engine/src/names.rs, src/engines/profile-engine/src/units.rs, src/engines/profile-engine/units.txt, src/engines/profile-engine/src/check.rs]
---

Because an `A:` variable's unit sets the scale it's read and written in, and Dual Input can't pick one for the author safely. An `A:` variable is one of the sim's own, such as an engine's throttle position, and the sim gives it in whatever unit it's asked for, so one variable can read as a percentage or as a number out of 16,384. A profile, the file that tells Dual Input how to sync an aircraft, has to say which, every time. `L()`, `Z()`, and `O()`, which name the aircraft's own variables, read `Number` when no unit is given. [What can a profile name?](../how-it-works/what-can-a-profile-name.md) has all the calls.

A unit's spelling is never an error. A unit that's a letter or two off one the SDK lists only warns, and any other unit loads as written, since the sim takes units its own list leaves out.

## Why the scale matters

Much of what a profile does with an `A:` value depends on the unit it's in:

- **A stepping write's `range`**, such as `[0, 359]` for a heading, is in the read's unit.
- **A write function's arithmetic** works on the number as read.
- **`expect()`**, which says what an entry will read once a write lands, and **`tolerance`** are in the same unit.

Some readings show it plainly. On 2026-11-29 in the Cessna 172, `K('ELEVATOR_TRIM_SET')` took -3000, which read back as -3000.18 in `Position 16k`, since the event's end is 16,383 and the unit's is 16,384 (`experiments/areas/profiles/results/2026-11-29-writes-in-the-sim.txt`). What the sim reads a variable with a dimension as in `Number`, such as `A:NAV OBS:1`, in degrees or radians, is unmeasured.

Units also vary in practice. Of the 2,464 `A:` lines in FS Copilot's profiles that carry both a written unit and the one the SDK documents, 549 disagree, such as `Position 16k` for a percentage. FS Copilot is an earlier shared-cockpit program, and we counted these in our earlier work on its profiles. They work, since both PCs run the same profile. So more than one unit works for a variable, and only the author knows which scale the rest of the entry assumes. The profile extension offers the SDK's units as the author types, so writing one costs little.

`L()`, `Z()`, and `O()` default to `Number`. We wrote down no reason of their own for that default, beyond the one above being about the sim's own variables.

## Why a unit's spelling only warns

Until 2026-11-29 the checker looked only at where a unit was, never at its spelling, so `Feeet` built, and the sim got it as written. That day we added completion of units, and the question was which units to check against.

The SDK's [Simulation Variable Units](https://docs.flightsimulator.com/msfs2024/retail/programming-apis/simvars/simulation-variable-units/) page lists 166 units in 23 groups, under 353 names such as `foot`, `feet`, and `ft`. Eight are struct units, such as `XYZ`, which a name never reads in. `units.txt` holds the other 158, with the `position` row split into its four scales, 161 in all. But that page isn't all the sim reads:

- The SDK's own variable pages use 14 unit names the units page doesn't, such as `Feet per second` for 23 variables, `A:DESIGN SPEED CLIMB` among them, and `Litres` and `Kilo pascal`.
- The Baron 58P's profile read `A:AUTOPILOT VERTICAL HOLD VAR:1` in `Feet per minute`, which the page doesn't list, and the sim read it. On 2026-11-11, a crew member's 100 reached the other cockpit's entry.
- FS Copilot's profiles name a unit on 16,704 `A:` and `L:` lines, with 30 units, all on the page but `feet per minute`, used 41 times. Ours used 11 units across 71 names.

So a warning on every unit off the list would fall on units the SDK itself documents, and an error would refuse profiles that work. We chose to warn, with `unit-spelling`, only on a unit within one edit of one of the list's names, or two edits for a unit of more than 4 characters, in any case. `Feeet` warns that it's near `Feet`. `Inches per second`, which no name on the list comes near, doesn't warn. The 14 names from the variable pages, `Feet per minute` among them, are in `units.txt` too, each marked with where it came from.

An empty unit counts as no unit, so `A('X', '')` fails as `A('X')` does. Before that was fixed, tabbing past the second blank of `A('', '')` left an empty unit, which warned that it was a letter off `m`.

## What it was chosen over

- **`Number` for an `A()` left without a unit.** Rejected for the reasons above, on 2026-11-29.
- **A warning on every unit the list leaves out.** It would fall on `Feet per second`.
- **Leaving spelling unchecked.** A typo would build, and what the sim does with a unit it doesn't know is unmeasured.

## What it costs

- **Every `A()` needs a unit typed out**, even where one is obvious.
- **A wrong unit far from every name loads with no warning.**
- **A unit inside a script isn't checked.** The profile engine reads no names inside scripts, and TypeScript offers the SDK's units there as they're typed, so we left it a known limit.

## In the code

`build` in `src/engines/profile-engine/src/names.rs` refuses an `A()` with no unit. `near` in `units.rs` finds the unit a text is close to, from `units.txt`, and `unit_spelling` in `check.rs` gives the warning, only for an author's own files.

## History

- 2026-11-29: A unit's spelling went unchecked, so a typo built and reached the sim as written, and no unit completed in the editor.
