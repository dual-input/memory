---
title: Go over the figures in the sim
about: [figures]
date: 2026-12-17
type: question
status: later
project: better-figures
needs: [sim]
---

The figures that show the other pilots have faults we've never written down in full, so this comes before the rest of the project. The user looks at them in the sim, we write down everything that looks wrong, and we decide on a fix for each before building any of them.

It takes the user in the sim, best with a second pilot, since some faults show only on someone else's figure. Figures are off by default, so first turn on the four switches in the Figures tab of Dual Input's app. Look at your own figure and the other pilot's, both in the seats and on foot outside. Use an aircraft whose profile has seats, or the pilots inside show only as floating heads. The Baron 58P's profile has them.

Three fixes from 2026-12-06 still need checking with a second pilot:

- A pilot back in their seat after a walkaround shows as a head inside the aircraft, when Dual Input can't read the aircraft's model and its profile has no seats. The Baron can't show this one. We found the fault in a Cessna 172 that the sim streams, with a profile that had no seats.
- A figure standing at a wheel's chock stands there on both PCs.
- A pilot on foot stays where they are while the other one taxis away.

What's already known to be limited is in [What are the figures' known limits?](../how-it-works/what-are-the-figures-known-limits.md)
