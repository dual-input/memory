---
name: Sandbox
also: [QuickJS-ng, QuickJS, rquickjs, JavaScript runtime, script limits, time limit, interrupt checks, memory limit, out of memory, Math.random, sandbox.json]
date: 2026-12-18
code: [src/engines/sandbox, src/engines/profile-engine/javascript]
---

The sandbox is where a profile's scripts run on a pilot's PC: a small JavaScript engine, QuickJS-ng, inside Dual Input's core. It gives a script plain JavaScript and the calls Dual Input adds, and nothing that reaches the PC, the network, or the clock, and it stops a script that runs away.

Each profile that loads gets one, in which the [sync engine](../sync/engine.md) compiles and runs its [write functions](../../notes/how-it-works/how-does-a-write-function-run.md). The code is in `src/engines/sandbox`.

## The notes

- [What JavaScript does a write function get?](../../notes/how-it-works/what-javascript-does-a-write-function-get.md) Which globals are there, and which aren't.
- [What limits does the sandbox hold a script to?](../../notes/how-it-works/what-limits-does-the-sandbox-hold-a-script-to.md) Memory, time, stack, and the size of a value.
- [Why do profiles' scripts run in QuickJS-ng?](../../notes/decisions/why-do-profiles-scripts-run-in-quickjs-ng.md) It held its limits where the others didn't.
- [Why does the sandbox's time limit count work, not the clock?](../../notes/decisions/why-does-the-sandboxs-time-limit-count-work-not-the-clock.md) So a replay stops a script where the flight did.
- [Why does a profile's script get no clock or random numbers?](../../notes/decisions/why-does-a-profiles-script-get-no-clock-or-random-numbers.md) The same reason, for everything else a replay couldn't repeat.
- [What can a script in QuickJS-ng do that a replay can't repeat?](../../notes/findings/what-can-a-script-in-quickjs-ng-do-that-a-replay-cant-repeat.md) What we found in the engine's own code.

What happens to an entry whose script hits a limit is sync's: [why does a write function at its limit stop its entry?](../../notes/decisions/why-does-a-write-function-at-its-limit-stop-its-entry.md)
