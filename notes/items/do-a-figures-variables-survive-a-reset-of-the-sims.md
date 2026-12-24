---
title: Do a figure's variables survive a reset of the sim's?
about: [figures]
date: 2026-11-05
type: test
status: new
needs: [sim]
code: [src/features/avatars/routines/src/lib.rs, src/platform/routine-host/src/lib.rs, tools/bench/scenarios/avatars.ts]
---

We don't know whether a figure keeps its pose when the sim resets its variables while the figure is in the sim. If it doesn't, a figure sitting still could show its parts wherever the reset left them until each one moves again.

Each figure is an object in the sim posed by 29 variables of its own: its 27 joints, its color, and which of its parts show. `Figure`, the routine in Dual Input's module inside the sim that draws the figures, writes each one only when it changes, and a joint only when it moved more than a millimeter or a tenth of a degree, since that's what a figure costs a frame ([Why does each PC draw every figure itself?](../decisions/why-does-each-pc-draw-every-figure-itself.md#what-it-leaves-open)). It keeps what it last wrote (`written` in `src/features/avatars/routines/src/lib.rs`). When the sim says it has reset its variables, the module only looks up each variable again, and `Figure` isn't told (`frame` in `src/platform/routine-host/src/lib.rs`). So if a reset also sets a figure's values back, `Figure` doesn't write them again.

What we know:

- **The bench can't show it.** Its stand-in for the sim keeps a figure's values across its reset. Its test only shows that a value that changes after a reset still lands (`after a reset of the sim's variables Figure's writes still land, and after a flight load the figures are created again and its writes land` in `tools/bench/scenarios/avatars.ts`, added on 2026-11-04, [the old figures' log](https://github.com/dual-input/dualinput/blob/c951b9399852500567c4f0ed37d398c568bbe72b/record/areas/avatars/log.md)).
- **A flight restart left the figure posed.** Through two restarts in the Baron 58P on 2026-11-05, the second pilot's figure stayed in its seat and posed, from the cockpit and from outside, and its head then turned on command. But nothing logged whether a restart resets the variables, so it says nothing about a reset ([the old figures' log](https://github.com/dual-input/dualinput/blob/c951b9399852500567c4f0ed37d398c568bbe72b/record/areas/avatars/log.md), on the click that took the focus).
- **An aircraft change resets them,** but it also unloads the profile, which takes every figure with it, so the new figures start with nothing written.

**To check, in the sim:** have the module log each time it hears a reset, then go through a flight restart, a flight load, an aircraft change, and a return to the menu to find what resets the variables with a figure still there. Then do that with another pilot's figure, or the scripted one in `experiments/areas/avatars/p29-sim-session/second-pilot.ts`, sitting still, and see whether it keeps its pose. If it doesn't, the fix is to clear what `Figure` last wrote when the sim resets its variables.
