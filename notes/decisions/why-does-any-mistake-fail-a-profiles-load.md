---
title: Why does any mistake fail a profile's load?
about: [profiles]
date: 2026-12-18
rests_on: []
code: [src/engines/profile-engine/src/check.rs]
---

Because a mistake that loads anyway does its harm in a flight, where nobody can tell what went wrong. A profile is the file that tells Dual Input what to sync in one aircraft. If it says something the format can't read for sure, we refuse it while its author is still at the keyboard, rather than let the sim run a guess.

For the same reason, the core, the builder, CI, and the editor run one checker, the profile engine. An author sees in VS Code the same errors CI would give, and a bundle CI publishes is one that a core of its level loads. [What fails a profile's load](../how-it-works/what-fails-a-profiles-load.md) lists the errors and the warnings.

We decided this on 2026-10-11 and 2026-10-12, with the format itself, YAML with JavaScript wherever a value names or writes something.

## What a lenient format cost

Before Dual Input, we worked with FS Copilot's profiles, a format for the same job in which a community had written 26,533 entries. Its mistakes went unseen, or took the whole profile with them:

- **A repeated name.** FS Copilot runs a name that two entries read as two subscriptions, and 197 of its entries were exact copies, which pressed a button twice. Here, two entries that read one name fail with `watch-twice`. One entry whose function writes several things covers the cases where that was meant.
- **An unknown key.** One key FS Copilot didn't know emptied the whole profile. Our fork of it added a `pointer:` key, which would have broken every profile on older releases. Here, an unknown block or field fails with an error that lists the ones the format has. From Dual Input 1.0, a level of the format lets a newer release add a field without an older core ever being handed a bundle that has it. Until then every release is at level 1, so an older core can be handed one, and refuses it ([when can a live profile use what a new release adds?](../how-it-works/when-can-a-live-profile-use-what-a-new-release-adds.md)).
- **A setter's kind.** FS Copilot guessed whether a setter was calculator code, JavaScript, or something else from its characters, and fell back silently when the guess failed. Here, each form of `write` reads as itself, each field says which kinds of name it takes, and the wrong kind fails with `name-kind`.
- **Invalid YAML.** Some of FS Copilot's CRJ profiles are invalid YAML, since they repeat a key in one map. Here, that fails with `yaml`.
- **A missing include.** FS Copilot skips a missing module with an information-level line in its log, and never checks for imports that loop. 2 of its 125 includes named files that don't exist, such as `modules/paload.yaml`. Here, a missing module fails with `module-missing`, naming the nearest one, and a loop fails with `import-cycle`.

The figures were counted by fsc-editor, our editor for FS Copilot's profiles, in 2026-08.

## Required fields

Two fields that could have been optional are required for the same reason:

- **`write`.** If a missing `write` meant "only read this control", a forgotten one would turn an entry read-only without a word. So `write` is required, and `write: none` says it.
- **`wrap`.** A stepping write's `wrap` says whether the control goes from its top straight back to its bottom, like a heading. A forgotten one would make a heading bug cross north the long way, 359 steps. Its error asks which kind of control it is.

## Where we chose a warning

A warning is for something that works as written, or that the checker can't be sure of:

- **A unit that's one or two letters off one the SDK lists**, as `Feeet`. The SDK's own pages use units that its list of units leaves out, such as `Feet per second`, so an unknown unit might be right, and failing it would refuse working profiles. An empty unit is a missing one: `L()` then reads in `Number`, and `A()`, which takes a unit every time, fails.
- **Markup in `notes` that pilots would see as typed**, such as a heading or a link. It's text for people, and nothing in sync depends on it. A list under `notes:` written as YAML still fails, since it isn't text at all.
- **An `ignore` on a variable that a state entry reads.** It needs none, since writing a value twice leaves it the same, but it does no harm.
- **A module imported twice in one file.** It works as one import that names the variants of both.

Some things we chose not to check at all:

- **A name the loaded aircraft doesn't know.** The sim's tables fill as add-ons load, so a name missing at one moment is weak evidence. With the aircraft loaded, the extension shows an error box beside a name the sim refuses, and the profile still loads.
- **A `WasmInstrument|` display.** Until 2026-11-26 it failed the load. One loaded and ran like any other in the sim, and whether it takes a replayed press depends on how the aircraft builds it, which only its author can test.

## What it costs

- **A small mistake stops the whole profile.** A profile is either valid or it doesn't load, so one wrong quote keeps a test build out of the sim until it's fixed. The editor shows it as it's typed, and offers a one-click fix for a map in brackets and for double quotes.
- **A module's mistake stops every profile that imports it.** The editor shows each profile's import of a broken module with `module-errors`. A module that renames an entry fails every profile that excludes it with `exclude-missing`, on purpose, rather than bringing the entry back unseen.
- **Loosening a rule is a change to the format.** From 1.0, a release that lets a profile do something the checker refused, such as `variants` in a module, raises the format's level, as a new field does. Otherwise it would publish a bundle at the old level that every older core refuses, as happens before 1.0, while every change joins level 1.

## What it was chosen over

**A format that reads what it can and skips the rest**, as FS Copilot's does. It's friendlier to a first draft, and each list above is what it cost.

**A checker for the editor and CI that's separate from the core's reader.** Two copies of the rules drift, and a profile that passed one would fail the other in a pilot's sim. The core runs the same code on each bundle it loads. It skips only the TypeScript check, which the builder has run already, and the checks of how an author's file is written, such as its quotes, which a bundle the builder wrote never needs.
