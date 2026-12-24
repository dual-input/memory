---
title: Why is our code a platform, engines, and features?
about: [architecture/code-layout]
date: 2026-12-06
rests_on: []
code: [tools/map-check.ts, src/engines, src/platform, src/features]
---

So that any one part can be worked on, tested, or taken out without breaking the others. A feature is one thing a pilot gets, such as shared ATC. The platform is the services all features share, such as the session. An engine is a library that knows nothing of the program around it, such as the one that reads the sim's 3D models.

We decided on the split on 2026-10-14, before any of the code was written, and on what goes in each on 2026-10-15. [Where each piece lives](../how-it-works/where-does-each-piece-of-our-code-live.md) and [what each may use](../how-it-works/what-may-each-part-of-our-code-use.md) are notes of their own.

## What "clean" means here

The user wanted each part to be clean, "almost like you could take it out of the project" (2026-10-14). A definition of clean in words would have been read differently by each person and AI agent who works on the code, and enforced where it doesn't fit. So three tests take its place:

1. **Deleting a feature leaves the rest whole.** With its folder gone, and [the few lines elsewhere that name it](../how-it-works/where-does-each-piece-of-our-code-live.md#deleting-a-feature), everything else still builds and passes its tests.
2. **An engine runs outside the core,** Dual Input's main program on each pilot's PC.
3. **A program checks who uses what,** on every change. That's the map check, `tools/map-check.ts`.

Only the third is a check that runs. Our tools pass the second each time they use an engine with no core, as the one that builds profiles does. Nothing tries the first, so it's for whoever adds or reviews a feature to keep in mind.

## Why engines

Because a copy kept by hand goes wrong. An earlier tool of ours, fsc-editor, copied eight functions of FS Copilot, the shared-cockpit app we worked on before Dual Input, from C# into TypeScript. The first version had three bugs, all found by reading it again rather than by any check. It also described one format twice, in TypeScript and in C++, with a single test to notice when the two differed.

An engine gives everyone the same code. The profile engine, which checks the files that say what to sync in an aircraft, is the clearest case. A pilot's core, the program that publishes profiles, and our VS Code extension all use it, so a profile that passes in one passes in all three.

## Why features are kept apart

In FS Copilot, each feature was handed the others it needed as the program started, so none could be taken out alone. Ours never call each other. [They hear of each other through the platform](why-does-a-feature-reach-another-only-through-the-platform.md).

## Why one folder for each feature

A feature runs in several places at once: in the core, inside the sim, and on a screen. Sorted by program, its pieces would be spread over the repository. In one folder, they can be read together and deleted together.

Two pieces stay outside it, its messages and its part of the profile format. Each is a module in the one engine that defines them all, because every program has to agree on them.

## Why the platform is many crates

The platform in the core could have been one crate, a package of Rust code. It's eleven instead, a small kernel and one for each service (user, 2026-10-15):

- **The map check can hold its own order.** It sees what one crate uses of another, and not what happens inside one.
- **Each could be designed whole,** as one service with its own state.
- **A change rebuilds less:** only that crate and those that use it.
- **The kernel names no service.** Each registers with it the way a feature does, so adding one doesn't change the kernel.

Part of the platform runs outside the core, as the frame that features' pieces plug into: in our module inside the sim, in the cockpit's panels, and around each app's screens. If a feature's screen used the app itself, the app would need the feature and the feature the app. With the frame in the platform, the app uses both, and nothing uses the app.

## Why one repository

Nearly everything we write for Dual Input is in one, from the core to the servers, so a change that crosses programs is one change, reviewed and tested as one. The code moved into `src/` on 2026-10-23, so that the repository's root shows at a glance what's code and what's docs, tools, or experiments (user).

The aircraft profiles are the main exception. They moved to [a repository of their own](why-do-the-profiles-have-a-repository-of-their-own.md) on 2026-12-06, because a bot merges changes to them, and it shouldn't be able to change the code every pilot installs. Three small tools that stand on their own have repositories too: [the check of our code for the sim's browser](../how-it-works/what-does-the-coherent-gt-check-catch.md), [our Tailwind preset](why-does-the-kit-use-tailwind-3-through-a-preset-of-our-own.md) for that browser, and [the bot that watches our servers](why-do-we-check-our-servers-with-a-bot-of-our-own.md).

## What else was weighed

- **Calling the platform "the host".** But a host is already the pilot who starts a session, and there's a traffic host and an ATC host too. Someone new to the code also reads `src/platform/` as what features are built on.
- **Making bug reports a feature.** They'll need a part in our server one day, and no feature has one. So they stay with recordings, in the platform.
- **cargo-deny in place of our own check.** [It would have needed a list for every crate](../how-it-works/what-may-each-part-of-our-code-use.md#why-a-script-of-our-own).

## What it costs

- **More places to look.** One feature can touch five programs, and what it needs may be in an engine, the platform, or its own folder.
- **Some detours.** Where two features have something to say to each other, a platform crate has to carry it.
- **Names have to differ.** Cargo, Rust's build tool, refuses two crates with one name in a build. So the service that runs our helper program is `core-helper-service`, the program is `dualinput-core-helper`, and a feature's code for the sim is named `<feature>-routines` (measured 2026-10-15, `experiments/areas/architecture/results/map-checks-2026-10-15.txt`).

## History

- 2026-12-06: The one repository held the aircraft profiles too.
- 2026-10-23: The tiers were folders at the repository's root.
