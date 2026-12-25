---
title: Mix both pilots' flight controls
about: [session/control, flight-model]
date: 2026-12-25
type: feature
status: dropped
---

Both pilots' yokes, sidesticks, and throttles would move the aircraft at once, as in a real cockpit. We dropped it because the second pilot would feel the aircraft answer too late to fly by (user, 2026-12-25).

What the second pilot moves would go to the PC of the pilot flying and be mixed there, by a rule for each type of aircraft. An Airbus, for example, adds its two sidesticks together and says "DUAL INPUT". The second pilot would then see the result late by the trip both ways, plus the 400ms [a following aircraft is drawn behind](../decisions/why-does-a-following-aircraft-trail-by-400ms-and-ease-over-3s.md).

In a test in the Baron 58P, one pilot could still fly with their own input 150ms late, and couldn't at 300ms ([how late can a pilot's own pitch and roll input be?](../findings/how-late-can-a-pilots-own-pitch-and-roll-input-be.md)). The user expects pilots to feel even 100ms, in an Airbus too, and judged the lag unworkable (user, 2026-10-06).

The parts it needs from the sim do work: a program can [keep a pilot's own controls out of the sim](../findings/can-a-program-keep-the-pilots-own-controls-out-of-the-sim.md) and [send the aircraft a value of its own instead](../findings/at-which-priority-does-a-sent-back-input-reach-the-aircraft.md).

Today one pilot flies at a time, and another can [take control](../how-it-works/how-does-a-pilot-take-control.md) at once. To look at this again, we'd need a way around the lag: a following aircraft drawn much closer behind, for pilots with a short trip between them, or a pilot's input moving the aircraft on their own PC first.

## History

- 2026-12-25: It was to come soon after the first version, and from 2026-10-06 to be looked at again after it. Dropped, since the lag makes it unworkable (user).
