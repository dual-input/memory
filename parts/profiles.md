---
name: Profiles
also: [profile format, module, profile engine, entry, state entry, event entry, profile author, bundle, dual-input/profiles, test profiles]
date: 2026-12-18
code: [src/engines/profile-engine, tools/test-profiles]
---

A profile is the file that tells Dual Input what to sync in one aircraft: which switches, knobs, and screens to keep the same in every pilot's cockpit, and how to read and set each one. It's YAML, with a little JavaScript wherever it names or writes something in the sim, and the people who write profiles are profile authors.

A module is a file of the same kind for an instrument or a system that many aircraft share, such as the G1000 or the fuel tanks. A profile imports it, so its entries are written once. A module names what it syncs with `maker` and `name`, as a profile names its aircraft, but covers no aircraft of its own.

## Where they live

The live profiles and modules are in a repository of their own, [dual-input/profiles](https://github.com/dual-input/profiles), with `aircraft/` and `modules/` at its root. Authors get them and [send their changes](profiles/submitting.md) through the [profile extension](profile-extension.md). Dual Input's own tests read copies of some of them in `tools/test-profiles/`.

## What's in a profile

| Block | What it holds | What reads it |
| --- | --- | --- |
| `maker`, `name` | Who makes the aircraft, and which one it is | The [EFB app](efb-app.md)'s list of supported aircraft, and a module's post on Dual Input's Discord server |
| `status` | How well a crew can fly with it | The EFB app's list of supported aircraft |
| `notes` | What pilots should know before they fly together | The EFB app's home page, before a session |
| `aircraft` | The variants, versions of the aircraft the profile covers, and a pace for the whole aircraft | The core, to find the profile for the aircraft that loaded, and the [sync engine](sync/engine.md), for the pace of its steps |
| `import` | The modules it uses | The builder, which merges them in |
| `displays` | The screens whose presses play in every cockpit | [Pointer sync](pointer-sync.md) |
| `checklist` | What every pilot should do before they start flying | [State sync](sync/state-sync.md), which puts it on the Preflight Checklist |
| `state` | An entry for each control that syncs | State sync and the sync engine |
| `seats` | Where each pilot's figure sits | The [figures](figures.md) |

A profile needs `maker`, `name`, `status`, and `aircraft`. A module holds no `status`, `notes`, `aircraft`, or `seats`. [What's in a profile](https://docs.dualinput.app/profile-authors/whats-in-a-profile) is the docs' page on each block.

## The entries

Most of a profile is its entries. [What does a profile entry tell the sync engine?](../notes/how-it-works/what-does-a-profile-entry-tell-the-sync-engine.md) is the place to start. Then:

- [What can a profile name?](../notes/how-it-works/what-can-a-profile-name.md)
- [What does each form of write send?](../notes/how-it-works/what-does-each-form-of-write-send.md)
- [How does a write function run?](../notes/how-it-works/how-does-a-write-function-run.md)
- [How does an event entry sync?](../notes/how-it-works/how-does-an-event-entry-sync.md)
- [How does a shadow value work?](../notes/how-it-works/how-does-a-shadow-value-work.md)
- [How does a tolerance work?](../notes/how-it-works/how-does-a-tolerance-work.md)
- [How does ignore work?](../notes/how-it-works/how-does-ignore-work.md)
- [How does Dual Input read a gauge's own JavaScript?](../notes/how-it-works/how-does-dual-input-read-a-gauges-own-javascript.md) What's behind `instrument()`.

## Inside Profiles

- [Variants](profiles/variants.md): one profile for every version of an aircraft.
- [Modules](profiles/modules.md): the files profiles import.
- [Bundles](profiles/bundles.md): a profile built into the one file pilots load, and the builder that makes it.
- [Publishing](profiles/publishing.md): how a profile reaches every pilot, from the profiles' site.
- [Submitting](profiles/submitting.md): how an author gets the profiles, and how a change is sent, approved, and credited.
- [Submission bot](profiles/submission-bot.md): our Discord bot, which takes each change from VS Code to Discord and GitHub.
- [Profile loader](profiles/loader.md): how a pilot's PC gets a profile, picks the session's, and loads it, an author's test builds included.
- [Sandbox](profiles/sandbox.md): where a profile's scripts run, and what they're held to.

## Why the format is the way it is

- [Why is a profile YAML with JavaScript in it?](../notes/decisions/why-is-a-profile-yaml-with-javascript-in-it.md) YAML for people who don't code, and a real language for the rest.
- [Why do names only name?](../notes/decisions/why-do-names-only-name.md) So the sync engine sees every write.
- [Why does A() always take a unit?](../notes/decisions/why-does-a-always-take-a-unit.md) The unit sets the scale.
- [Why can an instrument() read take a fallback?](../notes/decisions/why-can-an-instrument-read-take-a-fallback.md) So a gauge's empty field still gives a reading.
- [Why does v1 build no plugins?](../notes/decisions/why-does-v1-build-no-plugins.md) Profiles can read what the one planned was for.
- [Why must every entry say how it writes?](../notes/decisions/why-must-every-entry-say-how-it-writes.md) A forgotten line stops the load.
- [Why do state and event entries share one block?](../notes/decisions/why-do-state-and-event-entries-share-one-block.md) A panel's switches and buttons stay together.

## The profile engine

The profile engine, in `src/engines/profile-engine`, holds the format: its blocks and fields, the checker, the format's levels, and how a bundle's bytes are laid out. A [bundle](profiles/bundles.md) is the one file the core loads, a profile with its modules merged in. Three programs share the engine, so a profile that checks in one checks the same in the others:

- **The core**, Dual Input's main program, which reads and checks each bundle before it loads it.
- **The builder**, in `tools/profile-builder`, which checks each profile, type-checks its scripts with TypeScript, and builds its bundle, for authors and for the profiles' CI.
- **The profile extension's [language server](profile-extension/language-server.md)**, the same builder program run as `dualinput-profile-builder serve`, which completes, checks, and formats a profile as it's typed.

The engine reads no file and runs no TypeScript, so the core links it alone, and TypeScript never ships to pilots. It reads YAML with saphyr: [why does the profile engine read a profile's YAML with saphyr?](../notes/decisions/why-does-the-profile-engine-parse-yaml-with-saphyr.md)

## For authors

The docs teach how to write a profile, in [the profile authors' guide](https://docs.dualinput.app/profile-authors), and [Reading and writing](https://docs.dualinput.app/profile-authors/reading-and-writing) covers entries. These notes say why it works that way and what happens underneath, and [the docs](docs.md) part is about the site itself.
