---
title: When can a live profile use what a new release adds?
about: [profiles/publishing]
date: 2026-12-18
code: [src/engines/profile-engine/src/check.rs, src/engines/profile-engine/src/blocks.rs]
---

Once the release that reads it is Dual Input's newest. The profiles' CI builds every profile with the newest release's builder ([how a profile is published](how-is-a-profile-published.md)), and that builder refuses a block or field it doesn't know. So a profile that needs one fails its automated checks until the release is out. The docs tell authors the same in a line: the checks "make sure the newest release of Dual Input can load your profile" ([Submit your profile](https://docs.dualinput.app/profile-authors/submit-your-profile)).

A live profile is one published to every pilot.

## What an older release does with it

From Dual Input 1.0 on, an addition raises the format's [level](what-is-a-level-of-the-profile-format.md). A core of an older release then keeps the bundle from before the addition, which it can read.

Until then it doesn't. Every release so far is at level 1, and each addition joined level 1 in place. So the index gives a core of an older release the new bundle too. That core refuses it, usually as `unknown-block` or `unknown-field` ([what fails a profile's load?](what-fails-a-profiles-load.md)), and its pilots fly that aircraft with no profile until they update.

Taking a field out goes the other way. The live files lose it, and are published without it, before the release that refuses it comes out. Then the older releases, for which the field was optional, read the new bundles, and the new release never meets the field.

## Each change since 0.2.0

We checked which release first holds each one against the releases' tags on 2026-12-18.

| Change, by the day it landed | First read by | What an earlier release does |
| --- | --- | --- |
| `notes` on an entry, 2026-12-02 | 0.3.0 | Refuses a bundle whose entry has notes, as a field it doesn't know |
| An `import` or `displays` item written as a key with its fields below it, as `- gns-430:`, 2026-12-02 | 0.3.0 | Its builder refuses the file. A bundle holds no `import`, but 0.2.0 reads each display as a name, so its core refuses a bundle with a display written as a key, one an import brings included |
| `wait()` in a write function, 2026-12-02 | 0.3.0 | Loads the bundle, but in 0.2.0 a function that calls `wait()` throws and writes nothing |
| `.fallback()` after `instrument()`, 2026-12-04 | 0.3.0 | Refuses the bundle as `name`: the call "has more after its `)`" |
| A `*` in a variant's path, and an aircraft carrying several variants, 2026-12-05 | 0.3.0 | Refuses a bundle that holds one. A bundle now writes each `variants` list as written, and keeps each list where a module comes in through imports with different ones |
| `exclude` on an import, 2026-12-06 | 0.4.0 | Its builder refuses the file. A bundle holds only the entries a profile keeps, so every core reads it |
| `maker` and `name` in a module, 2026-12-08 | 0.4.0 | Its builder refuses either in a module. A bundle holds neither, so every core reads it |
| `checklist`, 2026-12-15 | 0.5.0 | 0.4.0 and older refuse the bundle, as a block they don't know |
| `notes` on a profile, 2026-12-16 | 0.5.0 | 0.4.0 and older refuse the bundle, as a block they don't know |
| `authors` taken out, 2026-12-16 | 0.5.0 refuses it | 0.5.0's core refuses a bundle with the line, and its builder the file. Older releases read both without it, since the field was optional, so the live files lost the line first |

The raw results for two of them, each a bundle that day's builder wrote, read by 0.2.0's profile engine on 2026-12-04, are in `experiments/areas/profiles/results/2026-12-04-fallback-on-0.2.0.txt` and `2026-12-04-nested-variants-on-0.2.0.txt`. The second shows 0.2.0 loading the right entries for each aircraft from a bundle of that day. The builder still wrote each entry's variants out then, and it began writing them as written the next day, which 0.2.0 refuses.

## Known limits

- **A profile that needs a new field merges only once the release is out.** Submissions that use it wait in their checks until then.
- **A release that changes the format before 1.0 needs every live profile changed as soon as it's out.** The core team prepares that change before the release.
- **A release can break a live profile by accident**, through something the test copies in `tools/test-profiles/` don't use. Nothing shows it until the release is out and CI publishes with its builder. A publish fails as a whole when one profile fails, so until someone fixes that profile, no profile publishes with the new builder, and every submission's check fails. The old bundles stay published meanwhile, and the new release's cores may refuse them.
- **An author's builder can be older than CI's** until VS Code updates their profile extension, which it does as soon as a release is out.
