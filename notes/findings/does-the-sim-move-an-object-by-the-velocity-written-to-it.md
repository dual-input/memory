---
title: Does the sim move an object by the velocity written to it?
about: [figures, sim/freezing]
date: 2026-12-21
evidence: measured
seen_on: [MSFS 2024 1.9.37.0]
---

An aircraft, a hot air balloon, an airship, and a parachute do, when the velocity is written in the object's own frame, as `VELOCITY BODY X`, `Y`, and `Z`. Nothing else we tried followed it: not an aircraft given `VELOCITY WORLD`, and none of 18 other kinds of object.

An aircraft, a balloon, or an airship holds a figure in its seat in flight to within 1mm, but each makes the figure [traffic](#as-traffic), which the sim's own traffic displays show. A parachute isn't traffic, but its own drag leaves it about 12mm short of the seat. Our module can make up for that, but the parachute still shivers by about a millimeter, which our test pilot could see. We tried it to stop [the figures shaking](../items/the-figures-shake-in-flight.md). Today's figures are frozen and placed a frame ahead, by what the aircraft moved in the last frame. So a frame that takes longer or shorter than the last leaves them off. The idea was to put the figure where the seat is now and give it the aircraft's velocity, so the sim would move both by the same frame, however long that frame took.

## What we did

On 2026-12-20, a pilot's own avatar sat in the right seat of the Baron 58P. The Baron was put 3,000 ft up with nobody at the controls, at 90 to 160 kt over the ground, with the frame rate free at 75 to 90 frames a second. Frame times varied by about a millisecond. None of the figures was frozen.

Every frame, a module of ours in the sim put the figure in the seat, and wrote the aircraft's velocity to it. In other tries, the module put it in the seat once and then only gave it the velocity. The module read where the figure was in each frame, before writing anything. In each try, ten pictures from the left seat showed how much the figure moved against the cockpit.

## As an aircraft

The figure was an aircraft of our own: an `aircraft.cfg` with the avatar as its model, borrowing the Baron's flight model, engines, and systems, with no panel and no sound. It was created as traffic outside ATC, with `AICreateNonATCAircraft_EX1`, and let go by the sim's AI pilot, with `AIReleaseControl`. That's how our FS Copilot work had the sim move traffic aircraft between position samples half a second apart (FS Copilot fork, `record/traffic-atc/docs/build/log.md`, 2026-09-06).

- **Given `VELOCITY BODY` every frame, it sat still in the seat.** The figure was under 1mm from the seat in the middle and 1mm at most, level and in a 30° bank, over 12 seconds each. The pictures agreed: it moved 1 or 2 pixels against the cockpit, where today's way moved 35. The module also gave it the aircraft's `ROTATION VELOCITY BODY`.
- **Given only `VELOCITY BODY`, once put there,** it drifted 15cm in five seconds, so the sim moved it by the velocity alone.
- **Given `VELOCITY WORLD`, it sat a whole frame's travel behind the seat,** about 90cm, as the other kinds did. In a 30° bank it was 23cm behind, and given only that velocity, it fell 75m behind in five seconds. So an aircraft takes only part of a world velocity, if any.
- **Created as a plain object** with `AICreateSimulatedObject_EX1`, the way every other kind is, it held within 2mm to 4mm, and was still traffic.
- **Its category decides how the sim simulates it.** On 2026-12-21, the same aircraft with the `Category` of a kind the sim's traffic list leaves out, `Parachute`, `Train`, or `Winch`, came out as that kind when created as a plain object: as a parachute it fell 16mm short, as a parachute does. Created as traffic, it came out as nothing that moved. None was in the traffic list, and none sat still.

## As a parachute

In the sim, a `Parachute` is the one on the end of a glider winch's cable, which lets the dropped cable fall slowly. The SDK gives its `sim.cfg` no settings for mass or drag, only a title, a model, and the category ([winch and parachute definitions](https://docs.flightsimulator.com/msfs2024/retail/content-configuration/modular-simobjects/simobjects/ground-vehicles/winch-and-parachute-definitions/)).

- **Given `VELOCITY BODY` every frame, it sat about 12mm from the seat,** level and in a 30° bank, and 23mm at most. Most of that was a steady 10mm back and 8mm down, and around it, it moved about 1.5mm from frame to frame. It kept 99% of the velocity, and given only that velocity, it fell 3.3m behind in five seconds.
- **Our test pilot saw it shiver** in the seat, better than today's way, but not still like the aircraft. In ten pictures from the left seat it moved 1 to 2 pixels against the cockpit, where the aircraft moved under 2 and today's way 34.
- **Its own drag is the most likely cause.** In steady flight nothing balances a parachute's drag, as an aircraft's thrust balances its own. So the sim slows it within every frame, by more in a long frame than in a short one. Its attitude stayed within a tenth of a degree of the aircraft's, about 2mm at the head.
- **It slows 25 times as hard as the aircraft figure.** Fitted against each frame's length, the parachute fell short as if slowed by about 60 m/s² forward, and pulled down by about 45 m/s², more than gravity alone would. The aircraft figure slowed by about 2.5 m/s², which left it 0.3mm to 0.5mm short, the same in every frame.
- **It stays open.** `PARACHUTE OPEN` read 1, and writing 0 didn't change it or the shortfall.
- **No setting we tried changes its drag.** On 2026-12-21, parachutes given a heavy weight per element, small drag coefficients, both, or very large ones, the settings the SDK documents for the flight model's physics objects, in a `flight_model.cfg` beside the `sim.cfg` or in the `sim.cfg` itself, or a fuselage section, all fell 16mm short and shivered about 2mm, as a plain one did in the same run.
- **Turning it doesn't help.** Turned against its velocity by the module, it fell 12mm short level, 10mm on its side, 16mm turned 90°, and 28mm to 31mm backward or nose down, and nose up it was thrown off. On its side, the downward pull went mostly sideways, but the forward drag stayed, and it shivered as much.
- **Making up for the drag helps, but leaves about a millimeter.** Our module added each frame's shortfall, halved, to a correction it kept on top of the velocity it gave. The parachute then sat 0mm from the seat in the middle, 1mm to 2mm in one frame of 20, and moved 0.6mm to 0.8mm about its average, against 1.5mm to 2.4mm without it and 0.2mm for the aircraft. What's left follows the frames' lengths only in part. Worked out from the frames given no correction, each frame's length explains half to four fifths of how far the parachute fell short in it, and the rest follows nothing we recorded. So no correction worked out from the frames' lengths gets it near the aircraft. One that also allows for the frame's length, starting the figure a little behind the seat and speeding it up twice as much, would take the biggest jumps from about 17mm to 7mm, but leave about twice the shiver in ordinary frames.
- **A long frame makes it jump, and the correction then overshoots.** With our test pilot flying the Baron at about 160 kt, the parachute was 0.3mm off in the middle and 1.1mm for 19 frames in 20, forward and back, and up and down by as much, but not sideways. They saw that as small steps forward and back, with now and then a bigger one. Those came with frames far longer than their neighbors: one of 31ms among frames of 14ms to 17ms left the figure 19mm back, and one of 21ms left it 6mm. In the next two frames, the correction took the jump for more drag and pushed the figure 5mm to 6mm the other way. It adds each frame's shortfall as it comes, without allowing for how long the frame was.
- **The screen shows the same.** Recorded at every frame the screen showed, the figure's head moved against the cockpit 1.4 pixels from one frame to the next in the middle without the correction, and 1.2 with it. For 19 frames in 20 that was 4.4 and 2.6, and at most 80 and 4. The aircraft moved 0.1 to 0.2 pixels, and today's way 42. A pixel there is about a millimeter at the seat. Our test pilot saw the correction help, without taking the shiver away.
- **Parked, the shiver our test pilot saw was the engines'.** With the Baron parked and its engines idling, a figure in the right seat shivered from side to side in their own view. Pushing the throttles up, which smooths the engines, made it less. At idle it was more, and with both engines off it stopped. A frozen figure of today's kind did the same: recorded from behind in their view, it moved against the panel by 0.3 pixels from frame to frame in the middle and 2.1 for 19 frames in 20, and the parachute by 0.5 and 1.3. The empty left seat beside it hardly moved against the panel, and in a camera fixed to the aircraft through SimConnect the figure didn't move at all. The parachute's attitude, as the sim reported it, stayed within a hundredth of a degree of the aircraft's meanwhile.
- **It's the aircraft as drawn that shakes, and everything else shakes against it.** In the same recording, the runway seen through the windshield moved against the panel as the figure did, 0.7 pixels from frame to frame in the middle and 1.9 for 19 frames in 20, mostly sideways. The right engine's nacelle, part of the aircraft, moved 0.07 pixels. The Baron's own files shake the aircraft only while an engine starts, by writing its bank, and jitter the gauge needles, so the shake at idle is most likely the sim's own, on the aircraft's model and not its reported attitude (read in files: `bksq-aircraft-baronpro`, `model.base/BaronProfessional_Base_EXT.xml`, component `STARTING_VIBRATIONS`, and the `ENGINE_VIBRATION_MULTI` of its gauges).

## As a hot air balloon or an airship

On 2026-12-21, the figure was also a balloon and an airship of our own, each built as the aircraft was, with the Baron's flight model, engines, and systems. The balloon's `aircraft.cfg` said `Category = "HotAirBalloon"` and `object_class = "Balloon"`, with a `[BALLOON]` of 1 cubic foot and 1 square foot in its `flight_model.cfg`. The airship's said `"Airship"` for both, with an `[AIRSHIP_SYSTEM]` holding 1 cubic meter of helium. Each was created as traffic outside ATC, and let go, as the aircraft was. The Baron flew at 125kt, at 76 to 78 frames a second.

- **Both sat as still as the aircraft.** Given `VELOCITY BODY` every frame, the balloon was 1mm from the seat in the middle and at most, and moved 0.1mm about its average. The airship was under 1mm in the middle, 1mm at most, and moved 0.2mm. The parachute, in the same run, was 12mm off and moved 2.3mm, as the day before.
- **A balloon's envelope doesn't drag it.** One given a real balloon's 90,000 cubic feet and 2,400 square feet sat as still.
- **The sim's own were close.** Its hot air balloon, `Asobo PassiveAircraft Hot Air Balloon`, sat within 1mm to 2mm, and moved 0.3mm, created as traffic; created as a plain object, it was 5mm off and moved 1.1mm. Its `Goodyear Blimp` was 7mm off and moved 2.7mm.

## As other kinds of object

`StaticObject`, `SimpleObject`, `SimpleObjectSim`, `Container`, `GroundVehicle`, `Boat`, `Animal`, `FlyingAnimal`, `Human`, `AircraftPilot`, `ProceduralCharacter`, and `CharacterSim` didn't follow a velocity. The sim's SDK lists these kinds for a `sim.cfg`, and we left out the ones that are clearly something else, such as `Train` and `VDGS`.

- **Given `VELOCITY WORLD` and put in the seat every frame, they sat exactly one frame's travel behind it,** about 1m. That's what the module wrote, a frame late. The sim added nothing from the velocity in that frame. Given only the velocity, they were left behind, about 240m after five seconds. Some moved by their own physics, and were further off still.
- **Given `VELOCITY BODY`, most kept 90% of it and were still about 1m off,** in changing directions, and fell 30cm or more. `GroundVehicle` was the closest, at 40cm. `Human` and `ProceduralCharacter` were 2m behind, their own AI having turned the velocity around. `StaticObject`, `AircraftPilot`, and `CharacterSim` sat a frame behind, as with world velocity.
- **`SimpleObjectSim` moves only every other frame.** In one frame it hadn't moved, a whole frame's travel behind the seat. In the next it had moved about two frames' worth, ending 0.8m ahead and 0.6m low, and so on, exactly alternating. Its attitude stayed within a quarter of a degree of the aircraft's, so it doesn't tumble. The kinds whose sums look like its own most likely do the same, which nobody has checked frame by frame.
- **Six more don't follow it either.** On 2026-12-21, given `VELOCITY BODY`, `GroundVehiclePilot`, `PylonSim`, and `VDGS` sat a frame's travel behind, about 1m. `Winch` kept 87% of it and dropped, 44cm off, and `Train` was about 1m off, all over the place. `Liquid` took none of the module's writes. Creating a `ControlTower` crashed the sim.
- **It isn't the cockpit pushing them out.** Held 3m above the seat, clear of the roof, those that collide were as far off as in the seat.

Keeping the velocity didn't make an object move. `StaticObject`, `AircraftPilot`, and `CharacterSim` still had `VELOCITY WORLD` when it was read back a frame later, and sat as far behind as the rest.

## Today's way, in the same flights

Frozen and aimed a frame ahead, the figure was 37mm to 50mm from the seat in the middle, and 126mm to 168mm in one frame of 20.

## As traffic

An aircraft figure counts as traffic, to add-ons and to the sim's own instruments alike, and a TCAS warns of it in its seat. Switching its transponder off changes none of that.

- **The Garmin GTN in the Baron's panel showed it, and alerted.** With its traffic page on and TCAS operating, the figure showed 1 NM ahead and 1,000 ft above the parked Baron. In flight, in the right seat, it set off a traffic alert: "TRAFFIC", with the figure at no distance and the same altitude. Our test pilot watched the page.
- **The transponder isn't looked at.** The figure's transponder read off from the start (`TRANSPONDER STATE:1` 0, and `TRANSPONDER AVAILABLE` 0), and it showed and alerted all the same. Writing the state works, since it read 4 once we wrote that.
- **SimConnect listed it** among the aircraft within 300m of the Baron, which ATC add-ons, traffic tools, and some airliners' TCAS read. It didn't list the frozen figure of today's kind.
- **The sim's own traffic list had it,** where the list was empty before it came in. That list is what the sim's traffic displays read. It gave the figure as a `JS_NPCPlane`, with its position, altitude, and heading, `isOnGround` false, and no name or type, and nothing about a transponder. A panel gets the list with `Coherent.call("GET_AIR_TRAFFIC")`, which is bound only once the panel has registered a view listener, such as `JS_LISTENER_MAPS`.

So the sim doesn't model which aircraft transmit: an aircraft with no radio at all would show on a TCAS in the sim too.

**A balloon or an airship figure is traffic too, to the sim's own instruments.** On 2026-12-21 the sim's traffic list had each, parked 1 NM ahead and in the seat, as it had the aircraft figure, and the Cessna 172 G1000's traffic map showed all three, our test pilot reported. The Baron's GTN showed the aircraft figure, and neither of the others. SimConnect lists the balloon among hot air balloons and not aircraft, and the airship among neither, where it lists the aircraft figure and the sim's `Goodyear Blimp` among aircraft. So the GTN most likely reads SimConnect's list of aircraft, and the G1000 the sim's own traffic list.

**The sim's traffic list isn't only aircraft.** Looked up by their IDs, figures of `VDGS`, `GroundVehiclePilot`, and `PylonSim` were in it, and of `Parachute`, `Winch`, `Liquid`, and `Train` weren't. What decides it is unverified.

**The sim's traffic list moves its entries about once a second.** In flight it had each figure in the seat 45m to 65m behind it, about a second's travel, so look a figure up there by its object ID, `uId`, and not by where it should be.

**A parachute figure isn't traffic.** Held 1 NM ahead and 1,000 ft above the parked Baron, it was in neither list, and the Garmin's traffic page stayed empty, our test pilot reported. Nor were the other kinds in SimConnect's list of aircraft.

## How we know

The runs are in `experiments/areas/avatars/results/`, all named `p60-carried-by-speed-2026-12-20-` and the time: `20-44-41` for the 13 kinds with `VELOCITY WORLD`, and `21-52-48` with `VELOCITY BODY`; `21-06-29` and `21-09-53` for the aircraft; `22-03-16` for the parachute beside the aircraft, with pictures; `22-09-45` for the kinds that collide, held 3m above the seat; `22-13-41` for the aircraft created as a plain object; `22-26-23` for the parachute and the aircraft with the correction; and `22-35-38` for the same recorded at every frame. They come from `p60-carried-by-speed.mjs`, with versions 0.7.0 to 0.7.2 of the module `crosscheck-p12-follow`. The parachute's settings and the six kinds are in `p60-carried-by-speed-2026-12-21-10-44-54.ndjson`, the run the control tower ended, and `-10-53-22`, and the turned parachute in `-10-51-59`, and the aircraft with other categories in `-11-02-18`. The balloons and airships are in `p60-carried-by-speed-2026-12-21-10-20-54`, from `p58-avatar-in-cockpit/floating.json`, and what the sim's traffic list and our test pilot saw of them in `p60-on-tcas-2026-12-21.txt`. `p60-drag-vs-frame-length.mjs` fits each frame's shortfall against the frame's length and works out what a correction would have left, with its output in `results/p60-drag-vs-frame-length.txt`. `experiments/tools/capture.mjs` records the screen at every frame, and `p58-avatar-in-cockpit/shiver.mjs` measures the recordings. The recordings parked, from behind the figure, are kept on the PC that ran them, since another window showed over the sim in one of them. `p58-avatar-in-cockpit/shake.ps1` measures the pictures, and `p60-on-tcas.mjs` holds the figure where a traffic page can show it, with its transponder off and on. Every frame is in a `.full.json` beside each run, and the pictures are in a folder beside it, both kept on the PC that ran them, since the frames are 10 MB and the pictures show a name.

## History

- 2026-12-21: The answer was that an aircraft and a parachute moved, and none of 12 other kinds. A hot air balloon and an airship, untried until then, moved as the aircraft did, and six more kinds didn't.
- 2026-12-20: The answer was that none of the 13 kinds of object moved, and that an aircraft, untried, was the one kind left. It turned out to move when given `VELOCITY BODY`.
- 2026-12-20: The answer was that only an aircraft moved. The other kinds had only been given `VELOCITY WORLD`, and given `VELOCITY BODY` a parachute followed it too.
