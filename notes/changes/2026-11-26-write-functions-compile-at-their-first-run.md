---
title: Write functions compile at their first run
about: [sync/state-sync, sync/engine/writes]
for: [pilots]
date: 2026-11-26
commits: [c575691e]
code: [src/engines/sync-engine/src/script.rs, src/features/state-sync/core/src/lib.rs]
---

Loading an aircraft's profile, the file that says how to read and write its controls, now holds up the rest of Dual Input on that PC for about a third less time. Part of that time went to the profile's write functions, short pieces of JavaScript that set the controls one plain write can't. Dual Input compiled all of them at the load, and now compiles each one the first time it runs.

The core, Dual Input's program on each PC, handles one thing at a time, and each should take at most 1ms. [Loading the Baron 58P's profile](../findings/how-long-does-loading-a-profile-take.md) took about 1.5ms. Three things changed:

- **Compiling waits for the first run.** The 58P's 18 write functions took 0.35ms of the load. Each first run now takes about 0.02ms longer instead.
- **The JavaScript runtime starts ahead of time.** Starting it took 0.2ms of the load. The core now starts one for the next profile when it starts up itself, and again whenever a profile unloads.
- **The profile isn't copied.** State sync, the part that keeps the controls the same in every cockpit, reads the copy that's already loaded.

The same load then took 0.95ms, and nothing the core handled took over 1ms. Both times are from our development PC, with a simulated sim.

**Watch for:** an entry, a profile's description of one control, that stops at its first write, minutes into a flight. Its write function may not compile, which used to show at the load. Our builder refuses such a function, so only a profile built some other way can hold one.
