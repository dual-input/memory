---
name: Language server
also: [serve, dualinput-profile-builder serve, LSP, Language Server Protocol, TypeScript's language service, two runtimes, lsp-server]
date: 2026-12-18
code: [tools/profile-builder/src/serve.rs, tools/profile-builder/src/serve, src/engines/profile-build/src/service.js]
---

The language server is the program behind the profile extension: `dualinput-profile-builder serve`, which VS Code starts and talks to over the Language Server Protocol, the way an editor talks to whatever program understands a language for it. It does nearly everything the extension does, from completion and checks to building each save, and the extension itself draws only what VS Code alone can.

It's the profile builder run as a server, so it checks a profile with the same profile engine, and the same TypeScript inside QuickJS-ng, that the profiles' CI builds with. Each AI tool's [MCP server](mcp-server.md) runs one of its own too.

- [How is the profile extension built?](../../notes/how-it-works/how-is-the-profile-extension-built.md) names its parts and where each one lives.
- [Why is the profile extension a thin client of a language server in Rust?](../../notes/decisions/why-is-the-profile-extension-a-thin-client-of-a-language-server-in-rust.md)
- [What does the language server read, and when?](../../notes/how-it-works/what-does-the-language-server-read-and-when.md)
- [How does the language server run TypeScript?](../../notes/how-it-works/how-does-the-language-server-run-typescript.md), in two runtimes, so no request waits behind a check or a build.
- [How fast does the language server answer inside a script?](../../notes/findings/how-fast-does-the-language-server-answer-inside-a-script.md)
