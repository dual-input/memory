---
title: Try the rest of our module's cases in the sim
about: [architecture/in-the-sim, architecture/core/sim-connection]
date: 2026-12-24
type: test
status: new
needs: [sim]
code: [tools/sim/sim-seam.ts, src/sim-package/wasm-module/src/lib.rs, src/platform/sim-service/src/module.rs]
---

Our module inside the sim, and the core's connection to it, have run in every session since October. These cases are still only read in the code or in the sim's documentation. One session settles them, with a pilot at the sim:

1. **Does the module run in each kind of pause?** Watch its counter through the pause menu, active pause, and the pause key ([what each pause does](../findings/what-does-each-of-the-sims-pauses-do.md)). If it stops in one, the core is right not to count that time.
2. **Does an unload let a frozen aircraft go?** Freeze the aircraft in preflight, have Developer Mode unload the module, and read the three freeze flags.
3. **What does a crash of the module look like?** Load a build made to panic, and see whether the sim marks it `DIRTY`, what the pilot is told, and [whether the aircraft stays frozen](../how-it-works/what-happens-when-our-module-stops.md#when-nothing-lets-it-go).
4. **Do two writes made back to back both arrive?** Have the core write numbered feeds with no wait between them, and count them in the module ([what's known](../how-it-works/how-does-our-module-run-a-features-routine.md#what-isnt-known)).
5. **Does closing the sim from its own menu send the quit message?** We've only closed its window ([what a close sends](../findings/what-reaches-a-program-when-the-sim-closes-or-crashes.md)).
6. **Is the module's camera angle the one SimConnect gives?** Click a switch whose place is known, and see whether the ray lands on it ([what a routine can read](../how-it-works/what-can-a-routine-do-in-the-sim.md)).

The Microsoft Store's edition needs a pilot who has it. One log of the core from a boot of theirs would show the process's name and how long connecting takes.
