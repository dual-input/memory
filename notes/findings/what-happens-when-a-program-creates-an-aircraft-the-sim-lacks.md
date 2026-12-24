---
title: What happens when a program creates an aircraft the sim lacks?
about: [sim/objects, traffic]
date: 2026-11-15
evidence: measured
seen_on: [MSFS 2024 12.2.282174.999, FSLTL, our fork of FS Copilot]
code: [src/features/traffic/core/src/receive.rs, src/engines/sim-client/src/client.rs]
---

The sim refuses, and nothing appears. The program gets an error back, called an exception, and has to create another aircraft instead.

This matters to Dual Input's [traffic](../../parts/traffic.md). When one pilot shares the AI aircraft around them, every other pilot's sim creates a copy of each by its title, the name the sim knows an aircraft and its variant by. A pilot who lacks the add-on it comes from doesn't have that title. [How does a PC show another pilot's traffic?](../how-it-works/how-does-a-pc-show-another-pilots-traffic.md#when-the-sim-lacks-the-aircraft) says what Dual Input does then. This note is about what the sim does, and what else we know about [objects](../../parts/sim/objects.md) a program creates.

## The refusal

On 2026-11-15, Dual Input was given two made-up titles to copy, an airliner's and a helicopter's. The sim refused both.

**Which exception it was, we don't know,** since our log kept only the title. It's most likely `CREATE_OBJECT_FAILED`. That's the one the sim's documentation gives for the call, `SimConnect_AICreateNonATCAircraft_EX1`, and the one we got on 2026-10-04 for two objects of our own that the sim couldn't create. To settle it, create one aircraft with a made-up title and print the exception.

**A livery the sim lacks isn't refused.** The aircraft comes in its default livery instead (documented, not tried). For FSLTL, a pack of airliners for AI traffic, it makes no difference, because there the livery is part of the title.

**It seldom comes up when both pilots have the same packs.** Of the 122 aircraft in a recording from San Francisco, played back on a PC with the same traffic pack, none was refused.

## What can stand in

MSFS 2024 comes with a set of aircraft whose titles start with `Asobo PassiveAircraft`, so every pilot has them. Two of them were created without trouble in place of the made-up ones: `Asobo PassiveAircraft Citation CJ4`, a business jet, and `Asobo PassiveAircraft B505`, a helicopter.

- **Airplanes:** there are 238 titles, from gliders and the Cessna 172 to the A320 NEO and the 737-800.
- **Helicopters:** there are 16, named B204, B205, B212, B214, B222, B230, B412, B427, B429, B429 WLG, B430, B505, Helicopter, R22, R44, and R66.

There's no Bell 407 among them. Our fork of FS Copilot, another developer's shared-cockpit app, named that one as its stand-in for helicopters, and so did Dual Input at first. The sim refused it like any title it lacks.

## What a created aircraft is like

- **Its engines run,** so a parked one needs them turned off.
- **Its tail number is cut at nine characters,** though the documentation allows 12.
- **The sim's AI may still move it.** The program lets go of that with `SimConnect_AIReleaseControl`, and then [freezes](../../parts/sim/freezing.md) the aircraft.

**The release fails for some objects that aren't aircraft.** For every `StaticObject` we created, a kind that includes Dual Input's own [figures](../../parts/figures.md), it answered `ERROR`. The freeze and our writes worked all the same, so a program can ignore it. Aircraft gave no error, and neither did the kinds `ProceduralCharacter` and `SimpleObjectSim`, or the standing people of GSX, an add-on for ground services, which are of the kind `GroundVehicle`.

## How many the sim allows

**1,000 objects,** the documentation says. Past that, a create gets the exception `TOO_MANY_OBJECTS`. It doesn't say whether that counts one program's objects or everyone's.

The most we've created is 1,000 figures, on 2026-10-05, and none failed. So we've never gone past the limit. To find out whom it counts, have two programs create 600 each. Dual Input shares [at most 500](../decisions/which-of-a-sims-traffic-is-shared.md#why-at-most-500).

## When the program ends

**Its objects go with it, even when it's killed.** On 2026-09-06, the tool our fork used to create aircraft was killed twice before it could clean up. A fresh look at the sim found none of its aircraft. So a crash of Dual Input should leave no copies behind.

While it runs, a program can remove only what it created itself, and not the sim's objects or another program's (documented).

**Not known:** whether a program's objects survive when the pilot loads another flight. To settle it, load one with copies in the sim, and list the aircraft afterward. Dual Input removes its copies itself then.

## Where to check

- **The refusals and the stand-ins:** `experiments/areas/traffic-atc/results/p03-sim-session-2026-11-15.txt`, under "Stand-ins" and "Second session".
- **The sim's own simple aircraft:** `p03-titles-2026-11-15-17-48-57.ndjson`, beside it.
- **The exception on 2026-10-04:** `experiments/areas/interface/results/p02-floating-panel-2026-10-04-07-13-12.txt`.
- **What the documentation says, the releases, and the 1,000 figures:** `experiments/areas/traffic-atc/results/2026-10-17-sdk-and-probes.txt`. The release's error is also in each `p24-figure-*.txt` in `experiments/areas/avatars/results/`.
- **The killed tool, the tail numbers, and the engines:** our FS Copilot fork's `record/traffic-atc/docs/build/log.md`, under "Stage 0 capture read" and "First visual replay".
- In the code, `refused` in `receive.rs` creates the stand-in, and `created` releases and freezes a copy.
