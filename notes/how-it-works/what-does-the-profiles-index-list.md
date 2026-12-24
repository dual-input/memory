---
title: What does the profiles' index list?
about: [profiles/publishing]
date: 2026-12-18
code: [src/engines/profile-engine/src/index.rs, tools/profile-builder/src/publish.rs, src/platform/profile-loader/src/lib.rs, src/platform/profile-loader/src/cache.rs, src/docs-site/lib/aircraft.ts, src/bot/src/contributors.ts]
---

The index lists every published profile, each with the bundles that some release of Dual Input would take for it, and then who wrote each profile and module. It's `index.json` at the root of the profiles' site, `profiles.dualinput.app`, and CI writes it again at every publish ([how a profile is published](how-is-a-profile-published.md)).

A profile is the file that tells Dual Input what to sync in one aircraft. A bundle is that profile built into the one file pilots load, named by its hash ([what a bundle holds](what-does-a-bundle-hold.md)).

## What's in it

```json
{
  "profiles": [
    {
      "path": "aircraft/bksq-baronpro",
      "bundles": [
        {
          "level": 1,
          "hash": "a1b2…",
          "published": "2026-12-16T14:02:11Z",
          "variants": ["bksq-aircraft-baronpropress"],
          "maker": "Black Square",
          "name": "Baron 58P Professional",
          "status": "complete"
        }
      ],
      "contributors": [{ "person": "a1a1a1a1", "lines": 412 }]
    }
  ],
  "modules": [{ "path": "modules/fuel", "contributors": [{ "person": "a1a1a1a1", "lines": 60 }] }],
  "people": { "a1a1a1a1": { "name": "Mia", "signature": { "…": "…" } } }
}
```

The hashes, the date, the status, the counts, and the person are made up.

- **`profiles`**, sorted by path. Each has its `path`, its file's path without `.yaml`, and its `bundles`, oldest first, each at a higher level than the one before. Each bundle gives:
  - its `level`, of the [format](what-is-a-level-of-the-profile-format.md), which the bundle's own bytes don't carry;
  - its `hash`, the SHA-256 of its bytes, which names its file, `bundles/<hash>.yaml`;
  - `published`, when CI published it, in UTC;
  - `variants`, the SimObjects folders, presets, and patterns it covers, so a core matches an aircraft to a profile without opening a bundle ([which variants an aircraft carries](which-variants-does-an-aircraft-carry.md));
  - `maker`, `name`, and `status`, what the EFB app's list of supported aircraft shows of it, so a core lists every profile without opening a bundle either.
- **`contributors`** on each profile, and **`modules`**, each with its path and its own contributors: everyone who wrote a line of it, by account ID, with the lines they wrote, most first.
- **`people`**: each person credited anywhere, by that ID, with the name they go by now and the signature they made, if they made one.

Everyone who wrote a line of a profile is credited for it, under its notes in the EFB app, in the docs' list, and in its post on Discord. A module's authors are credited on the module alone. [How is who wrote a profile counted?](how-is-who-wrote-a-profile-counted.md) has how the lines are counted. Until a release whose builder counts lines has published, the index names nobody, since 0.5.0's builder doesn't count them.

## Which bundles it keeps

A core takes, for each profile, the newest bundle at or below its own level (`bundle_for` in `index.rs`). So the index lists only the bundles some level would take:

- A new bundle at level *n* goes last, and every listed bundle at level *n* or above leaves the index, since every core from *n* up now takes the new one.
- Bundles below *n* stay, for the cores of releases below it.
- The newest bundle published again, with the same hash, changes nothing, its date included. An older one published again, as a revert gives, counts as new.

A bundle that leaves the index keeps its file on the site, so a session pinned to it can still fetch it ([which bundle a session flies](which-bundle-does-a-session-fly.md)). A profile whose file is gone leaves the index altogether.

While every release is at level 1, each profile lists one bundle.

**Why only these:** we chose this over listing every bundle ever published (decision 065, the second group of its options). Every core fetches the index at each start, and a list of every bundle would grow with each merge. This one grows only with profiles and levels.

## Who reads it

- **The core, at each start.** It fetches the index with the ETag it kept, then each bundle its level takes that its cache lacks ([how a core gets the published profiles](how-does-a-core-get-the-published-profiles.md)). From the cached index it picks the bundle a session pins, taking the first profile by path whose bundle for its level covers the aircraft. It also lists the supported aircraft for the EFB app, and gives each profile's contributors, with their names and signatures, to the notes on the app's home page.
- **The docs site, as it builds**, for its [list of supported aircraft](https://docs.dualinput.app/pilots/supported-aircraft). It takes each profile's maker, name, and status from its newest bundle, and its contributors' names. It builds each day as well as on each push, so a new profile shows within a day. While the index names nobody, it takes the names from the submission bot instead.
- **[The submission bot](../../parts/profiles/submission-bot.md)**, which reads it from the `pages` branch for the credits on each profile's post on Discord.

## Old and new releases read each other's

A reader skips any field it doesn't know, and each field added since release 0.2.0 has a default. `modules`, `people`, `contributors`, and `signature` came in on 2026-12-16, so a core reads an index that an older builder wrote, and an older core reads one a newer builder wrote. Release 0.1.0's core can't read today's index: what it called a profile's `maturity` became `status` on 2026-11-25, with no default (read in the profile engine's `index.rs` at each release's tag, 2026-12-18).

One catch was found and handled. Dual Input 0.5.0 and older kept the index by writing back only the fields they knew. A core updated from one would then hold a copy without the credits, and if it sent that copy's ETag, the site's 304 would leave it there until the next publish. So the core now keeps the index's bytes as the site sent them, and sends its ETag only when what it kept names people (`cache.rs`).
