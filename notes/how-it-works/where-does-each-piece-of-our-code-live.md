---
title: Where does each piece of our code live?
about: [architecture/code-layout]
date: 2026-12-16
code: [Cargo.toml, package.json, tools/map-check.ts, tools/lib/pages.ts, src/apps/core/src/main.rs, src/sim-package/routines/src/lib.rs, src/sim-package/pages/parts.ts, src/engines/profile-engine/src/features.rs]
---

In `src/`, in a folder for its kind: `engines/`, `platform/`, and `features/` hold nearly all of the logic, and `apps/` and `sim-package/` put it together into the programs we ship. What builds, checks, and tests the code is in `tools/`.

A crate is one package of Rust code. The core is the Dual Input program that runs a session on each pilot's PC, and the module is our compiled code that runs inside the sim.

## Where does a new file go?

| You're adding | It goes in |
| --- | --- |
| Something a pilot gets, which Dual Input would still work without | A new folder in `src/features/` ([how to add one](how-does-a-feature-plug-into-dual-input.md)) |
| More of a feature that's there | That feature's folder, in [the subfolder for where it runs](#features) |
| A service that several features need | `src/platform/` |
| A library that needs nothing of the running app, such as a file reader or a calculation | `src/engines/` |
| A message between two of our programs or PCs | `src/engines/messages`, in the module of the feature or service it belongs to |
| A block or field in the profile format that one feature reads | `src/engines/profile-engine/src/features/` |
| A component that more than one of our screens draws | `src/packages/` |
| A program that runs on someone's PC | `src/apps/` |
| A file the sim loads that belongs to no one feature | `src/sim-package/` |
| A server of ours | A folder of its own in `src/`, beside `backend/` |
| Something that builds, checks, tests, or measures the rest | `tools/` |
| A test | Beside the code it tests. One that needs whole programs running goes in `tools/bench/scenarios/` |
| A try-out whose result we want to keep | `experiments/` |
| A profile for an aircraft | [Another repository](#the-profiles-are-in-a-repository-of-their-own) |

Between an engine and the platform, ask whether it could run in one of our tools with no core. If it could, it's an engine. [What may each part of our code use?](what-may-each-part-of-our-code-use.md) has the rules each place brings with it.

## Engines

Libraries that know nothing of the program around them. All are Rust crates but `page-client`.

| In `src/engines/` | What it's for |
| --- | --- |
| `messages` | Every message our programs and PCs send each other. Its TypeScript types are generated into `ts/` |
| `simconnect-types` | The types and constants of SimConnect, the sim's interface for programs, generated from the sim's development kit |
| `sim-client` | Turns what we want from the sim into SimConnect's calls, and reads its answers |
| `sim-edge` | The one thread that makes those calls |
| `sim-awareness` | Works out whether the sim is at its menu, loading, or flying, and in which aircraft |
| `stand-in-sim` | Plays the sim's part when we test without it |
| `transport` | The connections between the pilots' PCs, on the library iroh |
| `sync-engine` | What to watch and write for each control a profile syncs, which of two changes wins, and what a late joiner is caught up on |
| `sandbox` | Runs a profile's scripts under limits on time and memory |
| `profile-engine` | The profile format: reading it, checking it, and the bundle a profile is published as |
| `profile-build` | Turns a profile's files into a bundle, and type-checks its scripts |
| `profile-language` | What an editor needs for a profile: completion, hovers, formatting. Only our tools use it |
| `recording-format` | How a recording of a run is laid out in its file |
| `object-mirror` | Which moments of a moving object to send another PC, and where to draw its copy between them |
| `aircraft-model` | An aircraft's own 3D model, posed as its switches stand, to find what a pilot clicked |
| `msfs-gltf` | Reads the sim's 3D model files |
| `msfs-rpn` | Runs calculator code, the small language aircraft are scripted in |
| `ray-cast` | Finds where a line meets a 3D model |
| `page-client` (TypeScript) | How a page of ours in the sim finds the core and stays connected |

## The platform

In the core, each is a Rust crate:

| In `src/platform/` | What it's for |
| --- | --- |
| `kernel` | What every other unit runs on: the list of units, timers, slow work, and who hears of what |
| `clients` | The programs and pages that connect to the core, the pilot's settings, and notifications |
| `sim-service` | What features call to reach the sim and our module in it |
| `network` | The links to the crew's PCs, and what goes over them |
| `core-helper-service` | Starts the core helper, our program for keys, the mouse, and sound, and tells it what to do |
| `recording` | Recordings of each run, and bug reports |
| `session` | Who's in the session, who flies, joining and leaving, and preflight |
| `profile-loader` | Gets the profile for the loaded aircraft |
| `cockpit-stream` | Sends cockpit changes to the crew in order, and catches up a pilot who joins late |
| `sim-variables` | Reads and sets the sim by the names a profile uses. Its `panel/` folder holds two scripts that run in the cockpit's panels, `h-events` and `instrument-reads` |
| `tape` | Records and plays back a cockpit for people who write profiles |

Outside the core, each is what features plug into in one place:

| In `src/platform/` | What it's for |
| --- | --- |
| `routine-host` | Runs features' work in our module, once a frame |
| `panel-bridge` | Loads features' scripts into the cockpit's panels, and links them to the core |
| `efb-shell` | The [EFB app](../../parts/efb-app.md) around features' tabs, on the cockpit's tablet |
| `banner` | The [banner](../../parts/efb-app/banner.md), which shows notifications over the sim |
| `desktop-shell` | The window of the [tray app](../../parts/tray-app.md) |

The first is Rust and the rest are TypeScript. The three with pages also have a `dev/` folder, which shows the page in a browser with made-up data.

## Features

One folder holds everything of a feature, whichever program each piece runs in:

| Subfolder | Holds | Runs in |
| --- | --- | --- |
| `core/` | A crate named for the feature | The core |
| `routines/` | A crate named `<feature>-routines` | Our module |
| `panel/` | TypeScript, where each `.ts` file directly in the folder is a script of its own | The cockpit's panels |
| `efb/` | React | The EFB app |
| `desktop/` | React | The tray app's window. No feature has one today |
| `figure/` | An object for the sim to draw, and the code that generates it. Only `avatars` has one | The sim |

| In `src/features/` | What a pilot gets | Subfolders |
| --- | --- | --- |
| `state-sync` | A switch, knob, or lever one pilot moves also moves in the others' cockpits | `core`, `efb` |
| `pointer-sync` | Presses on a cockpit display cross too | `core`, `panel` |
| `flight-model` | Everyone's aircraft moves as the pilot flying's does | `core`, `routines` |
| `take-control` | A key or a button to take over the flying | `core`, `efb` |
| `rate-and-pause` | Everyone's sim pauses and speeds up together | `core`, `efb` |
| `go-to` | Join, which loads the crew's aircraft where they are | `core`, `efb` |
| `avatars` | The other pilots' figures in the cockpit | `core`, `routines`, `efb`, `figure`, and `outfit`, the invisible clothing that hides the sim's own avatar |
| `traffic` | One pilot's AI traffic in everyone's sim | `core`, `routines`, `efb` |
| `atc-audio` | One pilot's ATC in everyone's headset | `core`, `efb` |
| `authoring` | For people who write profiles: live values from the sim, and trying one control, in VS Code | `core`, `panel` |

A feature's messages and its part of the profile format aren't in its folder. They're modules in `src/engines/messages` and `src/engines/profile-engine`, so each format is defined in one place.

## Programs, and what the sim loads

| In `src/apps/` | What it is |
| --- | --- |
| `core` | `dualinput-core.exe`. Its `main.rs` lists every unit, and the rest is what waits on the sim, the network, and the disk |
| `core-helper` | `dualinput-core-helper.exe`, for keys, the mouse, and sound |
| `desktop` | `dualinput-desktop.exe`, the tray app |
| `mcp-launcher`, `mcp-server` | The two programs that let an AI tool help [write a profile](../../parts/profile-extension/mcp-server.md) |
| `profile-extension` | Our VS Code extension for writing profiles, in TypeScript |

| In `src/sim-package/` | What it is |
| --- | --- |
| `wasm-module` | The module as the sim loads it |
| `routines` | The one list of every routine in the module. It's a crate apart so that tests can run the routines without the sim |
| `pages` | The entry of each page and script of ours in the sim, and `parts.ts`, the list of features' parts in the EFB app |
| `panel` | The banner's panel definition, in the sim's own format |
| `stock` | The sim's own files that we ship changed copies of |

[What does Dual Input run, and when?](what-does-dual-input-run-and-when.md) says what each does while it runs.

## Everything else in `src/`

| Folder | What it is |
| --- | --- |
| `packages/` | What our screens share: `ui`, [the kit](../../parts/efb-app/kit.md) of components; `crew`, a pilot's head and the Ready button; and `signature`, the handwriting people sign a profile's notes in |
| `backend/` | The [server](../../parts/architecture/network/backend.md) that turns an invite code into a crew |
| `bot/` | The [Discord bot](../../parts/profiles/submission-bot.md) that takes changes to profiles |
| `relays/` | The list of our [relays](../../parts/architecture/network/relay.md), and what sets one up. The relay's program isn't ours |
| `docs-site/` | The site that shows the pages in `docs/` |

## Tools

Most of `tools/` is one TypeScript file for each command, run as `node tools/<name>.ts`, and the comment at its top says what it does. These are the ones to know:

| In `tools/` | What it's for |
| --- | --- |
| `setup.ts` | Installs two things a build needs besides the compilers: cargo-msfs, which builds our module, and the sim's development kit |
| `build.ts` | Builds everything we ship to pilots and profile authors |
| `check.ts` | Every check to run before a push, `map-check.ts` among them |
| `bench.ts` | Runs whole programs with no sim. Its scenarios are in `bench/` |
| `dev.ts` | Shows one of our pages as you edit it |
| `memory.ts` | Looks things up in these notes |
| `sim/` | Scripts to run beside the real sim |
| `lib/` | What the commands share |
| `test-profiles/` | Copies of a few profiles, for tests. Change one only when a test needs it |

A few are Rust crates: `msfs-sdk` installs the sim's development kit, `figure-viewer` shows the pilots' figure outside the sim, `profile-author` measures an aircraft's seats and where its controls are, in the sim, and `bench/` and `sim/` have some that tests run, such as a stand-in core helper. `profile-builder` ships, inside the VS Code extension. It stays here since nothing keeps a tool from shipping (user, 2026-11-22).

[Building](../../parts/architecture/building.md), [testing](../../parts/architecture/testing.md), and [releases](../../parts/architecture/releases.md) cover the rest.

## Adding a crate or a folder

1. **Make the folder.** The root `Cargo.toml` takes in every folder in `src/engines/`, `src/platform/`, `src/apps/`, and `src/sim-package/`, and each feature's `core/` and `routines/`, so a crate there needs no line in it. Two cases do:
   - A TypeScript folder in one of those first four goes in its `exclude` list, or Cargo stops, since it finds no `Cargo.toml` in the folder.
   - A crate in `tools/` goes in both `members` and `default-members` by name.
2. **Give the crate a name no other has.** Cargo refuses two the same. A program in `src/apps/` is named `dualinput-` and then its folder, since Cargo names the `.exe` after the crate. That's why the service is `core-helper-service` and the program `dualinput-core-helper`.
3. **Put a new engine or platform unit in the map check.** Add its name to a line of the lists at the top of `tools/map-check.ts`, and to the table above. Until then the check fails with `unmapped`. A new feature needs nothing there.
4. **Turn on the loop's lints.** Every crate in `src/engines/`, `src/platform/`, and `src/features/` has `[lints]` with `workspace = true` in its `Cargo.toml`, but for the three engines that [the loop's rules](what-may-each-part-of-our-code-use.md#code-on-the-cores-loop) leave out. Nothing checks that it's there.
5. **For a platform crate in the core, add its `register`** to the list in `src/apps/core/src/main.rs`, after the units it uses, and the crate to `src/apps/core/Cargo.toml`.

To delete one, delete the folder and those same lines. Cargo names any crate that still depends on it.

## Deleting a feature

Delete its folder, and then what names it elsewhere:

- its `register` line in `src/apps/core/src/main.rs`, and its dependency in the `Cargo.toml` there;
- its module in `src/engines/messages/src/`, and its types in `ts/`;
- its module in `src/engines/profile-engine/src/features/`, if it has one, with the lines the comment in `features.rs` lists. A block that a released level of the profile format holds has to stay, since a level only ever grows;
- its routines in `src/sim-package/routines/src/lib.rs`, and the dependency beside it;
- its line in `src/sim-package/pages/parts.ts`;
- its scenario on the bench, and any test that names it.

Its panel scripts need no line, since the build takes every `.ts` file directly in a `panel/` folder. Three features take more:

- `avatars`: `tools/figure.ts`, `tools/figure-viewer`, `tools/profile-author`, and the build of our package all name its figure.
- `state-sync`: `src/sim-package/pages/banner.tsx` and the language server in `tools/profile-builder` read its messages.
- `authoring`: the same language server asks it for live values, through its messages.

## The profiles are in a repository of their own

The live profiles are in [dual-input/profiles](https://github.com/dual-input/profiles), in `aircraft/`, with the pieces several share in `modules/`. That repository checks and publishes them itself, so a change to a profile never touches this one. [Why they're apart](../decisions/why-do-the-profiles-have-a-repository-of-their-own.md) is a note of its own. These notes have a repository too, [dual-input/memory](https://github.com/dual-input/memory).

## History

- 2026-12-06: The live profiles were in this repository, in `profiles/`.
- 2026-10-23: The folders now in `src/` were at the repository's root, among the docs and the experiments.
