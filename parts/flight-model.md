---
name: Flight model
also: [flight-model sync, aircraft movement, freeze, Lead, Follow, sample, following aircraft, handover, joiner]
date: 2026-12-18
code: [src/features/flight-model]
---

Flight model is the part of Dual Input that keeps every pilot's aircraft in the same place and moving the same way. Each pilot has their own copy of the aircraft in their own simulator, and while one of them flies, the others' copies follow.

On the PC of the pilot flying, Dual Input reads the aircraft's position, attitude, speed, and flight controls about 20 times a second and sends them to the others. On every other PC, it freezes the aircraft, so the sim doesn't fly it, and places it along the path it receives, 0.4 seconds behind. The yoke, pedals, and control surfaces move along too. When control passes to another pilot, the roles swap.

It needs no profile, the file that tells Dual Input which switches to sync in an aircraft, so it also works in an aircraft that has none. Switches, knobs, and levers are [Sync](sync.md)'s job.

Two routines in Dual Input's module inside the sim do the work each frame: `Lead` reads the aircraft, and `Follow` places it. They're in `src/features/flight-model/routines`, and what decides which one runs is in `src/features/flight-model/core`.

## Start here

- [When does a PC lead, and when does it follow?](../notes/how-it-works/when-does-a-pc-lead-and-when-does-it-follow.md)
- [What does a flight-model sample carry?](../notes/how-it-works/what-does-a-flight-model-sample-carry.md) The one reading that crosses between the PCs.
- [Why does our module write the following aircraft?](../notes/decisions/why-does-our-module-write-the-following-aircraft.md) And what lets the aircraft go when Dual Input stops.

## On the pilot flying's PC

- [How does the flying PC read its aircraft?](../notes/how-it-works/how-does-the-flying-pc-read-its-aircraft.md) And what it sends while the sim is paused.
- [How does our module know the core's time?](../notes/how-it-works/how-does-our-module-know-the-cores-time.md)
- [Why is a time in a message microseconds on the sender's clock?](../notes/decisions/why-is-a-time-in-a-message-microseconds-on-the-senders-clock.md)

## On a following PC

- [What does a following PC do with a sample?](../notes/how-it-works/what-does-a-following-pc-do-with-a-sample.md) Which it drops, and how it moves the rest onto its own clock.
- [How does a following PC draw the aircraft?](../notes/how-it-works/how-does-a-following-pc-draw-the-aircraft.md)
- [What does a following PC do when the samples stop?](../notes/how-it-works/what-does-a-following-pc-do-when-the-samples-stop.md)
- [Why does a following aircraft trail by 400ms and ease over 3s?](../notes/decisions/why-does-a-following-aircraft-trail-by-400ms-and-ease-over-3s.md)

## As control passes, and as a pilot enters

- [What does the aircraft do as control passes?](../notes/how-it-works/what-does-the-aircraft-do-as-control-passes.md) Who flies, and when that changes, is [control](session/control.md).
- [Where does a joiner's aircraft go as they enter the flight?](../notes/how-it-works/where-does-a-joiners-aircraft-go-as-they-enter-the-flight.md)
- [A crew member on foot can walk and sees the controls move](../notes/changes/2026-12-17-a-crew-member-on-foot-can-walk.md), and [a stopped module leaves the aircraft frozen for a pilot on foot](../notes/items/a-stopped-module-leaves-the-aircraft-frozen-on-foot.md).
- [What happens to the 58P's autopilot while it follows?](../notes/findings/what-happens-to-the-58ps-autopilot-while-it-follows.md) It rolls the aircraft as control passes, a known limit, and [quick handovers made it worse in the C172](../notes/findings/what-happens-to-the-c172s-autopilot-through-quick-handovers.md).

## How well it works

- [How closely does a following 58P keep to the flying aircraft?](../notes/findings/how-closely-does-a-following-58p-keep-to-the-flying-aircraft.md) Within centimeters on the ground, and about 0.7m in flight.
- [Does a following aircraft move smoothly between two real PCs?](../notes/findings/does-a-following-aircraft-move-smoothly-between-two-real-pcs.md) Yes, through 13 handovers over a relay.
- [How long does our module's update take with Lead or Follow?](../notes/findings/how-long-does-our-modules-update-take-with-lead-or-follow.md)

## What the sim does with a frozen aircraft

How the sim's [freezing](sim/freezing.md) behaves decides what `Follow` has to write. What the 58P does by itself is under [the 58P](aircraft/baron-58p.md), and its toe brakes in [how does the 58P's toe brake read a brake axis event?](../notes/findings/how-does-the-58ps-toe-brake-read-a-brake-axis-event.md)

## Mixed flight controls, an idea we dropped

Two pilots flying with their inputs mixed, as in a real cockpit, would hold back each pilot's own controls by [masking](sim/simconnect/masking.md). [How late can a pilot's own pitch and roll input be?](../notes/findings/how-late-can-a-pilots-own-pitch-and-roll-input-be.md) found about 150ms flyable in the 58P, far less than a following PC's 400ms, so [we dropped it](../notes/items/mix-both-pilots-flight-controls.md).
