---
title: Which release does the extension check and build with?
about: [profile-extension]
date: 2026-12-06
code: [src/apps/profile-extension/package.json, tools/lib/profile-extension.ts]
---

Its own. The profile extension's `.vsix` carries the profile builder built with that release of Dual Input, and the extension's version is that release's ([how is the profile extension released?](how-is-the-profile-extension-released.md)). So it checks and builds each profile with that release's profile engine, and the TypeScript inside it. The profile extension is the VS Code extension for writing profiles, and the profile engine is the code that reads a profile and checks it.

The profiles' CI does the same with the newest release. It takes `bin/dualinput-profile-builder.exe` out of the newest release's `.vsix` ([how is a profile published?](how-is-a-profile-published.md)). So an author whose extension is up to date checks a profile with the very program that will check their submission.

## When the extension is newer than Dual Input

VS Code updates the extension as soon as a release is out. Dual Input updates itself only once the sim is closed, so for a while an author's extension can be a release ahead of their Dual Input.

A profile that uses only what both releases read builds and flies as usual. One that uses something only the newer release reads builds, and its bundle goes into the local folder, where the author's core reads the bundles they build ([what is the local folder?](what-is-the-local-folder.md)). But that core can't read it. Every release so far is at level 1 of the format, so the bundle is a level-1 bundle with a block or field the older core doesn't know, and it refuses it, usually as `unknown-block` or `unknown-field` ([when can a live profile use what a new release adds?](when-can-a-live-profile-use-what-a-new-release-adds.md)). From Dual Input 1.0 on, the bundle would be at a [level](what-is-a-level-of-the-profile-format.md) above the core's own, which it can't read either.

Either way, the core skips the file and logs it, as it does any file it can't read. A test session goes on flying the bundle it had, and the crew never gets that save, until Dual Input updates.

## When the extension is older

An extension that VS Code hasn't updated yet checks with the older engine. A block or field that a newer release added shows as unknown, and a save that holds one builds nothing.

That's also why the formatter leaves the lines of a top-level block it doesn't know where they are, with everything under them, so an older extension never takes a newer block apart ([how does the formatter place a line typed at the wrong indent?](how-does-the-formatter-place-a-line-typed-at-the-wrong-indent.md)). A field that holds a map, which a newer release adds, still goes wrong in an older extension: nothing after its colon says it's a field, so the formatter starts an entry with it. It's one more reason the extension updates as soon as a release is out.

The other way around, a field the newest release took out still passes in an older extension, and then fails the profiles' CI.

## Working on the format

A developer changing the format installs the `.vsix` their own tree builds, with `node tools/build.ts extension`, since the released extension checks with the released engine and shows the new block as unknown.

## What needs the sim

The extension's features that work with the sim, such as live values, need a Dual Input of the same release as the extension too. [How does the profile extension reach the sim?](how-does-the-extension-reach-the-sim.md#only-the-same-release) says what happens when the two differ.

## History

- 2026-12-06: The profiles lived in Dual Input's repository, whose CI checked a pull request with the engine at its own commit, not a release's. So after `main` changed the format, a profile the released extension passed could fail CI. The profiles then moved to `dual-input/profiles`, whose CI builds with the newest release's builder.
