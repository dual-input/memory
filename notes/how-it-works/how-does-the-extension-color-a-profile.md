---
title: How does the extension color a profile?
about: [profile-extension/highlighting]
date: 2026-12-16
code: [src/apps/profile-extension/syntaxes/dualinput-profile.tmLanguage.json, src/apps/profile-extension/src/palette.ts, src/apps/profile-extension/src/syntax.ts, src/apps/profile-extension/src/shiki.ts, src/apps/profile-extension/src/grammar.test.ts, src/apps/profile-extension/package.json]
---

The extension colors a profile with a TextMate grammar of its own, which VS Code runs from the moment a file opens. TextMate grammars are the rules VS Code colors most languages with: each one matches text by its shape and gives it a scope, a name such as `entity.name.tag.entry.dualinput-profile`, and a palette gives each scope a color. Ours finds name calls by their shape, as `L('BKSQ_MixtureLeverPosition_1')`, on a YAML line and in a script alike, and hands the rest of each script to VS Code's own JavaScript grammar.

It's a grammar of its own rather than additions to VS Code's YAML grammar, since a profile uses a narrow part of YAML, which the format refuses the rest of ([what fails a profile's load?](what-fails-a-profiles-load.md)), and a grammar of our own names every scope the colors key on. Every token takes a scope of ours, so Dual Input picks each color itself, in a dark palette and a light one: [why does every author see the same colors?](../decisions/why-does-every-author-see-the-same-colors.md)

## The rules the colors follow

A name call names something in the sim ([what can a profile name?](what-can-a-profile-name.md)), and name calls are what a profile is made of. So they stand out at a glance, in colors that started from those of fsc-editor, our earlier editor for FS Copilot's profiles (read in fsc-editor, `src/renderer/src/lib/monaco-theme.ts` and the `--syntax-*` colors in its `index.css`). The rest follow four rules (user, 2026-11-22):

- **A key or a variant ID looks the same where it's declared and where it's used.** An entry's key under `state:` looks as it does after `state.` in a script, and a variant ID under `aircraft:`'s `variants` as it does in an entry's `variants` and as a `location` map's key.
- **Green is text an author writes freely, and teal a value the format reads:** a number, a pace, one of the format's words, or a variant ID.
- **Bold marks what an author navigates by,** block and entry keys and section headings, **and what Dual Input gives a script.**
- **In a script, color marks three things:** what Dual Input gives the script, the name calls, and JavaScript's syntax. Every variable and function, the script's own and JavaScript's built-ins alike, takes the text color.

## Each look

The colors are the manifest's, `contributes.configurationDefaults` in `src/apps/profile-extension/package.json`, dark first and light second.

| What | Example | Look | Dark | Light |
| --- | --- | --- | --- | --- |
| A name call's kind, and an `instrument()`'s `.fallback()` | `L` `Z` `O` `A` `B` `K` `H` `instrument`, `.fallback('')` | Violet, bold | `#c4a2ed` | `#792fb5` |
| The name | `BKSQ_MixtureLeverPosition_1` | Amber | `#edcfab` | `#5c3a02` |
| A text among a name's other arguments: a unit, an instrument's path, a component's name | `'Degrees'` in `A('NAV OBS:1', 'Degrees')` | Muted violet | `#a597b8` | `#7e649c` |
| A name call's numbers | `2` in `K('COVER_SET', 2, value)` | Teal, as any number | `#6ecdcc` | `#006666` |
| A name call's quotes, brackets, and commas | `'` `(` `,` `)` | The YAML's punctuation gray, so the amber covers the name alone and the violet the kind alone | `#8796a3` | `#6b7b87` |
| What Dual Input gives a script, in a script or a name call | `state`, `value` | Salmon, bold | `#f8a18a` | `#9d2602` |
| Dual Input's own functions | `write()`, `wait()`, `expect()`, and `.repeat()` and `.every()` in a chain `write()` starts | Gold, bold | `#f0c45a` | `#8f6a00` |
| A block's key and an entry's key | `state:`, `mixture_1:`, and `battery_1` in `state.battery_1` | Blue, bold | `#81b4f6` | `#025eb8` |
| A field's key | `read:`, `variants:`, an entry's `notes:` | A softer blue | `#83a7d6` | `#2a6cba` |
| A heading | `# ═══ ELECTRICAL`, `# ── Breakers`, and a divider, `# ═══` | A brighter blue, a section and a divider bold | `#8ccbff` | `#0859ac` |
| Text an author writes | `Left alternator`, `bksq-aircraft-baronpropress`, a `notes:` block, a string or a regular expression in a script | Green | `#82cb92` | `#006e30` |
| Bold and underlined text in notes | `**failure rate**`, `_slowly_` | The same green, bold or underlined, its marks with it | `#82cb92` | `#006e30` |
| A `*` in a variant's path | `baron_*_skis` | As a regular expression's quantifier in a script, which is the path's own green | `#82cb92` | `#006e30` |
| A value the format reads | `10`, `2 frames` in the YAML and in `.every('2 frames')` and `wait('1500ms')`, `none`, `pilot_flying`, `true`, a variant ID, `-ifd_passengers` with its `-`, and in a script a number, `true`, or `null` | Teal | `#6ecdcc` | `#006666` |
| A script's keywords | `const`, `if`, `return`, `function` | Pink | `#ee94bf` | `#a7016d` |
| A script's variables and functions, JavaScript's built-ins among them, and any other word in a name call | `steps`, `clamp`, `Math.round` | The text color | `#d8dde2` | `#1f2328` |
| The YAML's punctuation, and a list's markers in notes | `:` `-` `[` `]` `\|`, `1.` | Gray | `#8796a3` | `#6b7b87` |
| A script's brackets, braces, and operators | `(` `{` `=` `===` `!`, `=>`, and the `.` in `state.battery_1` | A gray with more contrast than the YAML's, since in a script they carry the logic, and a missed `!` reverses a line (user, 2026-11-22) | `#a9b5c1` | `#4a5a66` |
| A comment | `# Only the seven breakers…`, `// …` | A fainter gray, upright, since the gray alone sets it apart (user, 2026-11-25) | `#76828b` | `#85919a` |
| A test note's `@test` and its text | `# @test the cover flips from either seat` | Orange, `@test` bold, its `#` or `//` a comment's | `#e69250` | `#b54c1b` |
| A TODO's word | `# TODO: find the variable` | Yellow, bold, the rest of its line a comment's | `#e3dc6a` | `#746d00` |

Some of these have notes of their own:

- **A name call's arguments** take the looks they have outside a call: a number teal, and `state`, an entry's key after it, and `value` as in a script, on a YAML line and in a script alike (user, 2026-11-27). A script's own variable in a call takes the text color, so only a text keeps the muted violet. An expression in a write line's call, as `write: K('KOHLSMAN_SET', Math.round(value * 16), 0)`, reads the same way, as it would in a script. When the user asked why a name call shows no hover, we proposed a card naming each of its arguments, and the user took only the colors (user, 2026-11-27).
- **A test note's orange** sits between Tailwind's orange-400, `#fb923c`, which the user found too loud, and `#d29164` in regular weight, too muted. With the orange calmer, `@test` is bold again to mark where each note starts (user, 2026-11-29). [What is a test note?](what-is-a-test-note.md)
- **A TODO's yellow** leans green of the gold of Dual Input's own functions, and the grammar's tests check that only a TODO's word takes it. [What does the editor do with a TODO comment?](what-does-the-editor-do-with-a-todo-comment.md)
- **A `notes:` block is text for pilots**, so every line inside one is green, a `# @test` or a `# TODO` line included, as the Testing panel and the formatter read it as part of the notes, and the EFB app shows it to pilots on the notes' slip ([why are the authors' notes a handwritten slip?](../decisions/why-are-the-authors-notes-a-handwritten-slip.md)). The same goes for any other block but a write function's, such as a checklist item's `description: |`. A list's `-`, `*`, `+`, or number at a line's start in notes looks as a list's dash does (user, 2026-12-16). The docs teach the markup in [Notes](https://docs.dualinput.app/profile-authors/notes).
- **A `*` in a variant's path** has a scope of its own, which both palettes color as a regular expression's quantifier, so today it takes the green of the path around it and doesn't stand apart.

