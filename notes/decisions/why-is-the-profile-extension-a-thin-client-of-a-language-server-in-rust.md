---
title: Why is the profile extension a thin client of a language server in Rust?
about: [profile-extension/language-server]
date: 2026-11-22
rests_on: [how-fast-does-the-language-server-answer-inside-a-script]
code: [tools/profile-builder/src/serve.rs, src/apps/profile-extension/src/extension.ts, src/engines/profile-build/src/service.js]
---

So that every language feature lives in one program, which checks and builds with the same code as the profiles' CI. The profile extension's TypeScript starts the [language server](../../parts/profile-extension/language-server.md), `dualinput-profile-builder serve`, and draws what only VS Code can. The server, in Rust, does the rest. We made two choices on 2026-11-22 that together give this shape.

## The server owns everything VS Code doesn't draw

The server holds the open documents, the checks, completion, hovers, navigation, the formatter, building on save, and the [local folder](../how-it-works/what-is-the-local-folder.md) the builds go into. The extension holds the grammar, the commands, the settings, the webviews, and the Output panel ([how is the profile extension built?](../how-it-works/how-is-the-profile-extension-built.md)).

- **Another editor needs little.** A client of its own and its own highlighting would be all it takes, since the Language Server Protocol is how most editors talk to a program that knows a language. We've looked at [what a Zed extension can do](../findings/what-can-a-zed-extension-do.md), and plan no client for it.
- **The editor checks what CI checks.** The server is the profile builder, so it checks with the profile engine, and builds through the same `build` as `dualinput-profile-builder build` and the profiles' CI ([how does the builder build a bundle?](../how-it-works/how-does-the-builder-build-a-bundle.md)). A save writes the bytes CI would build from the same files. An error the editor shows is one a load would refuse ([what fails a profile's load?](../how-it-works/what-fails-a-profiles-load.md)).

## TypeScript's language service runs inside the server

Completion, signature help, and hovers inside a script come from TypeScript 6.0.3's language service, the same `typescript.js` the builder compiles with, in the server's own QuickJS-ng. We chose that over running it in the extension's Node, VS Code's own JavaScript runtime, which probe p04 measured beside it.

- **Every language feature lives in one program**, rather than split between Rust and the extension's TypeScript.
- **TypeScript ships once in the `.vsix`**, inside the builder, which the extension carries anyway ([why does the builder run TypeScript 6.0.3 inside QuickJS-ng?](why-does-the-builder-run-typescript-6-inside-quickjs-ng.md)).
- **The Dual Input IDE**, the authoring app we still planned then, could have used the server as it is. We've since [dropped it](../items/an-authoring-app-of-our-own.md).

What it cost is speed. A request inside a script takes about 40ms in QuickJS-ng, where Node took about 3ms. The budget is 100ms at p95, and the server met it ([how fast does the language server answer inside a script?](../findings/how-fast-does-the-language-server-answer-inside-a-script.md)). So that no request also waits behind a check or a build, the server holds TypeScript in two runtimes ([how does the language server run TypeScript?](../how-it-works/how-does-the-language-server-run-typescript.md)).

The server sends no semantic tokens, colors computed by the server rather than the grammar. That was decided with the highlighting, in [how does the extension color a profile?](../how-it-works/how-does-the-extension-color-a-profile.md) and [why can't a script declare the names Dual Input gives it?](why-cant-a-script-declare-the-names-dual-input-gives-it.md).

Why v1 ships an extension at all is in [why does v1 ship a VS Code extension for writing profiles?](why-does-v1-ship-a-vs-code-extension-for-writing-profiles.md).
