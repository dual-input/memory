---
title: How does the formatter lay out a script?
about: [profile-extension/formatter]
date: 2026-11-30
code: [src/engines/profile-language/src/script.rs, src/engines/profile-language/src/format.rs, src/engines/profile-language/Cargo.toml]
---

It uses dprint-plugin-typescript 0.101.0, Deno's code formatter as a Rust library, inside `profile-language`, the crate that holds the editor's features. Because it runs there, formatting a script waits on neither of TypeScript's runtimes in the language server, and `cargo test` covers it. A script is the JavaScript an entry can write with, in a `write: |` block.

We lay scripts out because a script edited by hand comes out as ragged as a comment. CI's `format --check` then holds every author's scripts to one layout, as it holds the rest of a profile (user, 2026-11-23). The version is pinned exactly in `Cargo.toml`. A patch that changed dprint's layout would fail `format --check` on every committed profile, and the extension and CI would write different layouts.

## What the formatter adds to dprint

The layout's rules, 2 spaces to a level, the quotes, no semicolons, `(value) =>`, 100 columns, and braced bodies, are in [why does every profile have one layout?](../decisions/why-does-every-profile-have-one-layout.md#scripts). This is what the formatter does around dprint to get there:

- **Every `if`, `else`, `for`, and `while` body takes braces on lines of their own** (user, 2026-11-25). dprint's options for braces alone leave `if (x) { return }` on one line, so the formatter also sets each body's position to the next line. Left to its defaults, dprint would strip the braces from a braced body written on its condition's line.
- **A script on the `write:` line moves into a `|` block below it**, since any other form fails the load with `script-block`. A value YAML reads as a boolean, a number, or null, such as `write: true`, isn't a script, so it stays on the line, and the engine's checks report it.
- **A script written plain over several lines, or folded with `>`, keeps its lines**, and `script-block` says to write it as a `|` block. YAML reads each of its line breaks as a space, so a break that dprint added, removed, or indented would change the text the script runs as.
- **A script that doesn't parse keeps its lines**, as while it's being typed, and only its indentation moves as a whole. TypeScript's check shows why it doesn't parse.
- **A comment above a script's function stays above it as typed**, such as a `// @test` note ([what is a test note?](what-is-a-test-note.md)). dprint sees a script as the value of an assignment, `x = (value) => …`, and would indent the function under a comment that follows the `=`. So the formatter takes the leading comments off, lays out the rest, and puts them back, with one blank line for each run of blank lines between them.

Before the script is laid out, a bare `@test` line in it is written as `// @test`, and a `// todo` as `// TODO:` ([what does the formatter change?](what-does-the-formatter-change.md)).

The same-profile check compares each script in the one form dprint gives it at any width, so a line that dprint broke to fit 100 columns still matches the line as typed.

## What it cost and did

- The builder grew from 13.4 MB to 17.8 MB, and the extension's `.vsix` from 4.2 MB to 6.0 MB (measured on our development machine, 2026-11-23, a release build).
- On the 58P's profile, it broke one line of 108 columns, `const vsHold = …`, into three, and gave the bodies of its 26 one-line `if` and `else` lines braces and lines of their own. That made the file 46 lines longer (measured with `dualinput-profile-builder format`, 2026-11-23 and 2026-11-25).

## In the code

`format_script` in `src/engines/profile-language/src/script.rs` lays a script out, and `canonical_script` gives the form the same-profile check compares. `format.rs` decides which values are scripts. The tests in `script.rs` and `format.rs` cover each rule above.

## History

- 2026-11-30: A comment above a script's function, such as a `// @test` note, left the function indented 2 spaces under it.
- 2026-11-25: A body on its condition's line stayed there, and dprint stripped a one-statement body of its braces.