## What a grammar can tell apart

A grammar matches by spelling, so it can't tell `state` or `write` from a local variable of the same name. A script can't declare either, so every `state` and `write` in one is Dual Input's: [why can't a script declare the names Dual Input gives it?](../decisions/why-cant-a-script-declare-the-names-dual-input-gives-it.md) The same holds for `wait`, `expect`, and the name calls' letters.

`.repeat()` and `.every()` have no such guard, since any array has an `.every()`. So the grammar colors them gold only in a chain that `write()` starts, as `write(K('HEADING_BUG_INC')).repeat(steps).every('2 frames')`, on one line or across several. The chain ends after a bracket no `.` follows, so an array's `.every()` or a string's `.repeat()` keeps JavaScript's look, even inside the chain's brackets (user, 2026-11-22).

The language server sends no semantic tokens, the colors a server can compute from its own reading of the code. With these rules they'd correct nothing the grammar gets wrong, and a key `state` lacks, as in `state.batery_1`, already gets TypeScript's error once typing pauses (user, 2026-11-22; [when does the editor check a profile?](when-does-the-editor-check-a-profile.md)).

A script's comments and strings hold no names: the grammar's rules for Dual Input's names reach into every part of VS Code's JavaScript grammar but those. A test note and a TODO in a script reach into its `//` comments by a rule of their own.

