---
title: How does one pilot's traffic reach the others?
about: [traffic]
date: 2026-11-15
code: [src/features/traffic/core/src/host.rs, src/features/traffic/core/src/wire.rs, src/features/traffic/core/src/lib.rs, src/engines/object-mirror/src/gate.rs, src/engines/messages/src/traffic.rs]
---

The sharing pilot's PC reads every AI aircraft in their sim twice a second, and sends the other pilots each one that has moved or changed since the last time. One that hasn't is sent again every 5 seconds, so the others know it's still there.

AI aircraft are the ones around the pilot that the sim or an add-on flies. The pilot who shares them is the traffic host ([how a pilot becomes it](how-does-a-pilot-become-the-traffic-or-atc-host.md)). This note is about their PC. What the other PCs do with what they get is in [how does a PC show another pilot's traffic?](how-does-a-pc-show-another-pilots-traffic.md)

All of it runs in the core, the Dual Input program on each pilot's PC. It starts once its pilot has the role and is [in the flight](when-is-a-pilot-in-the-flight.md), and stops when either ends. It needs no profile, the file that says which switches to sync, so it works in any aircraft.

## Asking the sim

Every 500ms the core asks the sim three questions through [SimConnect](../../parts/sim/simconnect.md), the sim's interface for outside programs: which aircraft are within 200km, which helicopters are, and which ground objects are within 1km. The three together are a poll. [Which of a sim's traffic is shared?](../decisions/which-of-a-sims-traffic-is-shared.md) says why those distances, and [why is shared traffic drawn a second behind?](../decisions/why-is-shared-traffic-drawn-a-second-behind.md) why twice a second.

The sim answers with one message for each object, numbered as "3 of 140" is. A question with nothing to list gets one empty answer. So the core knows when a poll is whole: the last answer to each of the three has come. In a session at San Francisco on 2026-11-15, every poll was whole, 13ms to 45ms after it started, by the averages the core logs every 30 seconds.

- **When a poll is whole,** any object it didn't list has left the sim, and the others are told it's gone.
- **While a poll is still out,** no new one starts.
- **A poll still out after 2 seconds is dropped,** and a new one starts at once. Nothing is sent as gone, since missing answers don't say what left. The readings that did come still go out if they were worth sending.

Each answer is stamped with the moment it reached the core. That stamp, and not the moment of sending, is the reading's time from here on.

## What's read of each aircraft

**Once, when it's new: its identity.** That's its title (the name of the aircraft and variant the sim knows it by), livery, tail number, airline, and flight number, along with which of the three questions found it. Until that answers, nothing is sent about the object. If the sim refuses the read, the next poll makes it again. An object whose title says it isn't shared, such as a gate sign, is remembered, so its title isn't read twice.

**At every poll: its state.**

- Position, altitude, pitch, bank, and heading.
- How fast it moves and turns along each axis, and its ground speed.
- Whether it's on the ground.
- Its landing gear, its four flap surfaces (leading and trailing edge, left and right), and five lights (strobe, landing, taxi, beacon, and nav).
- How many engines it has, and which of the first four are running.

