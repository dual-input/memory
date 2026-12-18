---
title: What does a bundle hold?
about: [profiles/bundles]
date: 2026-12-05
code: [src/engines/profile-engine/src/bundle.rs]
---

One profile with every module it imports merged in, and every script already compiled to JavaScript, in one YAML file. A bundle is what pilots' PCs load: the profile builder writes it from an author's files, and the core only reads it. So it has no `import`, and a core refuses a bundle that holds one (`import`, in [what fails a profile's load?](what-fails-a-profiles-load.md)).

## Why one text file

- **A bug report can carry the exact profile a session ran.** It's one file, and it's text, so it can be read as it is.
- **A reload is one message.** In a test session, the author's core sends the new bundle to the crew, and each PC loads it ([how does a test session reload the profile?](how-does-a-test-session-reload-the-profile.md)).
- **A crew member's PC runs the author's exact bytes**, with no copy of the author's files and no compiler. That's why [the core doesn't build bundles](../decisions/why-doesnt-the-core-build-bundles.md).

## How it's laid out

`write` in the profile engine lays a bundle out in one way, so the same files and the same builder give the same bytes on any PC (`emit` in `bundle.rs`):

- **The top-level keys** come in the format's layout order, from `maker` to `seats`, and only the ones the profile has. The order and its reasons are in [why does every profile have one layout?](../decisions/why-does-every-profile-have-one-layout.md). `import` is the one key a bundle never writes.
- **Under `state`**, the state entries come first and the event entries after them, each kind in its source's order: the profile's own entries first, then each module's, in the order the module is first imported ([what does importing a module bring?](what-does-importing-a-module-bring.md)). An entry a module brought carries its import's list as its own `variants`, and an entry every import excludes isn't there at all.
- **An entry's fields** come in the order of the format's tables.
- **Every write function** is a `|` block of the compiled JavaScript. Its chomping indicator keeps its trailing line breaks exactly, so a script that ends in blank lines reads back the same. A write line, compiled too, goes on its one line, as `write: K('KOHLSMAN_SET', Math.round(value * 16), 0)`, quoted as any other value is where YAML needs it.
- **Every other value** is plain where YAML reads it back as the same text, and in double quotes where it doesn't. A bundle is the one place double quotes are allowed outside scripts, since only our builder writes one.
- **No comments**, UTF-8, and LF line endings, each line indented 2 spaces a level.

The tests hold it to this: the same files built twice give the same bytes, and a bundle read back gives the profile it was written from. No test builds on two PCs: that the bytes match there rests on the layout leaving nothing to the PC.

### A module two imports bring with different lists

An entry has one `variants` list wherever its source gave it one. But a module brought through two imports with different `variants` keeps each import's list, since an aircraft can carry several variants and each list applies on its own ([which variants does an aircraft carry?](which-variants-does-an-aircraft-carry.md)). A bundle then writes each list as one item in brackets:

```yaml
    variants:
      - [basic, -ifd]
      - [g1000]
```

Only a bundle holds this form, and an author can't write it (`scope_lines` in `bundle.rs`). A core of release 0.2.0 refuses a bundle that holds one.

## What isn't in it

**The level**, the number that says which releases of Dual Input can read the bundle. The profiles' index carries it beside each bundle's hash, so the same bytes stay the same bundle ([what is a level of the profile format?](what-is-a-level-of-the-profile-format.md)).

**A version or a date.** The hash names the bundle, and the date is when CI published it ([why does a profile carry no version?](../decisions/why-does-a-profile-carry-no-version.md)).

## Its name

A bundle is named by its hash: SHA-256 over its bytes, in lowercase hex, as `<hash>.yaml` (`hash` in `bundle.rs`). That's its name on the profiles' site, `bundles/<hash>.yaml`, and in each core's cache, and the core checks every bundle it loads against it. In the local folder, a bundle is named for its profile's file instead, as `bksq-baronpro.yaml`, and the core hashes it as it reads it ([what is the local folder?](what-is-the-local-folder.md)).

Anyone can check a bundle against its name on Windows, since `Get-FileHash` takes SHA-256 by default. It prints the hex in capitals, but PowerShell's `-eq` ignores case, so `(Get-FileHash <hash>.yaml).Hash -eq '<hash>'` gives `True`.

## History

- 2026-12-05: An aircraft carried one variant, and an entry held one `variants` list, so a bundle had no form for an entry with several.
- 2026-11-30: The entries' block was `entries:`, from 2026-11-28. Before that, state entries and event entries had blocks of their own.
- 2026-11-22: `seats` came before `state` among the top-level keys.
- 2026-11-21: The top-level keys came in an order of the builder's own, not the format's layout.
