---
name: Architecture
also: [how Dual Input is built, components, design]
date: 2026-12-18
---

Dual Input's architecture is how it's built: the programs it runs, where each one runs, and how they reach each other. A pilot sees one app, but on each pilot's PC several programs of ours work together, some of our code runs inside the sim, and a few servers of ours connect the crew.

At the center is the core, a program on each pilot's PC that runs out of sight and does a session's work. The apps a pilot uses show what the core holds and send it commands, and our code inside the sim carries out what the core tells it.

[What does Dual Input run, and when?](../notes/how-it-works/what-does-dual-input-run-and-when.md) shows all of it on one page.

## Its parts

- [The core](architecture/core.md) runs on each pilot's PC and does a session's work, with the [clients](architecture/core/clients.md) that connect to it and [the core helper](architecture/core/helper.md) it starts for the pilot's input and sound.
- [Dual Input in the sim](architecture/in-the-sim.md) is our code that runs inside the sim: a module that works in every frame, the pages pilots see, and a script in every cockpit panel.
- [The network](architecture/network.md) connects the crew's PCs, and the servers it runs help them find each other.
- [Messages](architecture/messages.md) are what all of these send each other, each defined in one place.
- [Recording](architecture/recording.md) keeps every input a core takes in, so we can replay a pilot's run and find a bug.

## Working on it

- [Code layout](architecture/code-layout.md) says where each piece of the code lives, what it may use, and how to add a feature.
- [Building](architecture/building.md) turns the code into programs, from a new PC on.
- [Testing](architecture/testing.md) tries a change, nearly always without the sim.
- [Releases](architecture/releases.md) get a new version to pilots.
