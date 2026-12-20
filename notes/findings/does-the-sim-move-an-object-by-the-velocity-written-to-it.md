---
title: Does the sim move an object by the velocity written to it?
about: [figures, sim/freezing]
date: 2026-12-20
evidence: measured
seen_on: [MSFS 2024 1.9.37.0]
---

An aircraft, yes, when the velocity is written in the aircraft's own frame, as `VELOCITY BODY X`, `Y`, and `Z`. Nothing else we tried moved: not an aircraft given `VELOCITY WORLD`, and none of 13 other kinds of object.

That's enough to hold a figure in its seat in flight, but it makes the figure [traffic](#as-traffic), which a TCAS warns of. We tried it to stop [the figures shaking](../items/the-figures-shake-in-flight.md). Today's figures are frozen and placed a frame ahead, by what the aircraft moved in the last frame. So a frame that takes longer or shorter than the last leaves them off. The idea was to put the figure where the seat is now and give it the aircraft's velocity, so the sim would move both by the same frame, however long that frame took.

## What we did

On 2026-12-20, a pilot's own avatar sat in the right seat of the Baron 58P. The Baron was put 3,000 ft up with nobody at the controls, at 90 to 160 kt over the ground, with the frame rate free at 75 to 90 frames a second. Frame times varied by about a millisecond. None of the figures was frozen.

Every frame, a module of ours in the sim put the figure in the seat, and wrote the aircraft's velocity to it. In other tries, the module put it in the seat once and then only gave it the velocity. The module read where the figure was in each frame, before writing anything. In each try, ten pictures from the left seat showed how much the figure moved against the cockpit.

## As an aircraft

The figure was an aircraft of our own: an `aircraft.cfg` with the avatar as its model, borrowing the Baron's flight model, engines, and systems, with no panel and no sound. It was created as traffic outside ATC, with `AICreateNonATCAircraft_EX1`, and let go by the sim's AI pilot, with `AIReleaseControl`. That's how our FS Copilot work had the sim move traffic aircraft between position samples half a second apart (FS Copilot fork, `record/traffic-atc/docs/build/log.md`, 2026-09-06).

- **Given `VELOCITY BODY` every frame, it sat still in the seat.** The figure was under 1mm from the seat in the middle and 1mm at most, level and in a 30° bank, over 12 seconds each. The pictures agreed: it moved 1 or 2 pixels against the cockpit, where today's way moved 35. The module also gave it the aircraft's `ROTATION VELOCITY BODY`.
- **Given only `VELOCITY BODY`, once put there,** it drifted 15cm in five seconds, so the sim moved it by the velocity alone.
- **Given `VELOCITY WORLD`, it sat a whole frame's travel behind the seat,** about 90cm, as the other kinds did. In a 30° bank it was 23cm behind, and given only that velocity, it fell 75m behind in five seconds. So an aircraft takes only part of a world velocity, if any.

## As other kinds of object

None of these moved by a velocity: `StaticObject`, `SimpleObject`, `SimpleObjectSim`, `Container`, `GroundVehicle`, `Boat`, `Animal`, `FlyingAnimal`, `Human`, `Parachute`, `AircraftPilot`, `ProceduralCharacter`, and `CharacterSim`. The sim's SDK lists these kinds for a `sim.cfg`, and we left out the ones that are clearly something else, such as `Train` and `VDGS`. They were given `VELOCITY WORLD` only, since `VELOCITY BODY` was tried after them.

- **Put in the seat every frame, they sat exactly one frame's travel behind it,** about 1m. That's what the module wrote, a frame late. The sim added nothing from the velocity in that frame. This held in level flight and in a 30° bank.
- **Given only the velocity, they were left behind**, about 240m after five seconds.
- **Some kinds moved by their own physics,** and that made it worse, not better. `SimpleObject`, `SimpleObjectSim`, `Container`, `GroundVehicle`, `Animal`, and `Boat` were 1.1 to 1.3 frames behind in level flight, and up to 3.4 in the bank, and they dropped 30cm or more. `Parachute` was half a frame behind, by something of its own: it didn't keep the velocity we wrote.

Keeping the velocity didn't make an object move. `StaticObject`, `AircraftPilot`, and `CharacterSim` still had it when it was read back a frame later, in every try, and sat as far behind as the rest.

## Today's way, in the same flights

Frozen and aimed a frame ahead, the figure was 37mm to 50mm from the seat in the middle, and 126mm to 168mm in one frame of 20.

## As traffic

An aircraft figure counts as traffic, to add-ons and to the sim's own instruments alike, and a TCAS warns of it in its seat. Switching its transponder off changes none of that.

- **The Garmin GTN in the Baron's panel showed it, and alerted.** With its traffic page on and TCAS operating, the figure showed 1 NM ahead and 1,000 ft above the parked Baron. In flight, in the right seat, it set off a traffic alert: "TRAFFIC", with the figure at no distance and the same altitude. Our test pilot watched the page.
- **The transponder isn't looked at.** The figure's transponder read off from the start (`TRANSPONDER STATE:1` 0, and `TRANSPONDER AVAILABLE` 0), and it showed and alerted all the same. Writing the state works, since it read 4 once we wrote that.
- **SimConnect listed it** among the aircraft within 300m of the Baron, which ATC add-ons, traffic tools, and some airliners' TCAS read. It didn't list the frozen figure of today's kind.
- **The sim's own traffic list had it,** where the list was empty before it came in. That list is what the sim's traffic displays read. It gave the figure as a `JS_NPCPlane`, with its position, altitude, and heading, `isOnGround` false, and no name or type, and nothing about a transponder. A panel gets the list with `Coherent.call("GET_AIR_TRAFFIC")`, which is bound only once the panel has registered a view listener, such as `JS_LISTENER_MAPS`.

So the sim doesn't model which aircraft transmit: an aircraft with no radio at all would show on a TCAS in the sim too.

## How we know

The runs are in `experiments/areas/avatars/results/`: `p60-carried-by-speed-2026-12-20-20-44-41.txt` for the 13 kinds, and `-21-06-29` and `-21-09-53` for the aircraft. They come from `p60-carried-by-speed.mjs`, with versions 0.7.0 and 0.7.1 of the module `crosscheck-p12-follow`. `p58-avatar-in-cockpit/shake.ps1` measures the pictures, and `p60-on-tcas.mjs` holds the figure where a traffic page can show it, with its transponder off and on. Every frame is in a `.full.json` beside each run, and the pictures are in a folder beside it, both kept on the PC that ran them, since the frames are 10 MB and the pictures show a name.

## History

- 2026-12-20: The answer was that none of the 13 kinds of object moved, and that an aircraft, untried, was the one kind left. It turned out to move when given `VELOCITY BODY`.
