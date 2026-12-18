---
title: Why does the profile engine read a profile's YAML with saphyr?
about: [profiles]
date: 2026-10-16
rests_on: []
code: [src/engines/profile-engine/Cargo.toml, src/engines/profile-engine/src/tree.rs, src/engines/profile-engine/src/check.rs, tools/profile-author/Cargo.toml]
---

Because saphyr, a Rust crate that reads YAML, keeps each value's place in the file, refuses a key written twice, and reads YAML 1.2. The profile engine is the code that reads and checks every profile, the file that tells Dual Input what to sync in one aircraft. It parses a profile with saphyr 0.2.2 into a tree of values, and the checker is our own code, which walks that tree. We decided this on 2026-10-16.

## What saphyr gives

- **A place for every value.** Each node of saphyr's tree carries its span, where it starts and ends in the file. So every error the checker finds names its file, line, and column, and the editor, the builder, CI, and the core all point at the same spot ([what fails a profile's load?](../how-it-works/what-fails-a-profiles-load.md)).
- **A repeated key is an error.** From saphyr 0.2.0, a key written twice in one map fails the parse by default, so it fails the load with `yaml` at the second one, rather than one of the two values quietly winning. FS Copilot's profiles taught us what that costs ([why does any mistake fail a profile's load?](why-does-any-mistake-fail-a-profiles-load.md)).
- **YAML 1.2.** Under YAML 1.1, `no`, `yes`, `on`, and `off` are read as `true` and `false`. Under 1.2 they stay text. That matters to a format whose event entries hold an `on:` key: YAML 1.1 would read that key as `true`, and the checker would never see an `on` field. A test in `tree.rs`, `yaml_1_2_reads_no_as_text`, holds this.

We read these in saphyr's source and its `CHANGELOG.md` on 2026-10-16.

## Why a walker of our own

We could have deserialized the YAML straight into Rust types with serde, Rust's usual library for this. We walk the tree ourselves because a field's level is ours to check. A level of the format is the set of blocks and fields one release of Dual Input reads ([what is a level of the profile format?](../how-it-works/what-is-a-level-of-the-profile-format.md)). When a field came in at a later level than the one being checked, the checker fails it with `above-level` and says which level it came in at. serde's "unknown field" error can't tell a field that doesn't exist from one that exists at a later level, and it can't list only the fields this level has, which our `unknown-field` message does.

## What it was chosen over

- **serde-saphyr 2.0.0**, which deserializes into serde types and keeps spans. Inside an untagged enum, it loses a value's place in the file. `write:` is one, since it takes a name, `none`, a `toggle`, a stepping write, a line, or a function. Its README says of `Spanned` that "Serde buffers the values without preserving YAML location". It also had one owner on crates.io, and shipped 1.0.0 on 2026-07-31 and 2.0.0 on 2026-10-13, three days before we chose.
- **serde_yaml**, which is deprecated. The libyaml translation it runs on carries the advisory [RUSTSEC-2024-0449](https://rustsec.org/advisories/RUSTSEC-2024-0449.html).

## What it costs

- **A conversion of our own.** `tree.rs` turns saphyr's tree into the engine's own, so the checker, the bundle reader, and the editor never depend on saphyr's types. It also fills in what saphyr's tree leaves out. saphyr records no quotes, so `tree.rs` looks at the file's own text to find whether a key or a value is quoted. saphyr places a `|` block at its first line of text, so `tree.rs` works out the line below the indicator. A map in brackets parses fine, so `tree.rs` finds it in the text and fails it with `map-form`. And it strips a leading byte-order mark, which saphyr would read as part of the first key.
- **Things refused by hand.** A second document after `---`, and YAML tags, anchors, and aliases, all parse in saphyr. `tree.rs` fails each with `yaml`, since a profile has no use for them and an alias would put one node in two places.
- **Every field checked by hand.** Without serde, `check.rs` reads each block and field itself, and builds the checked profile as it goes.
- **One exact version, in two places.** saphyr isn't at 1.0, so both crates pin it to exactly `=0.2.2`. The engine's bundle writer also asks saphyr whether a text can be written without quotes, so a new saphyr could change a bundle's bytes. `tools/profile-author`, the core team's tool that measures a profile's seats and controls in the sim, reads profiles with the same saphyr to edit them in place. Its `Cargo.toml` and the engine's say to change both together.