A mark in notes that opens on one line and closes on the next shows no look, since the grammar reads a line at a time, though pilots see it as meant.

## Where else these colors show

- **The extension's own webviews:** the Sync log paints entry keys, values, a write's name calls, and `expect()`, the Dual Input panel a variant's ID and a path, and the Testing panel the entry and field a note is about. Each takes the colors from the manifest through `src/syntax.ts`, in the active palette, so a part of a profile looks there as it does in the file.
- **The docs site and this memory's browser** highlight profile text with Shiki, a highlighter that runs TextMate grammars, through `src/shiki.ts`: it runs the extension's grammar, with GitHub's light and dark themes each taking one of the extension's palettes after their own rules. The docs call it from `src/docs-site/lib/profile-code.ts`.

## Changing them

`experiments/areas/profiles/colors/colors.mjs` writes a page that shows both palettes on `sample.yaml` beside it, colored through the real grammars with `vscode-textmate` and `vscode-oniguruma`, the libraries VS Code highlights with, and a picker for each color group, for changing them by eye.

The grammar's tests in `src/grammar.test.ts`, run through the same two libraries, give each look above its scope, on lines from the Baron 58P's profile and forms it lacks. In each palette they check that every character takes one of the palette's colors over a theme with a rule for every scope, that a key and a variant ID keep one look wherever they're declared and used, that paces and the format's words look like numbers, and that a name call's kind, name, arguments, and punctuation each look different. VS Code's JavaScript grammar ships with VS Code rather than on npm, so a stand-in takes its place there.

When VS Code's JavaScript grammar names a new scope, it goes into both palettes, in full under the script's scope. `palette.ts` says why: a theme's rule for a longer scope outranks ours for a shorter one.

## History

- 2026-12-16: Bold and underlined text in notes, and a list's markers there, showed as the rest of the notes' green.
- 2026-12-05: A variant's path held no `*`, so the grammar had nothing to mark.
- 2026-12-04: An entry's variants were `only`, which took no `-<id>`, and `.fallback()` didn't exist.
- 2026-12-02: The grammar read every block but a write function's as YAML, so in a `notes:` block a `# @test` line took a test note's orange, a `# TODO` line a TODO's yellow, and `Tip: set it first` a field key's blue, while the rest of the extension read them as notes. `wait()` didn't exist.
- 2026-11-30: A TODO's word took a comment's gray.
- 2026-11-29: Test notes didn't exist, and a write line's call took no expression, so `expect()` didn't exist either.
- 2026-11-27: Every argument after a call's name took the muted violet, so the `2` and `value` of `K('COVER_SET', 2, value)` looked unlike a number and unlike `value` in a script.
- 2026-11-25: The user set comments' look to a fainter gray, upright. What they looked like before was never written down.
