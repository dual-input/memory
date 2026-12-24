---
title: Which of a sim's traffic is shared?
about: [traffic]
date: 2026-11-15
rests_on: [which-ground-objects-stand-around-a-busy-airport, what-does-shared-traffic-cost]
code: [src/features/traffic/core/src/host.rs]
---

Every AI aircraft and helicopter within 200km of the sharing pilot, which is as far as the sim lets a program ask, and of the things on the ground only the sim's own pushback tugs within 1km. At most 500 objects are shared at a time.

One pilot in a session can share their AI traffic, the other aircraft that the sim or an add-on flies around them, and every other pilot's sim shows a copy of each. This note is about what goes and what stays. [How does one pilot's traffic reach the others?](../how-it-works/how-does-one-pilots-traffic-reach-the-others.md) has how it's read and sent.

| What the sim holds | Shared |
| --- | --- |
| AI aircraft and helicopters | Within 200km |
| The sim's pushback tugs, whose titles start with `ASO_Pushback_` | Within 1km |
| Any other ground object: gate signs, GSX's vehicles and people, fuel trucks | Never |
| The sharing pilot's own aircraft | Never |
| Copies this PC made of another pilot's traffic | Never |
| Dual Input's own objects, such as the [figures](../../parts/figures.md) | Never |

## Why there's no radius to set

- **A smaller radius saves little.** At London Heathrow, asking within 100km instead of 200km would have cut the aircraft readings from 291 a second to 289. Only at 50km did it cut much, to 216. Traffic add-ons keep their aircraft near the pilot, and those parked at the airport are there at any radius.
- **Fewer aircraft help everyone, and the traffic add-on is the place to ask for fewer.** A copy costs the sim that shows it about what the original costs the sharing pilot's sim ([what shared traffic costs](../findings/what-does-shared-traffic-cost.md)). So a pilot who turns the density down in their add-on lightens every sim in the session. The Traffic tab says so while they share.
- **A setting that changes little** is one more thing for every pilot to read past.

**Chosen over** a setting for the radius, up to 200km, which the first design had.

## Why so little of what's on the ground

**Sharing everything would show most of it twice.** At Heathrow, 823 of the 850 ground objects we found within 5km were signs and walls that GSX, an add-on for ground services, puts at the gates ([the finding](../findings/which-ground-objects-stand-around-a-busy-airport.md)). Each sim that runs GSX most likely makes its own, which we haven't checked. No variable in the sim's documentation says which program made an object, so Dual Input can't tell those apart from something only one pilot has.

So a ground object is shared only if its title starts with a prefix on a list in the code, `GROUND_ALLOWED` in `host.rs`. The list has one entry:

- **The sim's own tugs are on it,** `ASO_Pushback_White` and `ASO_Pushback_Blue`. They were the only other ground objects at Heathrow, and they push AI aircraft back from the gate.
- **GSX's tugs aren't.** At San Francisco, about 60 stood within 1km, most of them parked at gates, and a pilot who runs GSX too would see each one twice.
- **GSX's other vehicles and its people aren't either.** They wait for syncing the ground services themselves, an idea that isn't built, where the crew would share one GSX.

**Why 1km.** On a 1,920 by 1,080 screen, with a view 90° from top to bottom, a tug about 5m long is around 3 pixels wide from 1km away (worked out, not measured, and the length is a guess).

**Chosen over** sharing every ground vehicle, fuel trucks and catering among them, which the first plan for traffic had.

## What's never shared

- **The pilot's own aircraft.** The others already have it, as the aircraft they fly together. The sim marks it, in `IS USER SIM`, and still did on 2026-11-15 while its pilot walked around it on foot.
- **Copies.** A pilot who takes over sharing still has the last pilot's copies in their sim for a moment, until the sim has removed them.
- **Dual Input's own objects,** by their titles, which all start with `DUALINPUT_`.

## Why at most 500

As another pilot enters or leaves the flight, their PC creates or removes all its copies at once, one call each. The core, the Dual Input program on each pilot's PC, stops itself when one input sets off more than 1,000 calls, since that normally means a bug going in circles ([the limit](../how-it-works/what-does-the-kernel-give-a-units-handler.md#moments)). 500 stays well under it.

It's also more than we've seen at a busy airport. Heathrow had 142 to 153 aircraft and 23 of the sim's tugs, and our session at San Francisco shared up to 277 objects. The sim has a limit too: its documentation gives 1,000 objects, and doesn't say whether that's for one program or for all.

The first 500 found are shared, near or far. The rest wait until one leaves, and the core logs once that it's full.

## Left open

- Whether a copy far away costs as much frame rate as one at the next gate. If it does, a radius might be worth more than it looks here. Nobody has measured it.
- Which other tugs belong on the list. A new one needs only its prefix added, once we know that not every sim makes its own.

## Where to check

- `AIRCRAFT_RADIUS`, `GROUND_RADIUS`, `GROUND_ALLOWED`, `MOST_CARRIED`, and `OURS` in `src/features/traffic/core/src/host.rs`. Its `polled` and `identity` leave out what isn't shared.
- The radii: `experiments/areas/architecture/results/p10-lean-2026-10-16-13-52-24.txt`, worked out from a recording at Heathrow.
- The ground objects at Heathrow: `experiments/areas/traffic-atc/results/p01-ground-objects-2026-10-17-13-51-07.txt`.
- San Francisco: `experiments/areas/traffic-atc/results/p03-sim-session-2026-11-15.txt`.

## History

- 2026-11-15: There was no limit on how many objects are shared, and the list of ground objects was to take in GSX's tugs as we came across them.
- 2026-10-31: Pilots could set the radius, up to 200km.
- 2026-10-17: Every ground vehicle was to be shared, GSX's tugs, fuel trucks, and catering among them.
