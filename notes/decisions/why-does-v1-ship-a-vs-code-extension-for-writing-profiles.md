---
title: Why does v1 ship a VS Code extension for writing profiles?
about: [profile-extension]
date: 2026-12-25
rests_on: []
code: [src/apps/profile-extension, tools/lib/profile-extension.ts, tools/profile-builder]
---

Because test flights need a profile changed in the middle of a session, and the Dual Input IDE, the editor of our own that was to bring authoring, was months from usable. So v1 ships one authoring tool, the profile extension, a VS Code extension. It was picked to stand in for the IDE's editor, and has since [taken its place](../items/an-authoring-app-of-our-own.md). A profile is the YAML file that tells Dual Input what to sync in one aircraft. The extension is on VS Code's Marketplace for Windows, and each release of Dual Input attaches it too.

Its package, the `.vsix`, carries the profile builder, `dualinput-profile-builder`, the one program that turns a profile into a bundle, the file a pilot's PC flies. So an author on Windows installs one extension, builds a bundle on each save, and tests it in their own Dual Input, with no setup of Dual Input's workspace. Where the builder ships, and where the profiles' CI takes it from, is in [how does the builder build a bundle?](../how-it-works/how-does-the-builder-build-a-bundle.md#where-it-ships). The docs walk an author through it, from [Install the tools](https://docs.dualinput.app/profile-authors/install-the-tools) on.

We picked the extension on 2026-11-21, with test sessions, in which each saved bundle reloads on every PC in the flight. Both moved into v1 for the same reason.

## Why the builder goes inside it

The builder is a Rust program built on the workspace's engines. Running it from a clone of Dual Input's repository takes the workspace's whole setup, its Rust toolchain among it, which no author should need. Packed inside the extension, it's one more file the author never sees.

## What stays in the repository

The profile author tool, `tools/profile-author`, runs from Dual Input's repository, for the core team, and no release carries it. It needs the MSFS SDK and the sim, and it does work only the core team does, such as writing `location`, the point a crew member's figure reaches for, into entries that already exist.

## What it leaves out

**An author on macOS or Linux.** We don't support writing profiles there, since MSFS 2024 runs on Windows, and an author tries a profile in the sim (user, 2026-12-18). They get no extension, since the builder inside it is a Windows program, as Dual Input is, and they have no way to send a change. Submitting is a button in the extension ([Submit your profile](https://docs.dualinput.app/profile-authors/submit-your-profile)). And in the profiles' repository, `dual-input/profiles`, the submission bot closes any pull request that changes a profile or a module unless it comes from the bot or the core team. It leaves a comment pointing to the extension (`pull` in `src/bot/src/webhooks.ts`).

## History

- 2026-12-25: The extension was to stand in for the IDE's editor until the IDE came. The IDE was dropped, and the extension took its place.
- 2026-12-06: An author on macOS or Linux could send a change as a pull request to Dual Input's repository, and read CI's check of it. The profiles then moved to a repository of their own, where the bot closes such a pull request.
- 2026-11-22: From 2026-10-18, node 6.18 had settled that no release carries the builder and v1 ships no authoring tool. The builder ran only from the repository, for the core team. Stage 22d changed that on 2026-11-21 and 2026-11-22, when the extension moved into v1.
