---
title: How are our messages defined?
about: [architecture/messages]
date: 2026-12-24
code: [src/engines/messages/src/lib.rs, src/engines/messages/build.rs, src/engines/messages/tests, src/engines/messages/ts, tools/lib/messages.ts, tools/check.ts, .cargo/config.toml]
---

As types in one Rust library, the message crate, in `src/engines/messages`. Both ends of a link between two Rust programs are built with it, and TypeScript gets its types from files generated from it. So a message is written down once, and when it changes, both ends have to follow.

The core below is the Dual Input program that runs a session on each pilot's PC. Most messages have it at one end.

## Adding or changing one

1. **Write the type in its owner's file,** `src/engines/messages/src/<owner>.rs`. A feature's is named for the feature, such as `go_to.rs`, and a service's for the service, such as `session.rs`. No feature may use another's file, so a type that two features need goes in the platform's, or in `sync.rs` if it's the sync engine's own ([what each part may use](what-may-each-part-of-our-code-use.md)). [How a feature plugs in](how-does-a-feature-plug-into-dual-input.md#adding-one) says what else goes there.
2. **Give it the form its link takes,** [below](#the-form-each-link-takes).
3. **Run `node tools/build.ts`.** It writes the TypeScript types again and builds our programs with the new crate.
4. **Run `node tools/check.ts`,** which finds the TypeScript that no longer fits. Rust that doesn't fit won't have compiled.
5. **Commit `src/engines/messages/ts/` along with it,** even if you only changed a comment. The folder also holds [the crate's hash](../decisions/why-does-each-program-carry-one-version-and-the-message-crates-hash.md), a fingerprint by which two programs tell whether they were built with the same one, and nearly any edit changes it.

**The backend's requests are the exception.** Once a release uses one, neither it nor its answer changes, since older releases go on using them. [Add a new one beside it](how-do-the-backend-and-the-docs-go-live.md#how-it-still-answers-older-releases) instead.

## The form each link takes

| Form | Which links | What the type needs |
| --- | --- | --- |
| [JSON](#json) | Every WebSocket, [the core's announcement to the sim's pages](how-does-a-page-in-the-sim-find-and-join-the-core.md) of where it is, the port file that tells programs outside the sim, the backend's requests, and the bench, which tests the core without the sim | `Serialize` and `Deserialize`, and `TS` if TypeScript uses it |
| [postcard](#postcard), a compact binary format | Between pilots' PCs, and between the core and [its helper](what-crosses-the-core-helpers-pipe.md) | `Serialize` and `Deserialize` |
| [A struct in a slot](#structs-in-slots), a block of memory the sim keeps | Between the core and [our module inside the sim](how-does-our-module-run-a-features-routine.md) | `#[repr(C)]`, `Pod`, and `Zeroable`, in a file named `slots.rs` |

### JSON

This is part of go-to, the feature behind the Join button:

```rust
#[derive(Clone, Copy, Debug, PartialEq, Eq, Serialize, Deserialize, TS)]
#[serde(tag = "as", rename_all = "kebab-case")]
#[ts(export, export_to = "go-to/")]
pub enum JoinState {
    Hidden,
    Ready,
    Running,
    Unavailable { why: Unavailable },
}
```

And this is what TypeScript gets:

```ts
export type JoinState = { "as": "hidden" } | { "as": "ready" } | { "as": "running" } | { "as": "unavailable", why: Unavailable, };
```

A feature's messages to and from its screens travel inside [the ones every client uses](how-does-a-client-talk-to-the-core.md), as a command's arguments, a slice's value, or a `unit` message's body.

JSON can't carry everything a Rust type can hold:

- **A whole number above 2^53.** `JSON.parse` rounds it, and nothing warns, since every integer is typed `number`. Send one that can get that big as text, [as the IDs are](../decisions/why-are-sessions-and-pilots-named-by-random-ids.md#how-an-id-is-written). A time in microseconds stays under it for about 285 years.
- **A float that isn't a number, or is infinite.** serde_json, which writes our JSON, puts `null` in its place, while the TypeScript type still says `number`.
- **Raw bytes.** Send them as hex, with the crate's `hex` and `unhex`.

An empty `Option` is sent as `null`. To leave the field out instead, give it both of these, so that the TypeScript type agrees:

```rust
#[serde(default, skip_serializing_if = "Option::is_none")]
#[ts(optional)]
pub up: Option<u32>,
```

### postcard

postcard writes the values one after another, with no names, and an enum's variant as its place in the list. So it can be read only into the very type it was written from. That's safe because two cores, or a core and its helper, [go on talking only if they were built with the same message crate](../decisions/why-does-each-program-carry-one-version-and-the-message-crates-hash.md). The first messages that check this, `Header` in `net.rs` and the helper's `Hello` in `core_helper.rs`, have to keep their beginnings in every release, so that any build can read them.

It can't carry a type whose shape shows only in the data:

- an enum with `#[serde(tag = …)]` or `#[serde(untagged)]`;
- a field with `skip_serializing_if`, or a flattened one;
- a `serde_json::Value`.

**The compiler doesn't catch these.** They show only once a message is written or read. A core that can't read one drops it, with a warning in its log. So give a new type a test that writes it and reads it back.

A type that travels both ways has to follow postcard's rules. Pointer sync's `Gesture`, a press on a cockpit display, goes to other PCs in postcard and to the cockpit's panels in JSON. So it has no `tag`, and in JSON a move is `{"move":{"point":…}}`. The test `a_gesture_reads_back_from_postcard_and_json` in `pointer_sync.rs` is one to copy.

A message that's sent once and never again if it's lost also has to [fit in one packet](how-does-a-core-send-what-matters-first.md#how-big-a-one-off-message-may-be).

### Structs in slots

Our module reads a slot's bytes as they lie, so the struct has to be laid out the same way in the core, a 64-bit program, and in the module, a 32-bit one.

**Deriving `Pod` refuses most mistakes.** A struct that has one of these doesn't compile:

| Not allowed | Use instead |
| --- | --- |
| A gap between fields, or at the end | A field named `pad` that fills it |
| A `bool` | A `u32` that's 0 or 1 |
| An enum | A `u32`, with a constant for each value |
| A `String` | A byte array of a fixed length, such as `[u8; 64]`, filled up with zeros |
| A `Vec` | An array of a fixed length, and a count of how many are in use |

**Two it lets through:**

- **A `usize`,** which takes 8 bytes in the core and 4 in the module. Use `u32` or `u64`.
- **A struct that's too big.** With its 24-byte header, it has to fit in 8,192 bytes, the sim's limit. `FigureSlot`, in `avatars/slots.rs`, is the only one that checks this as it compiles, with an `assert!` at the end of the file that a new slot can copy.

The file has to be named `slots.rs`, because the core and the module compare a hash of the files with that name. A change in one needs the module built again and the sim restarted. A change to any other message doesn't. The one struct kept elsewhere is the module's status, `ModuleStatus` in `module.rs`. Its layout never changes, so that a core can read it from a module of any build.

## How TypeScript gets its types

ts-rs, a Rust library, writes a file for each type marked `#[ts(export)]` while the crate's tests run. They go into `src/engines/messages/ts/`, and our TypeScript imports them from there:

```ts
import type { JoinState } from "../../../engines/messages/ts/go-to/JoinState.ts"
```

- **`export_to` is the feature's folder name,** such as `go-to/`. The map check, which stops a feature from using another's types, tells whose they are by that folder.
- **They're written again by** `node tools/build.ts` (all but its `extension` and `switch` steps), `node tools/bench.ts`, and `node tools/check.ts`. Each empties the folder first, since ts-rs never deletes a file. A plain `cargo test` writes them too, but leaves behind the file of a type you renamed or deleted.
- **`stamp.ts` holds the version and the hash.** It's the only one with values in it. The rest are types, which are gone once the TypeScript is compiled, so they add nothing to what the sim loads.
- **Three settings in `.cargo/config.toml`** say which folder, that a 64-bit integer is a `number`, and that imports end in `.ts`, which Node needs.

Two things the types don't do:

- **They don't check a message as it arrives.** Our TypeScript takes what `JSON.parse` gives it to be of that type.
- **They don't carry names.** A command's name, such as go-to's `JOIN`, is written again in TypeScript, in the feature's `names.ts`, with a comment at each end that says to change both.

## When something is forgotten

`node tools/check.ts` is also what CI runs on a pull request.

| What was forgotten | What happens |
| --- | --- |
| Committing `ts/` | CI fails with "the messages' generated files differed", and names them. On your own PC, `check.ts` compares only with the files on disk, so it passes once a build has written them, and `git status` shows what's left to commit |
| TypeScript that uses the old shape | `check.ts` fails in the type check |
| A number of its own for a channel, a session key, or a match item | The crate's tests fail, and name both that share it |
| A number of its own for a cockpit kind | The core stops as it starts, and names the number |
| The tray app's `Cargo.lock`, after changing what the crate depends on | `check.ts` fails, and names the packages. The tray app is built with a lock file of its own, `src/apps/desktop/Cargo.lock`, while the hash is made from the root's, so both have to give the crate the same versions |
| A name that's written in both languages | Nothing fails before it runs. A command the core doesn't know is answered with `unknown` |
| Something postcard can't carry | Nothing fails, unless a test reads the type back |

The crate is also built into our module, where [a panic stops everything we run in the sim](how-does-our-module-run-a-features-routine.md#adding-one). So Clippy refuses `unwrap`, `expect`, `panic!`, and indexing with `[]` anywhere in it but its tests.

## What isn't in the crate

A few links have messages of their own. The core is on none of them:

- **Between the tray app and its window.** What the window asks for, `ToDesktop`, and the state inside what it shows, `DesktopState`, are the crate's. The rest of what it shows, `View`, is written twice: in `src/apps/desktop/src/screens.rs`, and by hand in `src/platform/desktop-shell/src/link.ts`. Nothing checks one against the other.
- **To the profile extension's language server,** the program that does the extension's work outside VS Code. The extension talks to it, and so does [the MCP server](../../parts/profile-extension/mcp-server.md), in the protocol editors use for this, LSP, with a few messages of ours added. The Rust side is in `tools/profile-builder/src/serve/`, and the extension's TypeScript types are written by hand. For the Dual Input panel, the Sync log, and the live values shown in a profile, a Rust test writes samples into `src/apps/profile-extension/src/serve-views.test.ts`, and the type check compares them with the extension's types.
- **Between the profile extension and [the submission bot](../../parts/profiles/submission-bot.md),** which are both TypeScript.

## In the code

`src/engines/messages/src/lib.rs` lists the files, one for each owner, and writes `stamp.ts` in its test `writes_the_stamp`. `build.rs` makes the hash. The tests on shared numbers are in `tests/channels.rs` and `tests/keys.rs`. `tools/lib/messages.ts` writes the types, and `checkMessageTypes` and `checkDesktopMessages` in `tools/check.ts` are the two checks.
