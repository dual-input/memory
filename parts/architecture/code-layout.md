---
name: Code layout
also: [code map, repository layout, folder structure, tier, unit, platform, engine, feature, map check, map-check, crate, package, src, tools, where a file goes, dependencies, layering, Rust, TypeScript]
date: 2026-12-24
code: [Cargo.toml, tools/map-check.ts, src/apps/core/src/main.rs]
replaces: [record/areas/architecture/02-code-map.md, record/decisions/018-rust-and-typescript.md]
---

The code layout is how Dual Input's code is sorted into folders, and which part of it may use which. Most of it is a platform, engines, and features: the services everything shares, the libraries that work on their own, and the things a pilot gets, each in a folder that can be deleted without breaking the rest.

Nearly all of it is in one repository, [dual-input/dualinput](https://github.com/dual-input/dualinput), with the code in `src/` and what builds and checks it in `tools/`. Nearly all the programs are Rust, and the screens and scripts are TypeScript.

## The words the code uses

| Word | What it means |
| --- | --- |
| Engine | A library that does one job and knows nothing of the program around it, such as reading the sim's 3D models. In `src/engines/` |
| Platform | The services that features are built on, such as the session or the connection to the sim. In `src/platform/` |
| Feature | One thing a pilot gets, such as hearing another pilot's ATC. In `src/features/` |
| Tier | Any of those three. Code may use only the tiers below its own: features use the platform and engines, and the platform uses engines |
| Unit | One folder in a tier, such as `src/platform/session`. Inside the core, it also means the state that folder's code keeps, and the code that changes it |
| The map check | `tools/map-check.ts`, the program that fails a change when code uses something it may not. It's named for the "code map", the page of our old record that drew the tiers |

The core is the Dual Input program that runs a session on each pilot's PC. The programs themselves, in `src/apps/`, are thin: they put the tiers together.

## Start here

- **To find something, or to know where a new file goes:** [Where does each piece of our code live?](../../notes/how-it-works/where-does-each-piece-of-our-code-live.md)
- **To add a feature:** [How does a feature plug into Dual Input?](../../notes/how-it-works/how-does-a-feature-plug-into-dual-input.md)
- **When the map check fails, or before adding a dependency:** [What may each part of our code use?](../../notes/how-it-works/what-may-each-part-of-our-code-use.md)
- **To see what all of it becomes once it runs:** [What does Dual Input run, and when?](../../notes/how-it-works/what-does-dual-input-run-and-when.md)

## Why it's this way

- [Why is our code a platform, engines, and features?](../../notes/decisions/why-is-our-code-a-platform-engines-and-features.md)
- [Why does a feature reach another only through the platform?](../../notes/decisions/why-does-a-feature-reach-another-only-through-the-platform.md)
- [Why is Dual Input written in Rust and TypeScript?](../../notes/decisions/why-is-dual-input-written-in-rust-and-typescript.md)
- [Why is the kit a package in this repository?](../../notes/decisions/why-is-the-kit-a-package-in-this-repository.md) The kit is the set of components our screens draw with.
- [Why do the profiles have a repository of their own?](../../notes/decisions/why-do-the-profiles-have-a-repository-of-their-own.md) A profile says what to sync in one aircraft.

## Beside it

- [Messages](messages.md) are what our programs send each other. One engine defines them all.
- [Building](building.md) turns the code into programs, [testing](testing.md) tries them without the sim, and [releases](releases.md) get them to pilots.
- [What names does Dual Input share with the sim?](../../notes/how-it-works/what-names-does-dual-input-share-with-the-sim.md) has the rule for anything of ours that other add-ons can see.
- [The core](core.md) and [Dual Input in the sim](in-the-sim.md) say how the code works once it runs.
