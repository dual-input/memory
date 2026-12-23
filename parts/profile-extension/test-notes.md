---
name: Test notes
also: [Testing panel, "@test", test checks, test-checks-2.json, Uncheck all, Delete checked, test flight]
date: 2026-12-18
code: [src/engines/profile-language/src/test_notes.rs, tools/profile-builder/src/serve/test_notes.rs, src/apps/profile-extension/src/tests-panel.ts, src/apps/profile-extension/tests]
---

A test note is a comment in a profile that says what to try on a test flight, such as `# @test the key holds START`. The profile extension's Testing panel lists a file's notes, so the author can tick each off while flying with a crew member, and then delete the ones that passed.

An AI tool sees the same notes and the same ticks, through [the MCP server](mcp-server.md).

- [What is a test note?](../../notes/how-it-works/what-is-a-test-note.md), and what the Testing panel shows.
- [How does the Testing panel remember which notes passed?](../../notes/how-it-works/how-does-the-testing-panel-remember-which-notes-passed.md)
