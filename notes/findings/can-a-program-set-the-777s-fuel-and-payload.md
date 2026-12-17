---
title: Can a program set the 777's fuel and payload?
about: [aircraft/777, sim/calculator-code]
date: 2026-12-02
evidence: measured
seen_on: ["MSFS 2024, version not recorded", pmdg-aircraft-77w 2.4.146]
code: [tools/test-profiles/modules/fuel.yaml, tools/test-profiles/modules/payload.yaml, src/engines/profile-engine/src/names.rs]
---

Its payload, yes, but not its fuel. The [PMDG 777](../../parts/aircraft/777.md) runs its own fuel model and puts the sim's tank levels back from it every frame, so a write to one shows for one frame at most. A payload station's weight that a program writes holds, and the aircraft's total weight follows it.

Dual Input's fuel and payload modules sync the sim's own tank levels and payload stations, for any aircraft whose profile imports them. A profile for the 777 can import the payload module, and has to leave the fuel module out and sync fuel through PMDG's own route, which nobody has found yet.

## The tanks

On 2026-12-02 the 777 sat on the ground with external power and its battery on, its engines off, and 50,000 kg of fuel loaded through its tablet. The left main tank's level read 0.7988, a fraction of the tank. Each write below set it to 0.7:

| Written through | What the level read after |
| --- | --- |
| SimConnect, as Dual Input's core writes | 0.7988 at all 180 sim frames over about 3 seconds, and again 5 and 8 seconds later. SimConnect raised no error |
| A script in one of the cockpit's panels | 0.7988 at every one of 30 samples over 3.3 seconds, and at each read every 6 seconds for 40 seconds |
| Calculator code, with its unit | 0.7 for one frame, with the total fuel down to 46,915 kg, then 0.7988 and 50,006 kg again 22ms later |

The one frame that showed the write says the 777 writes its own level back every frame. A write through SimConnect most likely lands before that in each frame, and so never shows at all, but that's an inference. The same SimConnect write held in the Cessna 172 that day.

The 777 keeps the sim's older fuel system, with four named tanks: `center1`, `center2`, `leftmain`, and `rightmain`. The newer system's numbered tanks, `FUELSYSTEM TANK LEVEL:1` to `:4`, all read 0.

## The payload stations

The 777 declares `max_number_of_stations = 50` and uses 35 of them, `station_load.0` to `.35` without `.16`, and `PAYLOAD STATION COUNT` read 35 (read in its `flight_model.cfg`, under `SimObjects\Airplanes\PMDG 777-300ER\presets\pmdg\PMDG 777-300ER\config\`).

Station 1, at 2,280 lb, was written to 3,000 lb:

- **From a panel script,** it read 3,000 at each read for 40 seconds, and the total weight rose from 287,689 to 288,015 kg, which matches the 720 lb added. Written back to 2,280, the total weight went back too.
- **As calculator code with its unit,** it read 3,000 a second later.
- **Through SimConnect,** the route Dual Input's core uses, it wasn't tried on a station. It's expected to hold as the other two routes did, and it did in the C172, but that's unverified in the 777.

The tablet loaded the stations, and whether it writes them again later, as when a loadsheet is sent, is unverified. The payload module's own comment says to run a station's entry and check that its weight stays before importing it.

## Calculator code needs the unit

An `A:` variable's write in [calculator code](../../parts/sim/calculator-code.md), the sim's own scripting language, changes nothing without its unit, in any aircraft, since it's the sim that runs the code, not the aircraft. It raises no error either, so the write fails silently. We measured it in the 777:

| Calculator code | What it did |
| --- | --- |
| `0.7 (>A:FUEL TANK LEFT MAIN LEVEL, percent over 100)` | Showed for one frame, as in the table above |
| `0.7 1 (>A:FUEL TANK LEFT MAIN LEVEL)` | Nothing, in all 182 frames read |
| `3000 (>A:PAYLOAD STATION WEIGHT:1, pounds)` | Set the station to 3,000 lb |
| `3000 (>A:PAYLOAD STATION WEIGHT:1)` | Nothing |
| `3000 1 (>A:PAYLOAD STATION WEIGHT:1)` | Nothing |

The form with a `1` before the name is how FS Copilot's profile for the 777 writes its tanks and stations 1 to 33. FS Copilot is an earlier shared-cockpit program, and its fuel and payload writes did nothing in the 777, whatever its fuel model does.

Dual Input can't make this mistake. A profile's `A()` refuses a name without a unit, and Dual Input writes `A:` variables through SimConnect with that unit, not as calculator code (see [how state sync reaches the sim](../how-it-works/how-does-state-sync-reach-the-sim.md)).

## What the modules do about it

- **The fuel module** syncs the 11 named tanks of the older system and tanks 1 to 20 of the newer one. A tank an aircraft lacks reads 0 and never changes, so one module fits every aircraft. Its comment says an aircraft that runs its own fuel model writes the sim's tanks back, and to run a tank's entry before importing it.
- **The payload module** syncs stations 1 to 50, the 777's declared maximum.
- **Where a write doesn't hold,** as in the 777's tanks, nobody is told. Every entry of both modules is owned by the pilot flying, and a following PC's write of such an entry that never lands is dropped without a card or a log line (see [how a write is checked](../how-it-works/how-is-a-write-checked.md)). Only the Sync log, while it records, shows the warning as skipped.

## Where to check

All of these readings are in `experiments/areas/profiles/results/2026-12-02-c172-fuel-and-payload.txt`, with the C172's before them. The calculator code ran through the Link module of fsc-editor, our earlier tool for writing profiles, and each value was read through SimConnect.
