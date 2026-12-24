---
name: Architecture
also: [how Dual Input is built, components, design]
date: 2026-12-18
---

Dual Input's architecture is how it's built: the programs it runs, where each one runs, and how they reach each other. A pilot sees one app, but on each pilot's PC several programs of ours work together, some of our code runs inside the sim, and a few servers of ours connect the crew.

At the center is the core, a program on each pilot's PC that runs out of sight and does a session's work. The apps a pilot uses show what the core holds and send it commands, and our code inside the sim carries out what the core tells it.

## Its parts

- [The core](architecture/core.md) runs on each pilot's PC and does a session's work, with the [clients](architecture/core/clients.md) that connect to it and [the core helper](architecture/core/helper.md) it starts for the pilot's input and sound.
- [Dual Input in the sim](architecture/in-the-sim.md) is our code that runs inside the sim: a module that works in every frame, the pages pilots see, and a script in every cockpit panel.
- [The network](architecture/network.md) connects the crew's PCs, and the servers it runs help them find each other.
- [Recording](architecture/recording.md) keeps every input a core takes in, so we can replay a pilot's run and find a bug.

The rest of how Dual Input is built is still in its old record, in `record/areas/architecture/`, until [it moves here](../notes/projects/move-the-old-record.md).
