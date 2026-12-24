---
title: Opening files together can silence the memory's hook
about: [project-memory]
date: 2026-12-24
type: bug
status: new
---

An agent that opens several of Dual Input's files at once can lose this memory's notes for the rest of its session. As it opens a file, a hook shows it the notes about that file. To show each only once, the hook keeps a small file for each session of what it has shown (`onFile` in this repository's `src/hook.ts`).

Several files opened at once run the hook several times at once, and each run reads and writes that file with nothing keeping them apart. On 2026-12-24 two writes left it as `{"files":[…],"notes":[]}md"],"notes":[]}`, which doesn't parse. Every run after that stopped with "The project memory's hook failed and showed nothing: SyntaxError".

Writing the file under another name and renaming it would keep it whole, and one that doesn't parse could count as nothing shown yet, so the notes would show again.