The lights are read from their switches, such as `LIGHT TAXI`, and not from variables such as `LIGHT TAXI ON`, which read on for parked aircraft that stand dark. The flaps are read from their surfaces and not from the handle. [What do an AI aircraft's lights and flaps read?](../findings/what-do-an-ai-aircrafts-lights-and-flaps-read.md) has what we found about both.

The same poll reads whether an object is the pilot's own aircraft, which is never shared. Once 500 objects are shared, a new one is left alone until another leaves.

## What makes a reading worth sending

Most AI aircraft are parked, and their readings are all alike. So each one goes through the gate, which compares it with the last one sent for that aircraft. In recordings we made with our fork of FS Copilot, another developer's shared-cockpit app, the gate let out about a fifth of the readings.

A reading goes out when any of these is true:

- **It's the aircraft's first.**
- **It changed by more than this** since the last one sent:

| What | Change |
| --- | --- |
| Latitude or longitude | 0.000001°, which is 0.1m or less |
| Altitude | 0.5ft |
| Pitch, bank, or heading | 0.1° |
| Ground speed | 0.5kt |
| Landing gear | 5% of its travel |
| Flaps | Any change, once rounded to a whole percent |
| On the ground, lights, engines | Any change |

- **5 seconds have passed since it last went out,** not counting the repeats of a stop, below. The others remove a copy they've heard nothing about for 15 seconds, so a parked aircraft has to be mentioned now and then.

**As an aircraft starts to move,** the last reading held back goes out first, with its own time. Without it, the others would have only the reading from up to 5 seconds earlier, and would spread the first step of the movement over all of that time.

### Why a stop is sent three times

After a change, if the next reading shows no further change, the last one sent goes out again on that poll and on the one after. An aircraft that stops is therefore reported stopped three times, each half a second apart.

Another PC that runs out of readings carries a moving copy on along its last line for up to half a second, to bridge one that's late. If a stop were sent once and got lost, the copy would roll on past where the aircraft stopped, and stand there until the next reading, up to 5 seconds later.

**Each repeat carries the time of its own poll, and not the time of the stop.** At first the repeats carried the stop's time, as our fork's did. On the bench, where whole cores run against a stand-in for the sim, an aircraft taxiing at 20 kt was stopped, and its copy came to rest 3.31m past it and stayed there (2026-11-15). The receiving PC had thrown both repeats away, since they were no newer than what it had. So the stop stayed the newest reading, and the copy was carried past it even though nothing had been lost.

With its own time, a repeat is a newer reading at the same place. The line between the last two then goes nowhere, so the copy stands still. If the stop itself is lost, the copy reaches the right place half a second late instead of passing it. The bench now requires the copy to stop within 1m.

## What goes over the network

- **An identity,** once for each object, on a channel that loses nothing: the fields above, or that the object is gone.
- **States,** in batches, once the poll is whole. A batch fills one network packet, which holds about 23 states. It carries one time, and each state how many milliseconds after it the state was read. Each batch is numbered by its place in the poll. If one is still waiting to go when the next poll's batch of the same number comes, the newer one replaces it. A lost batch isn't sent again, since the next poll brings newer readings.

Each number is rounded at least as finely as the gate's limits: position to about 1cm, angles to 0.01°, flaps to a whole percent. [What channels carry a session?](what-channels-carry-a-session.md) has both channels, and [what does shared traffic cost?](../findings/what-does-shared-traffic-cost.md) how much they take.

## When a crew member joins or comes back

As soon as the connection to a crew member comes up, for the first time or again, the core sends them every identity. It also marks every object to go out at the next poll, changed or not. So they have what they need to create every copy within about half a second. Those states go to the whole crew, not only to the one who joined.

## When sharing stops

The core forgets every object, with what the gate last sent for each. If the pilot shares again, everything goes out anew, identities included.

- **If the pilot left the flight,** they still have the role, so the core also tells the others that each object is gone.
- **If they lost the role or gave it up,** it sends nothing, since every other PC sees that and removes the copies itself.

If only the core's connection to the sim drops, the poll that was out is given up and the objects are kept. The first whole poll afterward says which have gone.

## Where to check

- `Hosting` in `host.rs`: `tick` starts a poll, `polled` takes each answer, `finish` ends a whole one, and `link_up` serves a crew member who joins.
- `Read::changed` in `wire.rs` has the limits in the table, and `Gate::decide` in `gate.rs` the rest of the rules. The tests under it show a parked aircraft's readings going out at 0, 0.5, 1, 5, 10, and 15 seconds, and a stop going out three times.
- Every 30 seconds the core logs `traffic's stats as the traffic host`: the objects shared, the polls whole and dropped, how long a poll took, and what was sent.
- The bench's scenario is `node tools/bench.ts traffic`. The run that found the stop carried past is `experiments/areas/traffic-atc/results/2026-11-15-bench-stop-carried-past.txt`, and the session at San Francisco is `p03-sim-session-2026-11-15.txt` beside it.
- The share the gate lets out is from our fork (FS Copilot fork, `record/traffic-atc/docs/build/log.md`, "The change gate").

## History

- 2026-11-15: The repeats of a stop carried the stop's own time, so the other PCs dropped them, and a copy rolled up to one step past where its original stopped.
- 2026-11-15: The design read the lights from the `LIGHT … ON` variables and the flaps from their handle, as our fork did, which would have lit every parked copy.
