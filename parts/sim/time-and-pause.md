---
name: Time and pause
also: [pause, active pause, sim pause, full pause, pause menu, Pause_EX1, simulation rate, sim rate, time of day, date, zulu time, local time, TOOLBAR_SET_ACTIVE_PAUSE]
date: 2026-12-18
---

The sim keeps a clock of its own for each flight: its time of day and date, which set where the sun is and can choose the weather, and its simulation rate, how many times faster than real time it flies. A pilot can also pause it in more than one way, and not every pause stops that clock.

Dual Input keeps every pilot's active pause, and the pilot flying's simulation rate, the same on every PC in the flight. It doesn't set the time of day or the date, and warns the crew when their sims' differ. The feature that does this is rate and pause, in `src/features/rate-and-pause`: [how do pause and the simulation rate stay the same?](../../notes/how-it-works/how-do-pause-and-the-simulation-rate-stay-the-same.md)

## Notes about them

- [What does each of the sim's pauses do?](../../notes/findings/what-does-each-of-the-sims-pauses-do.md) Only active pause stops the clock.
- [Can a program turn active pause on and off?](../../notes/findings/can-a-program-turn-active-pause-on-and-off.md) Only through the toolbar's own call, which Dual Input's EFB app makes.
- [Can a program set the sim's rate, time, and date?](../../notes/findings/can-a-program-set-the-sims-rate-time-and-date.md) All three, the rate one step at a time.

How a paused pilot flying's aircraft reaches the others is in [how does the flying PC read its aircraft?](../../notes/how-it-works/how-does-the-flying-pc-read-its-aircraft.md)
