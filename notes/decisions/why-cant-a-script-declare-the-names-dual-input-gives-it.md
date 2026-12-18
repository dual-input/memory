---
title: Why can't a script declare the names Dual Input gives it?
about: [profiles, profile-extension/highlighting]
date: 2026-12-03
rests_on: []
code: [src/engines/profile-build/src/driver.js, src/engines/profile-build/tests/checks.rs, src/engines/profile-engine/src/program.rs]
---

So that every `state` or `K` a reader or the editor's grammar meets in a script is Dual Input's. A script is a profile's JavaScript, such as a write function, and Dual Input gives every script a set of names. A script that declares one of them fails the build with `reserved-name`, at the declaration.

The names, with what each one's message says it is, are `reservedNames` in `src/engines/profile-build/src/driver.js`:

| Name | "A script can't declare it, which…" |
| --- | --- |
| `state` | holds the values of the profile's state entries |
| `write` | hands Dual Input an action |
| `wait` | spaces a write function's actions |
| `expect` | says what a state entry will read once its writes land |
| `L`, `Z`, `O`, `A` | names an `L:`, a `Z:`, an `O:`, or an `A:` variable |
| `B` | names an input event |
| `K`, `H` | names a `K:` or an `H:` event |

The message gives the rule and what the name is, as "A script can't declare `state`, which holds the values of the profile's state entries". A declaration is any of a variable, a parameter, a function, a class, a name taken apart from an object, or a catch clause's.

## Why

A grammar, the rules the editor colors a file by, matches by spelling, so alone it can't tell `state` from a local variable of the same name. With none of these names declarable, it doesn't need to: it colors each one by its spelling as Dual Input's, with no semantic tokens from the language server (user, 2026-11-22). A reader gets the same guarantee, so `state.battery_1` in any script is an entry's value. How each name looks is in [how does the extension color a profile?](../how-it-works/how-does-the-extension-color-a-profile.md)

We chose this over semantic tokens, the colors a server computes from its own reading of the code, which the server would have had to compute from TypeScript for every script. A script that wants a variable of its own can name it anything else.

`value` stays free. Level 1's declarations make it the marker for where a `K()` event takes the written value, and every write function names its own parameter `value`, which means the same value, so a script declaring it is the usual case, not a clash ([what can a profile name?](../how-it-works/what-can-a-profile-name.md)). `instrument` isn't among the names either, since a script has no `instrument()`. The grammar still colors `instrument(` by its shape, so a script's own function of that name would look like a name call.

## Where it's checked

The builder walks each script's syntax tree as TypeScript type-checks it, so the check runs wherever TypeScript's does: in the profiles' CI, at each build, and in the editor once typing pauses. The scripts it walks are the values of the top-level constants that `program.rs` in the profile engine writes for TypeScript, so the two change together. A write line's expression, as `write: K('X', Math.round(value))`, can't use any of these names either, which `refused_in_line` in `src/engines/profile-engine/src/names.rs` checks with `line-expression`.

[What fails a profile's load?](../how-it-works/what-fails-a-profiles-load.md) has the code's row among the rest. `src/engines/profile-build/tests/checks.rs` checks that `reserved-name` comes the same from a check by what each script reads as from a check of every set of variants.

## History

- 2026-12-03: `O` wasn't reserved, since no call named an `O:` variable.
- 2026-12-02: `wait` wasn't reserved, since write functions had no `wait()`.
- 2026-11-29: `expect` wasn't reserved, since stage 25 hadn't added `expect()`.
- 2026-11-28: The message for `state` said it "holds the profile's entries". Event entries then joined state entries in one block, and an event entry has no value in `state`.
- 2026-11-27: `Z` wasn't reserved, since no call named a `Z:` variable. Until then the names were `state`, `write`, `L`, `A`, `B`, `K`, and `H`.
