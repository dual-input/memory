---
name: Architecture
also: [how Dual Input is built, components, design]
date: 2026-12-18
---

Dual Input's architecture is how it's built: the programs it runs, where each one runs, and how they reach each other. A pilot sees one app, but on each pilot's PC several programs of ours work together, some of our code runs inside the sim, and a few servers of ours connect the crew.

At the center is the core, a program on each pilot's PC that runs out of sight and does a session's work. The apps a pilot uses show what the core holds and send it commands, and our code inside the sim carries out what the core tells it.

## Its parts

- [The network](architecture/network.md) connects the crew's PCs, and the servers it runs help them find each other.

The rest of how Dual Input is built is still in its old record, in `record/areas/architecture/`, until [it moves here](../notes/projects/move-the-old-record.md).
