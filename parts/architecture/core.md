---
name: Core
also: [dualinput-core.exe, the loop, the edge, kernel, queue, input, unit, handler, moment, output, sink, timer, job, data folder, panic, quit, log.txt, loop stats]
date: 2026-12-18
code: [src/apps/core/, src/platform/kernel/]
---

The core is the program of Dual Input that runs out of sight on each pilot's PC while the sim does. It holds the session, talks to the sim and to the crew's PCs, and serves every app the pilot sees, so nearly all of Dual Input's work happens in it.

It does that work on one thread, the loop, which takes one input at a time from one queue: a message from the sim, another PC, or an app, a timer firing, or a file it asked to read. The code that handles an input never waits, reads no clock, and does no I/O, so a [recording](recording.md) of its inputs replays the run exactly. The rest of the core, its edge, does the waiting: it pushes what it hears into the queue, and carries out what the loop puts out.

## Its parts

- [Clients](core/clients.md): the programs on the pilot's PC that connect to the core, the EFB app and every cockpit panel among them, and the one protocol they speak.
- [The core helper](core/helper.md): a program the core starts for the pilot's keys, buttons, and mouse, and for sound.

The core's link to the crew is [the network](network.md), and what it records is [recording](recording.md). [How does sim-variables share watches and actions?](../../notes/how-it-works/how-does-sim-variables-share-watches-and-actions.md) says how its features read and set the sim's variables. The rest of how it reaches the sim is still in its old record, `record/areas/core/03-sim-seam-and-wasm-module.md`, until [it moves here](../../notes/projects/move-the-old-record.md).

## Start here

- [Why does the core run everything on one loop?](../../notes/decisions/why-does-the-core-run-everything-on-one-loop.md)
- [How does an input reach the core's loop?](../../notes/how-it-works/how-does-an-input-reach-the-cores-loop.md)
- [What does the kernel give a unit's handler?](../../notes/how-it-works/what-does-the-kernel-give-a-units-handler.md)
- [How does the core start and exit?](../../notes/how-it-works/how-does-the-core-start-and-exit.md)
