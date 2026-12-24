---
title: Why does each program carry one version and the message crate's hash?
about: [architecture/core, architecture/messages]
date: 2026-11-01
rests_on: []
code: [src/engines/messages/src/lib.rs, src/engines/messages/build.rs, src/platform/clients/src/sockets.rs, src/platform/core-helper-service/src/life.rs, src/platform/efb-shell/src/frame.tsx]
---

So that two pieces of Dual Input that would misread each other's messages find out at the first message, rather than partway through a flight. Every program of ours, and our package in the sim's Community folder with our WASM module in it, carries one version number, which the build writes into each from one place. Each first message to a core, the program that runs a session on each pilot's PC, carries that version, and so do each pilot's join and the module's status. Beside it, in all but the module's status, goes the message crate's hash, both as text. The message crate is the one Rust crate that defines every message Dual Input's programs send each other, and its hash is a fingerprint of it.

## Why one number

A version number nothing reads drifts. fsc-editor, our earlier tool for writing profiles, had a package whose version sat at 0.0.1 while its module's reached 0.3.0, until its build derived one from the other. With one number, written from one place, there's nothing to drift.

That place is the root `Cargo.toml`'s `[workspace.package]`, which every crate in the workspace inherits, so `messages::VERSION` is it. The tray app, `src/apps/desktop`, and the MCP server are Cargo workspaces of their own, so each repeats the number in its own `Cargo.toml`, and `tools/check.ts` fails if either differs from the root's. The tray app's `tauri.conf.json` names no version, so Tauri takes the one in `Cargo.toml`, and Windows shows it for the program (measured 2026-11-04). A version written there would be one more copy, which `check.ts` doesn't look at. Our TypeScript, in the sim's pages and in the tray app, imports the version and the hash from `src/engines/messages/ts/stamp.ts`, which the test `writes_the_stamp` in `src/engines/messages/src/lib.rs` writes on each build. The file is committed, and `tools/check.ts` fails when it's out of date ([what else has to be committed](../how-it-works/how-are-our-messages-defined.md#when-something-is-forgotten)). The tray app writes our package with that same version. Windows shows it too, in the file properties of the core, the core's helper, and the tray app.

## Why a hash beside it

Two development builds of one version can differ in their messages, and the version alone would let them misread each other. FS Copilot, another program for flying one aircraft together, refuses a peer by a hash of each of its packet types for the same reason. The message crate's build script, `src/engines/messages/build.rs`, computes `messages::HASH`: a SHA-256 over the crate's `Cargo.toml`, its build script, and every file under its `src/`, with CRLF taken as LF, then the name and version of every package `Cargo.lock` reaches from it. An encoding crate's new version can change the bytes a message becomes, so those count too. Two builds that differ by a comment then refuse each other, which costs a release nothing.

Packages that only the crate's tests or its build script use count too, since `Cargo.lock` doesn't tell them apart. Three things in the crate's folder don't:

- **`ts/`, the TypeScript generated from it.** `stamp.ts` in there holds the hash, so counting it would change the hash each time it's written.
- **The crate's own version.** It's checked beside the hash anyway, and this way a release that only raises the version leaves the hash alone.
- **`tests/`,** which goes into no program. The tests inside `src/` do count.

The tray app is built with a `Cargo.lock` of its own, in `src/apps/desktop`, but its hash is made from the root's. So `tools/check.ts` also fails when the two give the message crate different versions of a package.

We chose a hash of the source over two others:

- **A hash of each type's fields,** as FS Copilot's is. It misses a change in how a type is written as bytes when its fields stay the same.
- **A hash of sample messages, already encoded.** It would need a sample of every variant of every message, and miss whatever had none.

## Why equality is enough

Dual Input's programs and its package update together, and pilots on different versions can't fly together. So no side has to speak an older version, and each check asks only whether the other's version and hash are its own. Pilots of different releases flying together would need a version both sides speak, and v1 doesn't offer it.

## What each side does on a mismatch

- **Between two pilots' cores**, the connection is refused, with a code that says whether the version or the hash differed, and the backend refuses a joiner whose version or hash isn't the host's before anyone dials ([what a connection's first message checks](../how-it-works/what-does-a-connections-first-message-check.md)).
- **A client on a WebSocket**, a program on the pilot's own PC such as the EFB app or a cockpit panel ([clients](../../parts/architecture/core/clients.md)), is logged by its name with both versions and both hashes, and the core goes on talking to it (`hello` in `src/platform/clients/src/sockets.rs`). The EFB app compares the core's version, from the core's `core` slice of state, with its own, and when they differ shows an "Add-on version mismatch" box in place of its pages, saying the sim loaded another version of Dual Input's add-on, with a button to restart the sim (`AddonMismatch` in `src/platform/efb-shell/src/lost-service.tsx`). The EFB app compares the version only, not the hash.
- **The core helper**, the small program the core starts for input and sound, is logged with both versions and hashes, killed, and counted as down (`message` in `src/platform/core-helper-service/src/life.rs`), as any helper that went down is ([when it runs](../how-it-works/when-does-the-core-helper-run.md)).
- **Our WASM module** runs no routine on a feed from another build. It reads its slots in place, so what it checks is a hash of the slots' layouts alone, `messages::SLOTS_HASH`, which its status carries as a number beside its version. [How the module runs a routine](../how-it-works/how-does-our-module-run-a-features-routine.md) says how the core reaches it.

## Why the core keeps talking to a client of another version

The tray app writes our package with Dual Input, while the sim is closed, so we expect a client of another version on the pilot's own PC to mean a developer's stale package (inference), not something a pilot runs into. Logging it is enough for a developer to see, and the EFB app tells anyone else to restart the sim.

## When it was decided

We decided on one version and the hash on 2026-10-09, and on 2026-10-15 that a client of another version is logged and kept. The EFB app's box came on 2026-11-01. How the build hashes the crate was settled on 2026-10-18.

## History

- 2026-11-01: A client of another version was only logged, and nothing showed the pilot. The EFB app's design then gave it the "Add-on version mismatch" box.
