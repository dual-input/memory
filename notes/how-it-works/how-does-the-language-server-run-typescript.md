---
title: How does the language server run TypeScript?
about: [profile-extension/language-server]
date: 2026-12-05
code: [tools/profile-builder/src/serve.rs, tools/profile-builder/src/serve/worker.rs, src/engines/profile-build/src/service.js, src/engines/profile-build/src/lib.rs]
---

In two QuickJS-ng runtimes, each with TypeScript 6.0.3's `typescript.js` loaded, so no request inside a script waits behind a check or a build. QuickJS-ng is the small JavaScript engine the profile builder embeds, and the [language server](../../parts/profile-extension/language-server.md) is that builder run as `serve`. Why TypeScript runs there, rather than in the extension's Node, is in [why is the extension a thin client of a language server in Rust?](../decisions/why-is-the-profile-extension-a-thin-client-of-a-language-server-in-rust.md).

| Runtime | Thread | What it does |
| --- | --- | --- |
| The requests' | The server's main thread | Answers completion, signature help, and hovers inside a script, through TypeScript's language service (`Service` in `profile-build`) |
| The worker's | A thread of its own, "checks and builds", with the builder's 8 MB stack | Checks the scripts once typing pauses, and runs each save's build (`serve/worker.rs`) |

The worker starts loading its runtime on its own thread before the main thread loads the requests' runtime, and the server answers VS Code's `initialize` once the requests' runtime has loaded, without waiting for the worker's. A client that asks for none of completion, signature help, or hovers, as the MCP server's, never loads the requests' runtime, which holds about 43 MB once it has answered the 58P's requests. The worker also builds the open text's bundle for the sim's Run, written nowhere ([profile extension](../../parts/profile-extension.md)).

## Requests inside a script

A request inside a script hands the requests' runtime the TypeScript program the profile engine writes for the profile, from the open editors' text, and asks at the place the caret maps to ([what does the language server read, and when?](what-does-the-language-server-read-and-when.md)). A file whose text is the same as last time keeps what TypeScript built from it, as a level's declarations do, which every profile at that level shares.

- **Completion details come one at a time.** A completion list comes without details, and VS Code asks for the highlighted item's through the protocol's completion resolve. The details of all 183 of the 58P's keys at once took far longer than the list and one item's together ([how fast does the language server answer inside a script?](../findings/how-fast-does-the-language-server-answer-inside-a-script.md)). A key's details hold its entry's `name:`, which the engine writes as a doc comment on each key of `state`.
- **A stand-in for `Intl`.** QuickJS-ng as rquickjs builds it has no `Intl`, and TypeScript sorts completions with `Intl.Collator`, so completion failed with `Intl is not defined`. Each runtime gets a stand-in that compares by code unit (`service.js`). Its order never reaches an author, since VS Code sorts completions by each item's sort text.
- **A request runs to its end.** TypeScript drops its whole type checker when a request is canceled, and the next one would build it again.

Find All References and Rename don't ask TypeScript. `profile-language` finds them by the text of `state.<key>`, across a profile and its modules ([what do Go to Definition, Find All References, and Rename reach?](what-do-go-to-definition-find-all-references-and-rename-reach.md)).

## Checks after a pause

The engine's own checks run on each change, in Rust, with no TypeScript. TypeScript's check of a profile's scripts waits until typing has paused for 300ms, `PAUSE` in `serve.rs`, and then goes to the worker. Where it shows is in [when does the editor check a profile?](when-does-the-editor-check-a-profile.md).

- **Only once the engine's checks pass.** A profile whose engine checks fail gets no TypeScript check, as the build type-checks none either. So an entry the engine refused doesn't bury every script that reads it in TypeScript's errors.
- **A check runs to its end.** Each change to a program counts up its generation, and a check carries the generation it began at. A check of text that changed while it ran shows nothing, and the check of the newest text, due once typing pauses again, follows. Stopping a check partway would cost more than it saves, since TypeScript drops its whole type checker when a check is canceled (read in `node_modules/typescript-6/lib/typescript.js`, `runWithCancellationToken`), and the next check would build it again.
- **One check of a program at a time.** A program whose check is still running waits for it before its next goes.

## What a save's build finds already done

The worker keeps one `Compiler` for as long as the server runs. It keeps each check file's diagnostics and each script's compiled output, keyed by their text, as [how does the builder build a bundle?](how-does-the-builder-build-a-bundle.md) gives. So when an author saves after typing has paused, the save's build usually finds every script already checked by the check that ran on the pause, and TypeScript runs only on what changed since. A build still reads the files from disk.

## History

- 2026-12-05: The worker's `Compiler` kept nothing between calls, so each save's build checked and compiled every script again, though the check on the pause had just checked the same text.
